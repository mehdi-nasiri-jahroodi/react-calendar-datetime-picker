import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'module'
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Every target has its own server: "19", "18", or "18-legacy" for
// ReactDOM.render, which React 19 removed
const target = process.env.REACT_TARGET ?? '19'
const isReact18 = target.startsWith('18')
const port = Number(process.env.PORT ?? 5005)

const react18Dir = path.resolve(__dirname, '../react18')
const react18Modules = path.join(react18Dir, 'node_modules')
const react18Files = [
  'react',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom',
  'react-dom/client',
  'react-dom/server'
]

/**
 * Renders the focus app on the server at /ssr. React is CommonJS, which Vite
 * can't run from an aliased path, so load it with Node.js.
 */
function serverRendering(): Plugin {
  const prefix = '\0react18:'
  return {
    name: 'e2e-server-rendering',
    enforce: 'pre',
    resolveId(id, _importer, options) {
      if (!options?.ssr || !isReact18) return
      const name = path.relative(react18Modules, id).replace(/\.js$/, '')
      if (react18Files.includes(name)) return prefix + name
    },
    load(id) {
      if (!id.startsWith(prefix)) return
      const name = id.slice(prefix.length)
      const from = path.join(react18Dir, 'package.json')
      const names = Object.keys(createRequire(from)(name))
      return `import { createRequire } from 'node:module'
const module = createRequire(${JSON.stringify(from)})(${JSON.stringify(name)})
export default module
export const { ${names.join(', ')} } = module`
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://localhost')
        if (url.pathname !== '/ssr') return next()
        const warnings: string[] = []
        const consoleError = console.error
        try {
          const { render } = await server.ssrLoadModule('/src/server.tsx')
          console.error = (...args) => warnings.push(args.join(' '))
          const app = render(url.search)
          console.error = consoleError
          const html = await server.transformIndexHtml(
            request.url!,
            readFileSync(path.join(__dirname, 'index.html'), 'utf8')
          )
          response.setHeader('Content-Type', 'text/html')
          response.setHeader('X-React-Warnings', JSON.stringify(warnings))
          response.end(
            html.replace('<div id="root"></div>', `<div id="root">${app}</div>`)
          )
        } catch (error) {
          next(error)
        } finally {
          console.error = consoleError
        }
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), serverRendering()],
  // The servers run at the same time, and have different versions of React
  cacheDir: `node_modules/.vite-react-${target}`,
  define: {
    __LEGACY_ROOT__: JSON.stringify(target === '18-legacy')
  },
  resolve: {
    alias: [
      // Handle CSS import first - must come before main alias
      {
        find: /^react-calendar-datetime-picker\/style\.css$/,
        replacement: path.resolve(__dirname, '../../src/styles/index.scss')
      },
      // Main package alias for component imports
      {
        find: 'react-calendar-datetime-picker',
        replacement: path.resolve(__dirname, '../../src')
      },
      ...(isReact18
        ? react18Files.map((name) => ({
            find: new RegExp(`^${name}$`),
            replacement: path.join(
              react18Modules,
              name.includes('/') ? `${name}.js` : name
            )
          }))
        : [])
    ]
  },
  server: {
    port,
    strictPort: true,
    open: false
  }
})
