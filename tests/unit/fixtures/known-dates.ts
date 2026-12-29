/**
 * Dates of real events, from outside this library. Do not change a value to
 * make a test pass.
 *
 * The weekdays were checked with the calendar of Python. The Jalali dates were
 * counted from the first day of their year, which comes from the published table
 * or the time of the equinox in jalali-calendar.ts.
 */
import type { Day } from '@/types'

export interface KnownDate {
  event: string
  gregorian: string
  jalali: string
  /** The months as they are written above a calendar */
  titles: { gregorian: string; jalali: string }
  weekday: 'Su' | 'Mo' | 'Tu' | 'We' | 'Th' | 'Fr' | 'Sa'
}

const known = (
  event: string,
  weekday: KnownDate['weekday'],
  gregorian: string,
  gregorianTitle: string,
  jalali: string,
  jalaliTitle: string
): KnownDate => ({
  event,
  weekday,
  gregorian,
  jalali,
  titles: { gregorian: gregorianTitle, jalali: jalaliTitle }
})

// prettier-ignore
export const KNOWN_DATES: KnownDate[] = [
  known('the end of World War II in Europe', 'Tu', '1945-05-08', 'May 1945', '1324-02-18', 'Ordibehesht 1324'),
  known('the oil nationalization in Iran', 'Tu', '1951-03-20', 'March 1951', '1329-12-29', 'Esfand 1329'),
  known('the first Moon landing', 'Su', '1969-07-20', 'July 1969', '1348-04-29', 'Tir 1348'),
  known('22 Bahman, the Iranian revolution', 'Su', '1979-02-11', 'February 1979', '1357-11-22', 'Bahman 1357'),
  known('the fall of the Berlin Wall', 'Th', '1989-11-09', 'November 1989', '1368-08-18', 'Aban 1368'),
  known('the first day of 2000', 'Sa', '2000-01-01', 'January 2000', '1378-10-11', 'Dey 1378'),
  known('September 11', 'Tu', '2001-09-11', 'September 2001', '1380-06-20', 'Shahrivar 1380'),
  known('the Bam earthquake', 'Fr', '2003-12-26', 'December 2003', '1382-10-05', 'Dey 1382'),
  known('a leap day', 'Th', '2024-02-29', 'February 2024', '1402-12-10', 'Esfand 1402'),
  known('the last day of a Jalali leap year', 'Th', '2025-03-20', 'March 2025', '1403-12-30', 'Esfand 1403'),
  known('Nowruz 1404', 'Fr', '2025-03-21', 'March 2025', '1404-01-01', 'Farvardin 1404'),
  known('Yalda night 1405', 'Mo', '2026-12-21', 'December 2026', '1405-09-30', 'Azar 1405')
]

export const toDay = (text: string): Day => {
  const [year, month, day] = text.split('-').map(Number)
  return { year, month, day }
}
