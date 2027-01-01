'use client'

import { useState } from 'react'
import { DtCalendar, DtPicker } from 'react-calendar-datetime-picker'
import type { InitValueInput } from 'react-calendar-datetime-picker'
import '../../../src/styles/index.scss'
import { focusTrapExample, keyboardExample } from './accessibilityConfig'
import { accessibilityContent } from './accessibilityContent'
import { ExampleRenderer } from '../components/ExampleRenderer'
import { CategoryContentDisplay } from '../components/CategoryContentDisplay'
import { OldIds } from '../components/OldIds'
import { LiveDemo } from '../components/LiveDemo'
import { CodeBlock, SectionHeader, KeyboardShortcutsCard } from '../components'

const aria = accessibilityContent['ARIA Support and Screen Readers']

const highContrastCss = `/* High contrast theme */
.calendar-high-contrast {
  /* Header, selected day and buttons: white on black */
  --calendar-header-bg: black;
  --calendar-text-header: white;
  --calendar-selected-day: black;
  --calendar-primary: black;
  --calendar-primary-hover: #333333;

  /* Days: black on white */
  --calendar-bg: white;
  --calendar-bg-hover: #eeeeee;
  --calendar-text: black;
  --calendar-text-light: black;
  --calendar-text-day-names: black;
  --calendar-weekends: #990000;
  --calendar-today: black;

  /* Disabled days and days of other months: gray */
  --calendar-bg-disabled: white;
  --calendar-text-disabled: #4d4d4d;
  --calendar-bg-other-month: #eeeeee;
  --calendar-text-other-month: #4d4d4d;
  --calendar-selected-range: #eeeeee;
  --calendar-selected-range-color: black;

  --calendar-border: black;
  --calendar-border-focus: black;
}`

