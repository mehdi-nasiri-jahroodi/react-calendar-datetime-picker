'use client'

import { LiveDemo } from './components/LiveDemo'
import Link from 'next/link'
import { useState } from 'react'
import { DtCalendar } from 'react-calendar-datetime-picker'
import type { InitValueInput } from 'react-calendar-datetime-picker'
import { BASE_PATH } from './config/basePath'

const features = [
  {
    title: 'Gregorian and Jalali',
    description:
      'Two calendars, and six languages that you can combine with them. Persian is shown from right to left.'
  },
  {
    title: 'Four ways to select',
    description: 'A single date, a range, multiple dates or a full week.'
  },
  {
    title: 'Date and time',
    description:
      'Add a time with withTime, in 12-hour or 24-hour format, with dropdowns or scrolling wheels.'
  },
  {
    title: 'Input or calendar only',
    description:
      'DtPicker has an input, or your own button. DtCalendar is always visible.'
  },
  {
    title: 'Limits',
    description:
      'Set the first and last date, disable single dates, or decide with your own function.'
  },
  {
    title: 'Ranges in one click',
    description:
      'Buttons for yesterday, the last 7 or 30 days, this month, or your own ranges.'
  },
  {
    title: 'Several months',
    description:
      'Show up to three months. They stack when there is not enough space.'
  },
  {
    title: 'Your own style',
    description:
      'A dark theme, CSS variables, and your own classes, icons and texts.'
  },
  {
    title: 'Ready to use dates',
    description:
      'onChange gives you a Day object, a JavaScript Date and formatted text.'
  },
  {
    title: 'Keyboard',
    description:
      'Use the calendar with the arrow keys, Enter and Escape. ARIA attributes describe the dates.'
  },
  {
    title: 'Clear errors',
    description: 'onError tells you when a date or a limit is invalid.'
  },
  {
    title: 'Date functions',
    description:
      'Compare, change, convert and format dates with the included functions.'
  },
  {
    title: 'Week settings',
    description:
      'Choose the first day of the week, highlight weekends and change the weekday names.'
  },
  {
    title: 'TypeScript',
    description:
      'Types are included. The type of the onChange value follows the type prop.'
  },
  {
    title: 'Fits on the screen',
    description:
      'The calendar opens below or above the input, where there is enough space.'
  }
]

export default function Home() {
  const [lightDate, setLightDate] = useState<InitValueInput | undefined>(
    undefined
  )
  const [darkDate, setDarkDate] = useState<InitValueInput | undefined>(
    undefined
  )
  return (
    <div className='min-h-screen bg-bg-primary'>
      {/* Hero Section */}
      <div className='flex flex-col items-center justify-center min-h-[42vh] px-4 pb-6'>
        <div className='text-center max-w-3xl'>
          {/* Logo */}
          <div className='flex justify-center m-4'>
            <img
              src={`${BASE_PATH}/next-logo.png`}
              alt='React Calendar DateTime Picker Logo'
              className='w-24 h-24'
            />
          </div>

          {/* Title */}
          <h1 className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 px-4 mt-6'>
            React Calendar DateTime Picker
          </h1>

          {/* Tagline */}
          <p className='text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-4 px-4'>
            A date and time picker for React, with Gregorian and Jalali
            calendars
          </p>
          <p className='text-sm sm:text-base md:text-lg text-gray-600 dark:text-gray-300 mb-8 px-4'>
            Supports <strong>Jalali (Persian)</strong> and{' '}
            <strong>Gregorian</strong> calendar systems with{' '}
            <strong>single</strong>, <strong>range</strong>,{' '}
            <strong>multi-date</strong>, and <strong>week</strong> selection
            modes.
          </p>

          {/* CTA Buttons */}
          <div className='flex flex-col sm:flex-row items-center justify-center gap-4 px-4'>
            <Link
              href='/getting-started'
              className='w-full sm:w-auto bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-md font-medium transition-colors text-center'
            >
              Learn React Calendar
            </Link>
            <Link
              href='/api-reference'
              className='w-full sm:w-auto bg-transparent border border-border hover:border-accent text-gray-900 dark:text-white px-6 py-3 rounded-md font-medium transition-colors text-center'
            >
              API Reference
            </Link>
          </div>
        </div>
      </div>

      {/* Examples Section */}
      <div className='max-w-6xl mx-auto px-2 sm:px-6 pb-10 home-page-calendar-container'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          {/* Example 1: Basic Light Calendar with EN locale */}
          <div className='bg-bg-secondary rounded-lg border border-border p-6'>
            <h3 className='text-2xl font-semibold text-gray-900 dark:text-white mb-4'>
              Basic Light Calendar (EN)
            </h3>
            <p className='text-gray-600 dark:text-gray-300 mb-4'>
              A simple calendar component with light theme and English locale
            </p>
            <div className='calendar-container mb-4'>
              <LiveDemo minHeight={400}>
                <DtCalendar
                  initValue={lightDate}
                  onChange={setLightDate}
                  calendarSystem='gregorian'
                  dark={false}
                  showWeekend={true}
                  todayBtn={true}
                />
              </LiveDemo>
            </div>
          </div>

          {/* Example 2: Basic Dark Theme with FA locale */}
          <div className='bg-bg-secondary rounded-lg border border-border p-6'>
            <h3 className='text-2xl font-semibold text-gray-900 dark:text-white mb-4'>
              Basic Dark Calendar (FA)
            </h3>
            <p className='text-gray-600 dark:text-gray-300 mb-4'>
              A calendar component with dark theme and Persian (Jalali) locale
            </p>
            <div className='calendar-container mb-4'>
              <LiveDemo minHeight={400}>
                <DtCalendar
                  initValue={darkDate}
                  onChange={setDarkDate}
                  dark={true}
                  calendarSystem='jalali'
                  locale='fa'
                  showWeekend={true}
                  todayBtn={true}
                />
              </LiveDemo>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Section */}
      <div className='max-w-4xl mx-auto px-2 sm:px-6 pt-8 pb-16'>
        <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6'>
          Two components
        </h2>
        <p className='text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed'>
          <span className='bg-bg-tertiary px-2 py-1 rounded text-accent-light'>
            DtPicker
          </span>{' '}
          is an input that opens a calendar.{' '}
          <span className='bg-bg-tertiary px-2 py-1 rounded text-accent-light'>
            DtCalendar
          </span>{' '}
          is only the calendar. Both can select a single date, a range, multiple
          dates or a week.
        </p>
      </div>

      {/* Features Section */}
      <div id='features' className='max-w-6xl mx-auto px-4 sm:px-6 pb-16'>
        <div className='text-center mb-12'>
          <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 px-4'>
            Features
          </h2>
          <p className='text-gray-600 dark:text-gray-300'>
            Do you use an older version?{' '}
            <Link
              href='/migration#whats-new'
              className='text-green-700 dark:text-accent-light underline'
            >
              See what is new in version 3
            </Link>
          </p>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {features.map((feature, index) => (
            <div
              key={index}
              className='border border-accent bg-bg-secondary p-6 rounded-lg'
            >
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-3'>
                {feature.title}
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-300'>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
