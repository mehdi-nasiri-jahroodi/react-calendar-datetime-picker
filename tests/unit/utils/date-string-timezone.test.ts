import { afterEach, describe, expect, it, vi } from 'vitest'
import { normalizeInitValue } from '@/utils'
import { normalizeConstraintsProps } from '@/utils/constraints'

describe.each(['America/Los_Angeles', 'UTC', 'Asia/Tehran'])(
  'date strings in %s',
  (timeZone) => {
    const setTimeZone = () => vi.stubEnv('TZ', timeZone)

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('reads a date without a time as that day at midnight', () => {
      setTimeZone()
      expect(normalizeInitValue('2025-03-20', 'gregorian', 'single')).toEqual({
        year: 2025,
        month: 3,
        day: 20,
        hour: 0,
        minute: 0
      })
      expect(normalizeInitValue('2025-03-20', 'jalali', 'single')).toEqual({
        year: 1403,
        month: 12,
        day: 30,
        hour: 0,
        minute: 0
      })
    })

    it('reads constraints as the given days', () => {
      setTimeZone()
      const { constraints } = normalizeConstraintsProps(
        {
          minDate: '2025-03-01',
          maxDate: '2025-03-31',
          disabledDates: ['2025-03-15']
        },
        'gregorian',
        'single'
      )
      expect(constraints.minDate).toMatchObject({ month: 3, day: 1 })
      expect(constraints.maxDate).toMatchObject({ month: 3, day: 31 })
      expect(constraints.disabledDates).toMatchObject([{ month: 3, day: 15 }])
    })

    it('still converts a string with a timezone to local time', () => {
      setTimeZone()
      const local = new Date('2025-03-20T12:00:00Z')
      expect(
        normalizeInitValue('2025-03-20T12:00:00Z', 'gregorian', 'single')
      ).toMatchObject({ day: local.getDate(), hour: local.getHours() })
    })
  }
)
