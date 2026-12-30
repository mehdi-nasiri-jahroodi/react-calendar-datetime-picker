'use client'

import { LiveDemo } from '../components/LiveDemo'
import { Fragment, useState } from 'react'
import { CodeBlock, InfoBox, SectionHeader } from '../components'
import {
  DtCalendar,
  isBefore,
  isAfter,
  isSameDay,
  isSameMonth,
  isSameYear,
  isLeapYear,
  isBetween,
  addDays,
  addMonths,
  addYears,
  getDifferenceInDays,
  gregorianToJalali,
  jalaliToGregorian,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  getStartOfWeek,
  getEndOfWeek,
  getDaysInRange,
  getToday,
  dayToString
} from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import '../../../src/styles/index.scss'
import Link from 'next/link'
import { utilityCategories } from '../api-reference/apiReference'
import { renderText } from '../components/renderText'
import { utilitiesContent } from './utilitiesContent'

// Type links mapping
const typeLinks: Record<string, string> = {
  Day: '/types#day',
  Range: '/types#range',
  Multi: '/types#multi',
  Week: '/types#week',
  CalendarLocale: '/api-reference#calendarlocale',
  ValidationResult: '/api-reference#validationresult',
  CalendarType: '/types#calendartype',
  DateInput: '/types#dateinput'
}

// Function to render type with links
function renderTypeWithLinks(typeString: string) {
  // Split by common separators and punctuation
  const parts = typeString.split(/(\s+|[|&<>{}[\]()?,:=])/)

  return parts.map((part, index) => {
    const trimmedPart = part.trim()
    if (typeLinks[trimmedPart]) {
      return (
        <Link
          key={index}
          href={typeLinks[trimmedPart]}
          className='text-green-700 dark:text-accent-light hover:text-green-800 dark:hover:text-accent-light-hover underline'
        >
          {part}
        </Link>
      )
    }
    return part
  })
}

