const fs = require('fs')
const { REGRESSION, classify } = require('./thresholds')

const BASELINE = 'performance/results/performance-metrics-main.json'
const CURRENT = 'performance/results/performance-metrics.json'

if (!fs.existsSync(BASELINE)) {
  console.log('⚠️ Baseline metrics not found. Skipping regression check.')
  process.exit(0)
}

const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'))
const current = JSON.parse(fs.readFileSync(CURRENT, 'utf8'))

const regressions = Object.keys(current).filter(
  (name) =>
    baseline[name] !== undefined &&
    classify(name, baseline[name], current[name]) === 'regression'
)

if (regressions.length > 0) {
  console.log(
    `🚨 PERFORMANCE REGRESSIONS (at least ${REGRESSION.percent}% and ${REGRESSION.ms}ms slower):`
  )
  regressions.forEach((name) =>
    console.log(
      `  ❌ ${name}: ${baseline[name].toFixed(2)}ms → ${current[name].toFixed(2)}ms`
    )
  )
  process.exit(1)
}

console.log('✅ No significant performance regressions detected.')
