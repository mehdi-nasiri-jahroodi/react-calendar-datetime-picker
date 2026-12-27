#!/usr/bin/env node

/**
 * Merge the metrics of several runs into one file, using the median of each
 * metric.
 *
 * Usage: node merge-metrics.js <output.json> <run1.json> [run2.json ...]
 */

const fs = require('fs')

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

const [output, ...inputs] = process.argv.slice(2)
if (!output || inputs.length === 0) {
  console.error('Usage: merge-metrics.js <output.json> <run1.json> [...]')
  process.exit(1)
}

const runs = inputs.map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
const merged = {}
Object.keys(runs[0]).forEach((name) => {
  merged[name] = median(runs.map((run) => run[name]))
})

fs.writeFileSync(output, JSON.stringify(merged, null, 2))
console.log(`Merged ${runs.length} runs into ${output}`)
