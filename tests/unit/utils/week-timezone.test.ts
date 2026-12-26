import { afterEach, describe, expect, it, vi } from 'vitest'
import { getEndOfWeek, getStartOfWeek } from '@/utils'

describe('week boundaries west of UTC', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('starts the week on the given weekday', () => {
    vi.stubEnv('TZ', 'America/New_York')
    // December 20, 2026 is a Sunday
    const sunday = { year: 2026, month: 12, day: 20 }
    expect(getStartOfWeek(sunday, 0)).toMatchObject(sunday)
    expect(getEndOfWeek(sunday, 0)).toMatchObject({ ...sunday, day: 26 })
  })
})
