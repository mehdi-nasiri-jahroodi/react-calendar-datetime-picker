/**
 * Texts of the utilities page. The functions are in utilityCategories of the
 * API reference.
 */

export const utilitiesContent = {
  title: 'Utility Functions',
  intro:
    'Functions to compare, change, convert and format dates. They work with Gregorian and Jalali dates. For Jalali dates, pass `jalali` as the `calendarSystem` parameter when the function has one.',
  usage: {
    description:
      'Import the functions you need. The examples below leave out the import, and the comment after a call is its result.',
    code: `import { addDays } from 'react-calendar-datetime-picker'

addDays({ year: 2026, month: 5, day: 8 }, 7)
// { year: 2026, month: 5, day: 15 }`
  },
  indexTitle: 'All Functions',
  usageExamples: {
    title: 'Usage Examples',
    description: 'Common patterns and real-world usage examples.',
    dateRangeValidation: {
      title: 'Date Range Validation',
      code: `import { isBefore, isAfter, addDays, getToday } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function validateBookingDates(checkIn: Day, checkOut: Day) {
const today = getToday('gregorian')
const maxStay = addDays(checkIn, 30, 'gregorian')

// Check-in must be today or later
if (isBefore(checkIn, today, 'gregorian')) {
  return 'Check-in date cannot be in the past'
}

// Check-out must be after check-in
if (!isAfter(checkOut, checkIn, 'gregorian')) {
  return 'Check-out must be after check-in'
}

// Maximum stay is 30 days
if (isAfter(checkOut, maxStay, 'gregorian')) {
  return 'Maximum stay is 30 days'
}

return null // Valid
}`
    },
    calendarConversion: {
      title: 'Calendar Conversion',
      code: `import { gregorianToJalali, jalaliToGregorian, dayToString } from 'react-calendar-datetime-picker'

// Gregorian to Jalali
const gregorianDate = { year: 2024, month: 12, day: 25 }
const jalaliDate = gregorianToJalali(gregorianDate)
console.log(dayToString(jalaliDate, '/')) // "1403/10/05"

// Jalali to Gregorian
const persianDate = { year: 1403, month: 10, day: 5 }
const gregorian = jalaliToGregorian(persianDate)
console.log(dayToString(gregorian, '/')) // "2024/12/25"`
    },
    ageCalculation: {
      title: 'Age Calculation',
      code: `import { getDifferenceInYears, getToday } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function calculateAge(birthDate: Day) {
const today = getToday('gregorian')
return getDifferenceInYears(today, birthDate)
}

// Usage
const birthDate = { year: 1990, month: 5, day: 15 }
const age = calculateAge(birthDate)
console.log(\`Age: \${age}\`)`
    }
  }
}
