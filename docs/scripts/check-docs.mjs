/**
 * Check the built docs website (docs/out). Run "pnpm run build:docs" first.
 *
 * - Every page opens without errors
 * - Every link to a page or a section works
 * - Every example that imports the library passes the type check
 * - llms.txt and the Markdown pages have content, and their links work
 */

import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const BASE = '/react-calendar-datetime-picker'
const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(docs, 'out')
// Inside docs, so TypeScript finds the packages of the docs
const examplesDir = path.join(docs, '.next/check-examples')
const problems = []

const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml'
}

if (!fs.existsSync(path.join(out, 'index.html'))) {
  console.error('docs/out is missing. Run "pnpm run build:docs" first.')
  process.exit(1)
}

const server = http.createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  let file = path.join(out, decodeURIComponent(pathname).replace(BASE, ''))
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'index.html')
  }
  if (!fs.existsSync(file)) {
    response.writeHead(404).end()
    return
  }
  const type = CONTENT_TYPES[path.extname(file)]
  response.writeHead(200, type ? { 'content-type': type } : {})
  fs.createReadStream(file).pipe(response)
})
await new Promise((resolve) => server.listen(0, resolve))
const origin = `http://localhost:${server.address().port}`

// The legacy pages and the docs of version 2 are frozen, and the playground
// loads code from the internet
const pages = fs
  .readdirSync(out, { withFileTypes: true })
  .filter((entry) => fs.existsSync(path.join(out, entry.name, 'index.html')))
  .map((entry) => entry.name)
  .filter((name) => !['404', 'legacy', 'playground', 'v2'].includes(name))
pages.unshift('')

fs.rmSync(examplesDir, { recursive: true, force: true })
fs.mkdirSync(examplesDir, { recursive: true })

const browser = await chromium.launch()
const idsByPage = new Map()
const links = []
let exampleCount = 0

for (const name of pages) {
  const label = name || 'home'
  const page = await browser.newPage()
  page.on('pageerror', (error) => problems.push(`${label}: ${error.message}`))
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      problems.push(`${label}: ${response.status()} ${response.url()}`)
    }
  })
  await page.goto(`${origin}${BASE}/${name ? `${name}/` : ''}`, {
    waitUntil: 'load'
  })
  // Some pages only render their content in the browser
  await page.locator('h1').first().waitFor()
  await page.waitForTimeout(1000)

  const content = await page.evaluate(() => ({
    ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
    links: [...document.querySelectorAll('a[href]')].map((link) => link.href),
    code: [...document.querySelectorAll('pre')].map((pre) => pre.textContent)
  }))
  await page.close()

  idsByPage.set(name, new Set(content.ids))
  links.push(...content.links.map((href) => ({ label, href })))

  for (const code of content.code) {
    if (!/from ['"]react-calendar-datetime-picker['"]/.test(code)) continue
    exampleCount++
    const file = `${label}-${String(exampleCount).padStart(3, '0')}.tsx`
    fs.writeFileSync(path.join(examplesDir, file), `${code}\nexport {}\n`)
  }
}

await browser.close()
server.close()

// The search results are not on the page until someone searches
for (const file of ['data/searchData.ts', 'components/Sidebar.tsx']) {
  const source = fs.readFileSync(path.join(docs, 'app', file), 'utf8')
  for (const [, href] of source.matchAll(/href: '(\/[^']*)'/g)) {
    links.push({ label: file, href: `${origin}${BASE}${href}` })
  }
}

const brokenLinks = new Set()
for (const { label, href } of links) {
  const url = new URL(href)
  if (url.origin !== origin) continue
  const target = url.pathname.replace(BASE, '').replace(/^\/|\/$/g, '')
  const ids = idsByPage.get(target)
  if (
    !url.pathname.startsWith(BASE) ||
    !fs.existsSync(path.join(out, target))
  ) {
    brokenLinks.add(`${label}: no page for ${url.pathname}`)
  } else if (url.hash && ids && !ids.has(url.hash.slice(1))) {
    brokenLinks.add(`${label}: no section for /${target}${url.hash}`)
  }
}
problems.push(...brokenLinks)

// Every page needs its content in the HTML, also for tools without JavaScript
const markdownFiles = fs.readdirSync(out).filter((file) => file.endsWith('.md'))
if (markdownFiles.length === 0) problems.push('No Markdown pages found')
for (const file of [...markdownFiles, 'llms.txt']) {
  const text = fs.readFileSync(path.join(out, file), 'utf8')
  if (text.length < 1000) problems.push(`${file}: almost no content`)
  for (const [, href] of text.matchAll(/\]\((https:[^)]+)\)/g)) {
    const { pathname } = new URL(href)
    if (!pathname.startsWith(`${BASE}/`) || href.includes('github.com'))
      continue
    if (!fs.existsSync(path.join(out, pathname.replace(BASE, '')))) {
      problems.push(`${file}: no page for ${href}`)
    }
  }
}

fs.writeFileSync(
  path.join(examplesDir, 'tsconfig.json'),
  JSON.stringify({
    extends: '../../tsconfig.json',
    compilerOptions: { incremental: false, jsx: 'react-jsx', plugins: [] },
    include: ['*.tsx'],
    exclude: []
  })
)
if (exampleCount === 0) problems.push('No examples found')
try {
  const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc')
  execFileSync(process.execPath, [tsc, '-p', examplesDir], { stdio: 'pipe' })
} catch (error) {
  problems.push(`Examples:\n${error.stdout || error.message}`)
}

console.log(
  `Checked ${pages.length} pages, ${links.length} links and ${exampleCount} examples`
)
if (problems.length > 0) {
  console.error(`\n${problems.join('\n')}`)
  process.exit(1)
}
