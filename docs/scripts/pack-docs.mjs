/**
 * Put the Markdown docs into the npm package (dist/docs), so AI tools can read
 * the docs of the installed version. Run after "pnpm run build".
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.dirname(docs)
const dist = path.join(root, 'dist')
const out = path.join(docs, 'out')
const target = path.join(dist, 'docs')

// The docs use a copy of the library that was made before this build
const copy = path.join(docs, 'node_modules/react-calendar-datetime-picker/dist')
fs.rmSync(copy, { recursive: true, force: true })
fs.cpSync(dist, copy, { recursive: true })

execSync('pnpm run build:docs', { cwd: root, stdio: 'inherit' })

const [, home] = /<loc>(.*?)<\/loc>/.exec(
  fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8')
)
const files = fs
  .readdirSync(out)
  .filter((file) => file.endsWith('.md') || file === 'llms.txt')

fs.rmSync(target, { recursive: true, force: true })
fs.mkdirSync(target)
for (const file of files) {
  // Links to the website become links to the files next to it
  const text = fs
    .readFileSync(path.join(out, file), 'utf8')
    .replace(/\]\((https:[^)]+\.md)\)/g, (match, url) =>
      url.startsWith(home) ? `](./${url.slice(home.length)})` : match
    )
  fs.writeFileSync(path.join(target, file), text)
}

console.log(`Wrote ${files.length} files to dist/docs`)
