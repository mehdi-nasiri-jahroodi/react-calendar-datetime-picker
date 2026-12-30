/**
 * Write the docs as Markdown for AI tools. Runs after "next build".
 *
 * - docs/out/llms.txt: a short introduction with links to all pages
 * - docs/out/<page>.md: every page as Markdown, made from the built HTML
 *
 * To leave a part of a page out, add the attribute data-md-skip to it.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM, VirtualConsole } from 'jsdom'

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(docs, 'out')
const { version } = JSON.parse(
  fs.readFileSync(path.join(docs, '../package.json'), 'utf8')
)

const INTRO = `# react-calendar-datetime-picker

> Date and time picker for React, with Gregorian and Jalali (Persian) calendars. Selects a single date, a range, multiple dates or a week.

These docs are for version ${version}. Code for version 1 looks different and does not work anymore. Most code for version 2 still works: the Migration Guide lists the changes.

Important:

- Import the styles once: \`import 'react-calendar-datetime-picker/style.css'\`. The path \`/dist/style.css\` is from version 1.
- \`DtPicker\` is an input that opens a calendar. \`DtCalendar\` is only the calendar. Both are named exports.
- \`calendarSystem\` sets the calendar and \`locale\` sets the language. \`calendarSystem="jalali"\` is in Persian by default; add \`locale="en"\` for English. \`locale="fa"\` alone does not change the calendar.
- Only \`'en'\` and \`'fa'\` are strings. Import other languages: \`import { de } from 'react-calendar-datetime-picker/locales'\`, then \`locale={de}\`. Also \`es\`, \`fr\` and \`ko\`. Strings such as \`locale="de"\` are from version 2.
- The prop \`local\` is from version 1. Use \`calendarSystem\`.
- \`minDate\`, \`maxDate\` and \`disabledDates\` are not props. Use \`constraints={{ minDate, maxDate, disabledDates }}\`.
- \`convertToFa\`, \`convertToEn\`, \`convertToJalali\` and \`convertToGregorian\` are removed. Use \`gregorianToJalali\` and \`jalaliToGregorian\`.
- Dates are objects such as \`{ year: 2025, month: 12, day: 2 }\`. Months go from 1 to 12, not from 0 to 11.
- The selected date is \`initValue\`, not \`value\`. The picker follows it when it changes, and \`null\` clears the date.
- With \`type="range"\`, \`onChange\` also runs after the first click. Then \`to\` is \`null\`.
- To save a date, use \`dayToString(date, '-')\`. \`jsDate.toISOString()\` can give you the wrong day.
- In the Next.js App Router, the file that uses the picker needs \`'use client'\`.
`

const BLOCKS =
  'address,article,div,h1,h2,h3,h4,h5,h6,ol,p,pre,section,table,ul,li,main'
// Titles above the live demo and its code
const SKIPPED_TITLES = ['Component', 'Code']
// Shown until someone selects a date
const PLACEHOLDER = 'Select a date to see the result'

const clean = (text) => text.replace(/\s+/g, ' ')

const readPage = (url) => {
  const { pathname } = new URL(url)
  const name = pathname.split('/').filter(Boolean).slice(1).join('/')
  const { document } = new JSDOM(
    fs.readFileSync(path.join(out, name, 'index.html'), 'utf8'),
    // An own console hides warnings about CSS that jsdom does not know
    { url, virtualConsole: new VirtualConsole() }
  ).window
  return { name, url, document }
}

// The sitemap has all pages in reading order
const pages = [
  ...fs
    .readFileSync(path.join(out, 'sitemap.xml'), 'utf8')
    .matchAll(/<loc>(.*?)<\/loc>/g)
].map(([, url]) => readPage(url))
const home = pages[0].url
// The homepage has nothing new, and the playground is only an editor
const mdPages = pages.filter(({ name }) => name && name !== 'playground')
const mdNames = new Set(mdPages.map(({ name }) => name))

const link = (element, text) => {
  const href = element.getAttribute('href')
  if (!href || href.startsWith('#')) return text
  const url = new URL(element.href)
  const name = url.href.startsWith(home)
    ? url.pathname.replace(new URL(home).pathname, '').replace(/\/$/, '')
    : null
  return `[${text}](${mdNames.has(name) ? `${home}${name}.md` : url.href})`
}

const inline = (node) => {
  if (node.nodeType === 3) return clean(node.data)
  if (node.nodeType !== 1) return ''
  const children = () => [...node.childNodes].map(inline).join('')
  const wrap = (mark) => {
    const text = children()
    return text.trim()
      ? text.replace(/^(\s*)(.*?)(\s*)$/, `$1${mark}$2${mark}$3`)
      : ''
  }
  switch (node.localName) {
    case 'br':
      return '\n'
    case 'code':
      return node.textContent ? `\`${node.textContent}\`` : ''
    case 'strong':
    case 'b':
      return wrap('**')
    case 'em':
      return wrap('_')
    case 'a':
      return link(node, children().trim())
    default:
      return children()
  }
}

const tidy = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')

const table = (element) => {
  const rows = [...element.querySelectorAll('tr')].map(
    (row) =>
      `| ${[...row.cells]
        .map((cell) => clean(inline(cell)).trim().replaceAll('|', '\\|'))
        .join(' | ')} |`
  )
  const columns = element.querySelector('tr').cells.length
  rows.splice(1, 0, `|${' --- |'.repeat(columns)}`)
  return rows.join('\n')
}

const blocks = (element) => {
  const result = []
  let text = ''
  const endText = () => {
    if (tidy(text)) result.push(tidy(text))
    text = ''
  }
  for (const node of element.childNodes) {
    const isBlock =
      node.nodeType === 1 &&
      (node.matches(BLOCKS) || node.querySelector(BLOCKS) !== null)
    if (!isBlock) {
      text += inline(node)
      continue
    }
    endText()
    const heading = /^h([1-6])$/.exec(node.localName)
    if (heading) {
      const title = clean(node.textContent).trim()
      if (!SKIPPED_TITLES.includes(title)) {
        result.push(`${'#'.repeat(Number(heading[1]))} ${title}`)
      }
    } else if (node.localName === 'pre') {
      const language =
        /language-(\w+)/.exec(node.innerHTML.slice(0, 500))?.[1] ?? ''
      result.push(
        `\`\`\`${language}\n${node.textContent.replace(/\s+$/, '')}\n\`\`\``
      )
    } else if (node.localName === 'table') {
      result.push(table(node))
    } else if (node.matches('ul, ol')) {
      result.push(
        [...node.children]
          .map((item) =>
            blocks(item)
              .join('\n')
              .replace(/^[•\s]+/, '')
              .replaceAll('\n', '\n  ')
          )
          .filter(Boolean)
          .map((item) => `- ${item}`)
          .join('\n')
      )
    } else {
      result.push(...blocks(node))
    }
  }
  endText()
  return result.filter((block) => block && block !== PLACEHOLDER)
}

const description = (document) =>
  document.querySelector('meta[name="description"]').content

for (const { name, url, document } of mdPages) {
  const main = document.querySelector('main')
  main
    .querySelectorAll('[data-md-skip], script, style, svg, button, input')
    .forEach((element) => element.remove())
  const markdown = blocks(main).join('\n\n').replace(/^• ?/gm, '- ')
  fs.writeFileSync(
    path.join(out, `${name}.md`),
    `${markdown}\n\nSource: ${url}\n`
  )
}

const list = mdPages.map(({ name, document }) => {
  const title = clean(document.querySelector('main h1').textContent).trim()
  return `- [${title}](${home}${name}.md): ${description(document)}`
})
fs.writeFileSync(
  path.join(out, 'llms.txt'),
  `${INTRO}\n## Docs\n\n${list.join('\n')}\n`
)

console.log(`Wrote llms.txt and ${mdPages.length} Markdown pages`)
