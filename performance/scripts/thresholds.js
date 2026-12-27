/**
 * Shared rules for the report and the regression check, so both agree.
 * A change must pass the percentage AND the absolute limit. Small percentages
 * and tiny times are noise on CI runners.
 */
const NOTICEABLE = { percent: 10, ms: 0.5 }
const REGRESSION = { percent: 30, ms: 1 }

// Bundle growth (gzip) that gets a warning in the report
const BUNDLE_WARNING_PERCENT = 5

const isCallCount = (name) => name.includes('Calls')

const exceeds = (diff, baseline, limit) =>
  diff >= limit.ms && diff >= (baseline * limit.percent) / 100

/**
 * @returns {'same' | 'faster' | 'slower' | 'regression'}
 */
function classify(name, baseline, current) {
  const diff = current - baseline

  // Call counts have no noise, but they are not times, so they never fail CI
  if (isCallCount(name)) {
    if (diff === 0) return 'same'
    return diff > 0 ? 'slower' : 'faster'
  }

  if (exceeds(diff, baseline, REGRESSION)) return 'regression'
  if (exceeds(diff, baseline, NOTICEABLE)) return 'slower'
  if (exceeds(-diff, baseline, NOTICEABLE)) return 'faster'
  return 'same'
}

module.exports = {
  NOTICEABLE,
  REGRESSION,
  BUNDLE_WARNING_PERCENT,
  isCallCount,
  classify
}
