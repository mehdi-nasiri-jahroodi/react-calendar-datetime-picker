import { describe, it, expect } from 'vitest'
import { formatDateForInput } from '@/utils/formatting'

const day = { year: 2025, month: 12, day: 9, hour: 14, minute: 5 }
const format = (dateFormat: string, showTime: boolean) =>
  formatDateForInput(day, 'latin', 'single', showTime, '', '', dateFormat)

describe('dateFormat with normal text', () => {
  it.each([
    // [format, with time, without time]
    ['Year: YYYY, Month: MM', 'Year: 2025, Month: 12', 'Year: 2025, Month: 12'],
    ['Date DD/MM/YYYY', 'Date 09/12/2025', 'Date 09/12/2025'],
    ['DDth MM YYYY', '09th 12 2025', '09th 12 2025'],
    ['YYYYMMDDTHHmm', '20251209T1405', '20251209'],
    ['YYYY-MM-DD HH:mm', '2025-12-09 14:05', '2025-12-09'],
    ['MM/DD/YYYY hh:mm A', '12/09/2025 02:05 PM', '12/09/2025'],
    ['MM/DD/YYYY hh:mma', '12/09/2025 02:05pm', '12/09/2025'],
    ['A hh:mm YYYY', 'PM 02:05 2025', '2025'],
    ['HH:mm DD.MM.YYYY', '14:05 09.12.2025', '09.12.2025'],
    ['DD/MM/YYYY, HH:mm', '09/12/2025, 14:05', '09/12/2025'],
    ['DD/MM/YYYY - HH:mm', '09/12/2025 - 14:05', '09/12/2025'],
    ['DD/MM/YYYY at HH:mm', '09/12/2025 at 14:05', '09/12/2025'],
    ['DD/MM/YYYY (HH:mm)', '09/12/2025 (14:05)', '09/12/2025'],
    ['(DD/MM/YYYY HH:mm)', '(09/12/2025 14:05)', '(09/12/2025)'],
    ['[HH:mm DD/MM/YYYY]', '[14:05 09/12/2025]', '[09/12/2025]'],
    ['HH:mm (DD/MM/YYYY)', '14:05 (09/12/2025)', '(09/12/2025)'],
    ['YYYY-MM-DDTHH:mm', '2025-12-09T14:05', '2025-12-09'],
    ['YYYY-MM-DD HH:mm:00', '2025-12-09 14:05:00', '2025-12-09'],
    ['YYYY.MM.DD. HH:mm', '2025.12.09. 14:05', '2025.12.09.'],
    ['DD.MM.YYYY, HH:mm Uhr', '09.12.2025, 14:05 Uhr', '09.12.2025'],
    ['HH:mm - DD/MM/YYYY', '14:05 - 09/12/2025', '09/12/2025'],
    ['DD/MM, HH:mm, YYYY', '09/12, 14:05, 2025', '09/12, 2025'],
    ['DD/MM (HH:mm) YYYY', '09/12 (14:05) 2025', '09/12 2025'],
    ['MM월 DD일 HH시 mm분', '12월 09일 14시 05분', '12월 09일'],
    ['DD/MM/YYYY HHhmm', '09/12/2025 14h05', '09/12/2025'],
    [
      'YYYY년 MM월 DD일 hh:mm A',
      '2025년 12월 09일 02:05 PM',
      '2025년 12월 09일'
    ]
  ])('%s', (dateFormat, withTime, withoutTime) => {
    expect(format(dateFormat, true)).toBe(withTime)
    expect(format(dateFormat, false)).toBe(withoutTime)
  })
})
