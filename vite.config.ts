import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react({
      fastRefresh: true,
      exclude: /\.test\.(ts|tsx)$/
    }),
    dts({
      insertTypesEntry: true,
      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.spec.ts',
        '**/*.spec.tsx',
        'examples/**',
        'tests/**',
        'performance/**' // Added performance exclude
      ],
      rollupTypes: true
    }),
    {
      // TypeScript 6 and newer need types for the import of style.css
      name: 'style-types',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'style.css.d.ts',
          source: 'export {}\n'
        })
      }
    }
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, 'src/index.ts'),
        // Optional parts, so apps that don't use them don't download them
        addons: path.resolve(__dirname, 'src/addons.ts'),
        locales: path.resolve(__dirname, 'src/locales.ts')
      },
      name: 'ReactCalendarDateTimePicker',
      formats: ['es', 'cjs'],
      fileName: (format, entry) => `${entry}.${format === 'es' ? 'mjs' : 'cjs'}`
    },
    rollupOptions: {
      // 1. OPTIMIZATION: Don't bundle peer dependencies!
      // Users will install these via their package manager.
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'react/jsx-runtime'
        },
        // Next.js needs 'use client' on components that use hooks. They get their
        // own file, because marking everything would stop server code from calling
        // the date utilities.
        manualChunks: (id) => {
          const addon = /[\\/]src[\\/]addons[\\/]([^\\/]+)[\\/]/.exec(id)
          if (addon) return `client-${addon[1]}`
          if (/[\\/]src[\\/](components|hooks)[\\/]/.test(id)) return 'client'
          if (/[\\/]src[\\/]utils[\\/]/.test(id)) return 'utils'
        },
        banner: (chunk) =>
          chunk.name.startsWith('client') ? "'use client';" : '',
        // 2. OPTIMIZATION: Keep CSS name predictable
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'style.css'
          }
          return 'assets/[name][extname]'
        }
      }
    },
    // 3. OPTIMIZATION: Use 'terser' for smaller bundle size
    minify: 'terser',
    terserOptions: {
      compress: {
        defaults: true,
        directives: false, // Keeps 'use client'
        drop_console: true // Removes console.log
      }
    },
    sourcemap: true,
    target: 'es2020'
  }
})