export default function Utilities() {
  const [selectedDate, setSelectedDate] = useState<Day | null>(null)

  const content = utilitiesContent

  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none mb-12'>
        <h1>{content.title}</h1>

        <p>{renderText(content.intro)}</p>

        <InfoBox mdSkip>
          <p className='text-sm text-gray-200'>
            <strong>Interactive Examples:</strong> Select a date in the calendar
            below to see how the utility functions work with real data.
          </p>
        </InfoBox>
      </div>

      {/* Interactive Demo */}
      <div
        data-md-skip
        className='bg-bg-secondary rounded-lg border border-border p-8 mb-12'
      >
        <div className='mb-6'>
          <h2 className='text-2xl font-bold text-gray-900 dark:text-white mb-2'>
            {content.interactiveDemo.title}
          </h2>
          <p className='text-gray-700 dark:text-gray-300 mb-4'>
            {content.interactiveDemo.description}
          </p>
          {!selectedDate && (
            <InfoBox>
              <p className='text-sm text-gray-200'>
                <strong>{content.interactiveDemo.tip}</strong>
              </p>
            </InfoBox>
          )}
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
              {content.interactiveDemo.selectDateTitle}
            </h3>
            <LiveDemo minHeight={400}>
              <DtCalendar
                dark={true}
                initValue={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                showWeekend={true}
                todayBtn={true}
              />
            </LiveDemo>
          </div>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
              {content.interactiveDemo.selectedDateTitle}
            </h3>
            <div className='bg-bg-tertiary p-4 rounded-lg'>
              {selectedDate ? (
                <>
                  <p className='text-sm text-gray-700 dark:text-gray-200 mb-2'>
                    <strong>Selected Date:</strong>{' '}
                    {dayToString(selectedDate, '/')}
                  </p>
                  <CodeBlock
                    language='json'
                    code={JSON.stringify(selectedDate, null, 2)}
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mt-2'
                  />
                </>
              ) : (
                <p className='text-sm text-gray-700 dark:text-gray-200'>
                  {content.interactiveDemo.noDateSelected}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className='space-y-12'>
        {/* Date Comparison */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='date-comparison'>
              {content.sections.dateComparison.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.dateComparison.description}
            </p>
          </div>

          <div className='space-y-6'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.dateComparison.basicComparisons.title}
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isBefore
                        .title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons.isBefore
                        .code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isBefore
                        .description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isBefore.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        <code>
                          {isBefore(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {isBefore(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? `Selected date is before today`
                            : `Selected date is not before today`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons
                          .isBefore.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isAfter
                        .title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons.isAfter
                        .code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isAfter
                        .description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isAfter.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        <code>
                          {isAfter(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {isAfter(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? `Selected date is after today`
                            : `Selected date is not after today`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons.isAfter
                          .noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isSameDay
                        .title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons.isSameDay
                        .code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons.isSameDay
                        .description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isSameDay.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        <code>
                          {isSameDay(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {isSameDay(
                            selectedDate,
                            getToday('gregorian'),
                            'gregorian'
                          )
                            ? `Selected date is today`
                            : `Selected date is not today`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons
                          .isSameDay.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isSameMonth.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons
                        .isSameMonth.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isSameMonth.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isSameMonth.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        <code>
                          {isSameMonth(selectedDate, getToday('gregorian'))
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {isSameMonth(selectedDate, getToday('gregorian'))
                            ? `Selected date is in the same month as today`
                            : `Selected date is not in the same month as today`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons
                          .isSameMonth.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isSameYear.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons
                        .isSameYear.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isSameYear.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isSameYear.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        <code>
                          {isSameYear(selectedDate, getToday('gregorian'))
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {isSameYear(selectedDate, getToday('gregorian'))
                            ? `Selected date is in the same year as today`
                            : `Selected date is not in the same year as today`}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons
                          .isSameYear.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isLeapYear.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateComparison.basicComparisons
                        .isLeapYear.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateComparison.basicComparisons
                        .isLeapYear.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateComparison.basicComparisons
                              .isLeapYear.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          year (selectedDate.year) = {selectedDate.year}
                          <br />
                          locale = 'gregorian'
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result (Gregorian):</strong>{' '}
                        <code>
                          {isLeapYear(selectedDate.year, 'gregorian')
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <strong>Result (Jalali):</strong>{' '}
                        <code>
                          {isLeapYear(selectedDate.year, 'jalali')
                            ? 'true'
                            : 'false'}
                        </code>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          Year {selectedDate.year} is{' '}
                          {isLeapYear(selectedDate.year, 'gregorian')
                            ? 'a leap year'
                            : 'not a leap year'}{' '}
                          in Gregorian calendar, and{' '}
                          {isLeapYear(selectedDate.year, 'jalali')
                            ? 'a leap year'
                            : 'not a leap year'}{' '}
                          in Jalali calendar
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateComparison.basicComparisons
                          .isLeapYear.noDateMessage
                      }
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.dateComparison.rangeChecking.title}
              </h3>
              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-white mb-2'>
                  {
                    content.sections.dateComparison.rangeChecking.isBetween
                      .title
                  }
                </h4>
                <CodeBlock
                  language='typescript'
                  code={
                    content.sections.dateComparison.rangeChecking.isBetween.code
                  }
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {
                    content.sections.dateComparison.rangeChecking.isBetween
                      .description
                  }
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateComparison.rangeChecking
                            .isBetween.functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input values:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        {(() => {
                          const today = getToday('gregorian')
                          const weekAgo = addDays(today, -7, 'gregorian')
                          const weekFromNow = addDays(today, 7, 'gregorian')
                          return (
                            <>
                              date (selectedDate) ={' '}
                              {dayToString(selectedDate, '/')}
                              <br />
                              startDate (weekAgo) = {dayToString(
                                weekAgo,
                                '/'
                              )}{' '}
                              (today - 7 days)
                              <br />
                              endDate (weekFromNow) ={' '}
                              {dayToString(weekFromNow, '/')} (today + 7 days)
                            </>
                          )
                        })()}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Result:</strong>{' '}
                      <code>
                        {(() => {
                          const today = getToday('gregorian')
                          const weekAgo = addDays(today, -7, 'gregorian')
                          const weekFromNow = addDays(today, 7, 'gregorian')
                          return isBetween(
                            selectedDate,
                            weekAgo,
                            weekFromNow,
                            'gregorian'
                          )
                            ? 'true'
                            : 'false'
                        })()}
                      </code>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300 text-xs'>
                        {(() => {
                          const today = getToday('gregorian')
                          const weekAgo = addDays(today, -7, 'gregorian')
                          const weekFromNow = addDays(today, 7, 'gregorian')
                          return isBetween(
                            selectedDate,
                            weekAgo,
                            weekFromNow,
                            'gregorian'
                          )
                            ? `Selected date is within the range`
                            : `Selected date is outside the range`
                        })()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {
                      content.sections.dateComparison.rangeChecking.isBetween
                        .noDateMessage
                    }
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Date Manipulation */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='date-manipulation'>
              {content.sections.dateManipulation.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.dateManipulation.description}
            </p>
          </div>

          <div className='space-y-6'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.dateManipulation.addingTimePeriods.title}
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addDays.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateManipulation.addingTimePeriods
                        .addDays.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addDays.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addDays.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Input values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date (selectedDate) = {dayToString(selectedDate, '/')}
                          <br />
                          days = 1
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addDays.resultLabel
                          }
                        </strong>{' '}
                        {dayToString(
                          addDays(selectedDate, 1, 'gregorian'),
                          '/'
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateManipulation.addingTimePeriods
                          .addDays.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addMonths.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateManipulation.addingTimePeriods
                        .addMonths.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addMonths.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addMonths.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Input values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date (selectedDate) = {dayToString(selectedDate, '/')}
                          <br />
                          months = 1
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addMonths.resultLabel
                          }
                        </strong>{' '}
                        {dayToString(
                          addMonths(selectedDate, 1, 'gregorian'),
                          '/'
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateManipulation.addingTimePeriods
                          .addMonths.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addYears.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateManipulation.addingTimePeriods
                        .addYears.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .addYears.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addYears.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Input values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date (selectedDate) = {dayToString(selectedDate, '/')}
                          <br />
                          years = 1
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .addYears.resultLabel
                          }
                        </strong>{' '}
                        {dayToString(
                          addYears(selectedDate, 1, 'gregorian'),
                          '/'
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateManipulation.addingTimePeriods
                          .addYears.noDateMessage
                      }
                    </div>
                  )}
                </div>

                <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                  <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .getDifferenceInDays.title
                    }
                  </h4>
                  <CodeBlock
                    language='typescript'
                    code={
                      content.sections.dateManipulation.addingTimePeriods
                        .getDifferenceInDays.code
                    }
                    customStyle={{
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      lineHeight: '1.5',
                      padding: '0.5rem'
                    }}
                    className='mb-2'
                  />
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                    {
                      content.sections.dateManipulation.addingTimePeriods
                        .getDifferenceInDays.description
                    }
                  </p>
                  {selectedDate ? (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                      <div>
                        <strong>Function call:</strong>
                        <br />
                        <code className='text-xs'>
                          {
                            content.sections.dateManipulation.addingTimePeriods
                              .getDifferenceInDays.functionCall
                          }
                        </code>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Input values:</strong>
                        <br />
                        <span className='text-gray-700 dark:text-gray-300'>
                          date1 (selectedDate) ={' '}
                          {dayToString(selectedDate, '/')}
                          <br />
                          date2 (today) ={' '}
                          {dayToString(getToday('gregorian'), '/')}
                        </span>
                      </div>
                      <div className='mt-2 pt-2 border-t border-border'>
                        <strong>Result:</strong>{' '}
                        {getDifferenceInDays(
                          selectedDate,
                          getToday('gregorian'),
                          'gregorian'
                        )}{' '}
                        days
                        <br />
                        <span className='text-gray-700 dark:text-gray-300 text-xs'>
                          {(() => {
                            const diff = getDifferenceInDays(
                              selectedDate,
                              getToday('gregorian'),
                              'gregorian'
                            )
                            if (diff > 0) {
                              return `Selected date is ${diff} day${diff !== 1 ? 's' : ''} after today (positive = date1 is after date2)`
                            } else if (diff < 0) {
                              return `Selected date is ${Math.abs(diff)} day${Math.abs(diff) !== 1 ? 's' : ''} before today (negative = date1 is before date2)`
                            } else {
                              return `Selected date is today (0 = same day)`
                            }
                          })()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                      {
                        content.sections.dateManipulation.addingTimePeriods
                          .getDifferenceInDays.noDateMessage
                      }
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Calendar Conversion */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='calendar-conversion'>
              {content.sections.calendarConversion.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.calendarConversion.description}
            </p>
          </div>

          <div className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.calendarConversion.gregorianToJalali.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={
                    content.sections.calendarConversion.gregorianToJalali.code
                  }
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {
                    content.sections.calendarConversion.gregorianToJalali
                      .description
                  }
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.calendarConversion.gregorianToJalali
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        gregorianDate (selectedDate) ={' '}
                        {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.calendarConversion.gregorianToJalali
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(gregorianToJalali(selectedDate), '/')}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {
                      content.sections.calendarConversion.gregorianToJalali
                        .noDateMessage
                    }
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.calendarConversion.jalaliToGregorian.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={
                    content.sections.calendarConversion.jalaliToGregorian.code
                  }
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {
                    content.sections.calendarConversion.jalaliToGregorian
                      .description
                  }
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.calendarConversion.jalaliToGregorian
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        jalaliDate ={' '}
                        {dayToString(gregorianToJalali(selectedDate), '/')}{' '}
                        (converted from selectedDate)
                        <br />
                        <span className='text-xs'>
                          Original: {dayToString(selectedDate, '/')}
                        </span>
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.calendarConversion.jalaliToGregorian
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(
                        jalaliToGregorian(gregorianToJalali(selectedDate)),
                        '/'
                      )}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {
                      content.sections.calendarConversion.jalaliToGregorian
                        .noDateMessage
                    }
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Date Boundaries */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='date-boundaries'>
              {content.sections.dateBoundaries.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300 mb-4'>
              {content.sections.dateBoundaries.description}
            </p>
            <InfoBox>
              <p className='text-sm text-gray-200'>
                <strong>{content.sections.dateBoundaries.example}</strong>
              </p>
            </InfoBox>
          </div>

          <div className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.startOfDay.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.startOfDay.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.startOfDay.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.startOfDay
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {content.sections.dateBoundaries.startOfDay.resultLabel}
                      </strong>{' '}
                      {dayToString(startOfDay(selectedDate), '/')} 00:00:00
                      <br />
                      <span className='text-gray-700 dark:text-gray-300 text-xs'>
                        {content.sections.dateBoundaries.startOfDay.resultNote}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.startOfDay.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.endOfDay.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.endOfDay.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.endOfDay.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {content.sections.dateBoundaries.endOfDay.functionCall}
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {content.sections.dateBoundaries.endOfDay.resultLabel}
                      </strong>{' '}
                      {dayToString(endOfDay(selectedDate), '/')} 23:59:59
                      <br />
                      <span className='text-gray-700 dark:text-gray-300 text-xs'>
                        {content.sections.dateBoundaries.endOfDay.resultNote}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.endOfDay.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.startOfMonth.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.startOfMonth.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.startOfMonth.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.startOfMonth
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.dateBoundaries.startOfMonth
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(
                        startOfMonth(selectedDate, 'gregorian'),
                        '/'
                      )}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.startOfMonth.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.endOfMonth.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.endOfMonth.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.endOfMonth.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.endOfMonth
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {content.sections.dateBoundaries.endOfMonth.resultLabel}
                      </strong>{' '}
                      {dayToString(endOfMonth(selectedDate, 'gregorian'), '/')}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.endOfMonth.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.startOfYear.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.startOfYear.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.startOfYear.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.startOfYear
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.dateBoundaries.startOfYear
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(startOfYear(selectedDate), '/')}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.startOfYear.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.endOfYear.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.endOfYear.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.endOfYear.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {content.sections.dateBoundaries.endOfYear.functionCall}
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {content.sections.dateBoundaries.endOfYear.resultLabel}
                      </strong>{' '}
                      {dayToString(endOfYear(selectedDate, 'gregorian'), '/')}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.endOfYear.noDateMessage}
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.getStartOfWeek.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.getStartOfWeek.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.getStartOfWeek.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.getStartOfWeek
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                        <br />
                        weekStart = 0 (Sunday)
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.dateBoundaries.getStartOfWeek
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(
                        getStartOfWeek(selectedDate, 0, 'gregorian'),
                        '/'
                      )}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {
                      content.sections.dateBoundaries.getStartOfWeek
                        .noDateMessage
                    }
                  </div>
                )}
              </div>

              <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
                <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                  {content.sections.dateBoundaries.getEndOfWeek.title}
                </h4>
                <CodeBlock
                  language='typescript'
                  code={content.sections.dateBoundaries.getEndOfWeek.code}
                  customStyle={{
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                    padding: '0.5rem'
                  }}
                  className='mb-2'
                />
                <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                  {content.sections.dateBoundaries.getEndOfWeek.description}
                </p>
                {selectedDate ? (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                    <div>
                      <strong>Function call:</strong>
                      <br />
                      <code className='text-xs'>
                        {
                          content.sections.dateBoundaries.getEndOfWeek
                            .functionCall
                        }
                      </code>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>Input value:</strong>
                      <br />
                      <span className='text-gray-700 dark:text-gray-300'>
                        date (selectedDate) = {dayToString(selectedDate, '/')}
                        <br />
                        weekStart = 0 (Sunday)
                      </span>
                    </div>
                    <div className='mt-2 pt-2 border-t border-border'>
                      <strong>
                        {
                          content.sections.dateBoundaries.getEndOfWeek
                            .resultLabel
                        }
                      </strong>{' '}
                      {dayToString(
                        getEndOfWeek(selectedDate, 0, 'gregorian'),
                        '/'
                      )}
                    </div>
                  </div>
                ) : (
                  <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                    {content.sections.dateBoundaries.getEndOfWeek.noDateMessage}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Range Utilities */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='range-utilities'>
              {content.sections.rangeUtilities.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.rangeUtilities.description}
            </p>
          </div>

          <div className='space-y-6'>
            <div className='border border-border rounded-lg p-4 bg-bg-tertiary'>
              <h4 className='font-medium text-gray-900 dark:text-white mb-2'>
                {content.sections.rangeUtilities.getDaysInRange.title}
              </h4>
              <CodeBlock
                language='typescript'
                code={content.sections.rangeUtilities.getDaysInRange.code}
                customStyle={{
                  borderRadius: '0.25rem',
                  fontSize: '0.75rem',
                  lineHeight: '1.5',
                  padding: '0.5rem'
                }}
                className='mb-2'
              />
              <p className='text-sm text-gray-700 dark:text-gray-300 mb-2'>
                {content.sections.rangeUtilities.getDaysInRange.description}
              </p>
              {selectedDate ? (
                <div className='mt-2 p-2 bg-bg-secondary rounded text-xs space-y-1'>
                  <div>
                    <strong>Function call:</strong>
                    <br />
                    <code className='text-xs'>
                      {
                        content.sections.rangeUtilities.getDaysInRange
                          .functionCall
                      }
                    </code>
                  </div>
                  <div className='mt-2 pt-2 border-t border-border'>
                    <strong>Input values:</strong>
                    <br />
                    <span className='text-gray-700 dark:text-gray-300'>
                      {(() => {
                        const today = getToday('gregorian')
                        const weekAgo = addDays(today, -7, 'gregorian')
                        return (
                          <>
                            range.from (weekAgo) = {dayToString(weekAgo, '/')}
                            <br />
                            range.to (today) = {dayToString(today, '/')}
                          </>
                        )
                      })()}
                    </span>
                  </div>
                  <div className='mt-2 pt-2 border-t border-border'>
                    <strong>
                      {
                        content.sections.rangeUtilities.getDaysInRange
                          .resultLabel
                      }
                    </strong>
                    <br />
                    <div className='mt-1 max-h-32 overflow-y-auto'>
                      {(() => {
                        const today = getToday('gregorian')
                        const weekAgo = addDays(today, -7, 'gregorian')
                        const days = getDaysInRange(
                          { from: weekAgo, to: today },
                          'gregorian'
                        )
                        return (
                          <span className='text-gray-700 dark:text-gray-300 text-xs'>
                            {days.length} days: [
                            {days.map((d) => dayToString(d, '/')).join(', ')}]
                          </span>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className='mt-2 p-2 bg-bg-secondary rounded text-xs text-gray-700 dark:text-gray-300'>
                  {content.sections.rangeUtilities.getDaysInRange.noDateMessage}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Usage Examples */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='usage-examples'>
              {content.sections.usageExamples.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.usageExamples.description}
            </p>
          </div>

          <div className='space-y-6'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.usageExamples.dateRangeValidation.title}
              </h3>
              <CodeBlock
                language='typescript'
                code={content.sections.usageExamples.dateRangeValidation.code}
              />
            </div>

            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.usageExamples.calendarConversion.title}
              </h3>
              <CodeBlock
                language='typescript'
                code={content.sections.usageExamples.calendarConversion.code}
              />
            </div>

            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                {content.sections.usageExamples.ageCalculation.title}
              </h3>
              <CodeBlock
                language='typescript'
                code={content.sections.usageExamples.ageCalculation.code}
              />
            </div>
          </div>
        </section>

        {/* Function Reference */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='function-reference'>
              {content.sections.functionReference.title}
            </SectionHeader>
            <p className='text-gray-700 dark:text-gray-300'>
              {content.sections.functionReference.description}
            </p>
          </div>

          <div className='overflow-x-auto'>
            <table className='min-w-full divide-y divide-border border border-border rounded-lg'>
              <thead className='bg-bg-tertiary'>
                <tr>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                    Function
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                    Signature
                  </th>
                  <th className='px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className='bg-bg-secondary divide-y divide-border'>
                {utilityCategories.map((category) => (
                  <Fragment key={category.name}>
                    <tr className='bg-bg-tertiary'>
                      <th
                        colSpan={3}
                        className='px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'
                      >
                        {category.name}
                      </th>
                    </tr>
                    {category.utilities.map((utility) => (
                      <tr key={utility.name} id={utility.name}>
                        <td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white'>
                          <code>{utility.name}</code>
                        </td>
                        <td className='px-6 py-4 text-sm text-gray-700 dark:text-gray-300'>
                          <code>{renderTypeWithLinks(utility.signature)}</code>
                        </td>
                        <td className='px-6 py-4 text-sm text-gray-700 dark:text-gray-300'>
                          {utility.description}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