export default function Accessibility() {
  const [accessibleDate, setAccessibleDate] = useState<
    InitValueInput | undefined
  >(undefined)

  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none mb-12'>
        <h1>Accessibility</h1>

        <p>
          React Calendar DateTime Picker is built with accessibility in mind. It
          works with the keyboard and uses ARIA attributes for screen readers.
        </p>
      </div>

      <div className='space-y-16'>
        {/* Keyboard */}
        <section
          id='keyboard-navigation'
          className='bg-bg-secondary rounded-lg border border-border p-8'
        >
          <div className='mb-6'>
            <SectionHeader linkId='keyboard-navigation'>
              Keyboard Navigation
            </SectionHeader>
            <CategoryContentDisplay
              categoryName='Keyboard Navigation'
              source='accessibility'
              examplesContent={{}}
              internationalizationContent={accessibilityContent}
            />
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8'>
            <div data-md-skip>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                Try Keyboard Navigation
              </h3>
              <div className='picker-container'>
                <DtPicker
                  initValue={accessibleDate}
                  onChange={(date) =>
                    setAccessibleDate(date as InitValueInput | undefined)
                  }
                  placeholder='Tab here and press Enter to open'
                  showWeekend={true}
                  todayBtn={true}
                  clearBtn={true}
                />
              </div>
              <div className='mt-4 p-4 bg-bg-tertiary rounded-lg'>
                <p className='text-sm text-gray-700 dark:text-gray-200'>
                  <strong>How to test:</strong> Tab to the input field, press
                  Enter to open the calendar, then use arrow keys to navigate
                  dates.
                </p>
              </div>
            </div>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                Keyboard Shortcuts
              </h3>
              <div className='space-y-4'>
                <KeyboardShortcutsCard
                  title='Date Picker Input'
                  shortcuts={
                    accessibilityContent['Keyboard Navigation']
                      .keyboardShortcuts.datePickerInput
                  }
                />
                <KeyboardShortcutsCard
                  title='Calendar Navigation'
                  shortcuts={
                    accessibilityContent['Keyboard Navigation']
                      .keyboardShortcuts.calendarNavigation
                  }
                />
                <KeyboardShortcutsCard
                  title='Wheel Time Picker'
                  shortcuts={
                    accessibilityContent['Keyboard Navigation']
                      .keyboardShortcuts.timeWheel
                  }
                />
              </div>
            </div>
          </div>

          <OldIds
            ids={[
              'keyboard-navigation-keyboardnavigationpicker',
              'keyboard-navigation-keyboardshortcutstoday'
            ]}
          />
          <ExampleRenderer
            config={keyboardExample}
            exampleKey='KeyboardNavigationBasic'
            category='Keyboard Navigation'
          />
        </section>

        {/* Screen readers */}
        <section
          id='aria-support-and-screen-readers'
          className='bg-bg-secondary rounded-lg border border-border p-8'
        >
          <div className='mb-6'>
            <SectionHeader linkId='aria-support-and-screen-readers'>
              ARIA Support and Screen Readers
            </SectionHeader>
            <CategoryContentDisplay
              categoryName='ARIA Support and Screen Readers'
              source='accessibility'
              examplesContent={{}}
              internationalizationContent={accessibilityContent}
            />
          </div>

          <div className='space-y-8 text-gray-700 dark:text-gray-300'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                What Screen Readers Can Read
              </h3>
              <ul className='list-disc pl-5 space-y-1'>
                {aria.announcements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className='mt-4'>
                The calendar has no ARIA live region: changing the month is not
                announced by itself.
              </p>
            </div>

            <div>
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                ARIA Attributes
              </h3>
              <div className='overflow-x-auto'>
                <table className='min-w-full divide-y divide-border'>
                  <thead>
                    <tr className='bg-bg-tertiary'>
                      <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                        Element
                      </th>
                      <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                        ARIA Attribute
                      </th>
                      <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className='bg-bg-secondary divide-y divide-border'>
                    {accessibilityContent[
                      'ARIA Support and Screen Readers'
                    ].ariaAttributesTable.map((row, index) => (
                      <tr
                        key={index}
                        className='hover:bg-bg-tertiary/50 transition-colors'
                      >
                        <td className='px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white'>
                          {row.element}
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap text-sm'>
                          <code className='px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs font-mono'>
                            {row.attribute}
                          </code>
                        </td>
                        <td className='px-6 py-4 text-sm text-gray-700 dark:text-gray-300'>
                          {row.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <OldIds
                ids={['aria-support-and-screen-readers-arialabelsexample']}
              />
              <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                Test with a Screen Reader
              </h3>
              <ol className='list-decimal pl-5 space-y-1'>
                {aria.testSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className='mt-4'>
                The exact words depend on the screen reader.
              </p>
            </div>
          </div>
        </section>

        {/* Focus */}
        <section
          id='focus-management'
          className='bg-bg-secondary rounded-lg border border-border p-8'
        >
          <div className='mb-6'>
            <SectionHeader linkId='focus-management'>
              Focus Management
            </SectionHeader>
            <CategoryContentDisplay
              categoryName='Focus Management'
              source='accessibility'
              examplesContent={{}}
              internationalizationContent={accessibilityContent}
            />
          </div>

          <OldIds ids={['keyboard-navigation-focustrappicker']} />
          <ExampleRenderer
            config={focusTrapExample}
            exampleKey='FocusTrapPicker'
            category='Focus Management'
          />
        </section>

        {/* RTL */}
        <section
          id='rtl-support'
          className='bg-bg-secondary rounded-lg border border-border p-8'
        >
          <div className='mb-6'>
            <SectionHeader linkId='rtl-support'>
              RTL (Right-to-Left) Support
            </SectionHeader>
            <CategoryContentDisplay
              categoryName='RTL (Right-to-Left) Support'
              source='accessibility'
              examplesContent={{}}
              internationalizationContent={accessibilityContent}
            />
          </div>

          <CodeBlock
            language='tsx'
            code={`<DtPicker
  calendarSystem="jalali"
  placeholder="تاریخ را انتخاب کنید"
/>`}
          />
        </section>

        {/* High contrast */}
        <section
          id='high-contrast-mode'
          className='bg-bg-secondary rounded-lg border border-border p-8'
        >
          <div className='mb-6'>
            <SectionHeader linkId='high-contrast-mode'>
              High Contrast Mode
            </SectionHeader>
            <CategoryContentDisplay
              categoryName='High Contrast Mode'
              source='accessibility'
              examplesContent={{}}
              internationalizationContent={accessibilityContent}
            />
          </div>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
            <div>
              <div className='calendar-container'>
                <LiveDemo minHeight={400}>
                  <style>{highContrastCss}</style>
                  <DtCalendar
                    calenderModalClass='calendar-high-contrast'
                    showWeekend
                    todayBtn
                    onChange={() => {}}
                  />
                </LiveDemo>
              </div>
            </div>
            <div>
              <CodeBlock
                language='css'
                code={highContrastCss}
                className='mb-4'
              />
              <CodeBlock
                language='tsx'
                code={`<DtCalendar
  calenderModalClass="calendar-high-contrast"
  showWeekend
  todayBtn
/>`}
              />
            </div>
          </div>
        </section>

        {/* Testing */}
        <section className='bg-bg-secondary rounded-lg border border-border p-8'>
          <div className='mb-6'>
            <SectionHeader id='testing-accessibility'>
              Testing Accessibility
            </SectionHeader>
            {/* Show only intro for Testing Accessibility section */}
            {accessibilityContent['Testing Accessibility']?.intro && (
              <p className='text-gray-600 dark:text-gray-400 text-lg mb-6'>
                {accessibilityContent['Testing Accessibility'].intro}
              </p>
            )}
          </div>

          <div className='space-y-8'>
            {/* Recommended Testing Tools */}
            <div className='bg-gradient-to-br from-green-50/50 to-emerald-50/50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl border border-green-200/50 dark:border-green-800/50 p-6 shadow-sm'>
              <div className='flex items-center gap-3 mb-6'>
                <div className='w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
                  <svg
                    className='w-6 h-6 text-green-600 dark:text-green-400'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                </div>
                <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Recommended Testing Tools
                </h3>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='bg-white/50 dark:bg-gray-800/30 rounded-lg p-4 border border-green-200/30 dark:border-green-800/30'>
                  <div className='flex items-center gap-2 mb-3'>
                    <svg
                      className='w-5 h-5 text-green-600 dark:text-green-400'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4'
                      />
                    </svg>
                    <h4 className='font-semibold text-gray-900 dark:text-white'>
                      Automated Tools
                    </h4>
                  </div>
                  <ul className='space-y-2.5'>
                    {[
                      'axe-core (Chrome extension)',
                      'WAVE (Web Accessibility Evaluation Tool)',
                      'Lighthouse (Chrome DevTools)',
                      'axe DevTools'
                    ].map((tool, index) => (
                      <li
                        key={index}
                        className='flex items-start gap-2.5 text-green-800 dark:text-green-200 text-sm'
                      >
                        <span className='mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400' />
                        <span>{tool}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className='bg-white/50 dark:bg-gray-800/30 rounded-lg p-4 border border-green-200/30 dark:border-green-800/30'>
                  <div className='flex items-center gap-2 mb-3'>
                    <svg
                      className='w-5 h-5 text-green-600 dark:text-green-400'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4'
                      />
                    </svg>
                    <h4 className='font-semibold text-gray-900 dark:text-white'>
                      Manual Testing
                    </h4>
                  </div>
                  <ul className='space-y-2.5'>
                    {[
                      'Keyboard-only navigation',
                      'Screen reader testing (NVDA, JAWS, VoiceOver)',
                      'High contrast mode',
                      'Zoomed viewing (200%+)'
                    ].map((method, index) => (
                      <li
                        key={index}
                        className='flex items-start gap-2.5 text-green-800 dark:text-green-200 text-sm'
                      >
                        <span className='mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400' />
                        <span>{method}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Keyboard Testing Checklist */}
            <div className='bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-xl border border-amber-200/50 dark:border-amber-800/50 p-6 shadow-sm'>
              <div className='flex items-center gap-3 mb-6'>
                <div className='w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
                  <svg
                    className='w-6 h-6 text-amber-600 dark:text-amber-400'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'
                    />
                  </svg>
                </div>
                <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
                  Keyboard Testing Checklist
                </h3>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {[
                  'Tab order follows logical sequence',
                  'All interactive elements are keyboard accessible',
                  'Focus indicators are visible',
                  'Escape key closes modals',
                  'Enter/Space activate buttons',
                  'Arrow keys navigate dates appropriately'
                ].map((item, index) => (
                  <div
                    key={index}
                    className='flex items-start gap-3 bg-white/50 dark:bg-gray-800/30 rounded-lg p-3 border border-amber-200/30 dark:border-amber-800/30'
                  >
                    <svg
                      className='w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
                      />
                    </svg>
                    <span className='text-amber-800 dark:text-amber-200 text-sm'>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
