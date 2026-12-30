'use client'

import Link from 'next/link'
import '../../../src/styles/index.scss'
import { HeadingLink } from '../components/HeadingLink'
import { examples } from '../examples/examplesConfig'
import { ExampleRenderer } from '../components/ExampleRenderer'
import { TranslationCustomizationContent } from './TranslationCustomizationContent'
import { CodeBlock } from '../components'
import { calendarAndLanguage } from './internationalizationContent'
import { ScrollToExample } from '../components/ScrollToExample'

// Helper function to convert string to kebab case for IDs
const toKebabCase = (str: string) =>
  str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

export default function Internationalization() {
  const internationalizationGroups = Object.entries(examples).filter(
    ([groupName]) =>
      groupName === 'Locale' || groupName === 'Translation Customization'
  )

  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <ScrollToExample />
      <div className='prose prose-lg max-w-none mb-12'>
        <h1>Internationalization</h1>
        <p>
          React Calendar DateTime Picker supports multiple locales and allows
          you to customize translations to match your application's
          requirements. This page covers locale support and translation
          customization options.
        </p>
      </div>

      <div className='prose prose-lg max-w-none mb-12'>
        <h2 id='calendar-and-language'>
          Calendar and language
          <HeadingLink id='calendar-and-language' />
        </h2>
        <p>
          <code>calendarSystem</code> sets the calendar and <code>locale</code>{' '}
          sets the language. A Jalali calendar is in Persian by default.
        </p>
        <table>
          <thead>
            <tr>
              <th>Props</th>
              <th>Calendar</th>
              <th>Language</th>
            </tr>
          </thead>
          <tbody>
            {calendarAndLanguage.map((row) => (
              <tr key={row.props}>
                <td>{row.props ? <code>{row.props}</code> : 'None'}</td>
                <td>{row.calendar}</td>
                <td>{row.language}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Locales Section */}
      <section className='bg-bg-secondary rounded-lg border border-border p-8 mb-12'>
        <div className='mb-6'>
          <h2
            id='locales'
            className='text-2xl font-semibold text-gray-900 dark:text-white mb-4'
          >
            Locales
            <HeadingLink id='locales' />
          </h2>
          <p className='text-gray-700 dark:text-gray-300 mb-4'>
            A locale determines the language and regional settings for the
            calendar component. When you set the <code>locale</code> prop, the
            calendar automatically adapts all UI text, including month names,
            weekday names, button labels, and number formatting to match the
            selected language. Each locale also configures the text direction
            (LTR or RTL) and number system (Latin or Persian numerals).
          </p>
          <div className='mt-4 mb-4'>
            <CodeBlock
              language='typescript'
              code={`type CalendarUILocale = 'en' | 'fa' | CalendarTranslations

// 'en' and 'fa' are built in. Import other languages:
import { de } from 'react-calendar-datetime-picker/locales'

<DtCalendar locale={de} />`}
            />
          </div>
        </div>

        <div>
          <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
            Supported Locales
          </h3>
          <p className='text-gray-700 dark:text-gray-300 mb-4'>
            English and Persian are built in. German, Spanish, French and Korean
            are in <code>react-calendar-datetime-picker/locales</code>. You only
            download the languages you import.
          </p>
          <p className='text-gray-700 dark:text-gray-300 mb-2'>
            For another language, pass your own object with all texts of{' '}
            <Link
              href='#translation-customization'
              className='text-accent-light hover:text-accent-light-hover'
            >
              <code>CalendarTranslations</code>
            </Link>
            . See the{' '}
            <Link
              href='#locale-yourownlanguage'
              className='text-accent-light hover:text-accent-light-hover'
            >
              complete example
            </Link>
            .
          </p>
          <ul className='list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1 mb-4'>
            <li>
              Add <code>jalaliMonths</code> for the Jalali calendar, or its
              month names are in Latin letters, such as Farvardin.
            </li>
            <li>
              Define the object outside of your component, or the calendar does
              unnecessary work on every render.
            </li>
          </ul>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-6'>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                English (en) - Default
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Latin numbers</li>
                <li>• Left-to-right (LTR)</li>
                <li>• English month/weekday names</li>
              </ul>
            </div>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                Persian/Farsi (fa)
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Persian numbers</li>
                <li>• Right-to-left (RTL)</li>
                <li>• Persian month/weekday names</li>
              </ul>
            </div>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                German (de)
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Latin numbers</li>
                <li>• Left-to-right (LTR)</li>
                <li>• German month/weekday names</li>
              </ul>
            </div>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                Spanish (es)
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Latin numbers</li>
                <li>• Left-to-right (LTR)</li>
                <li>• Spanish month/weekday names</li>
              </ul>
            </div>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                French (fr)
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Latin numbers</li>
                <li>• Left-to-right (LTR)</li>
                <li>• French month/weekday names</li>
              </ul>
            </div>
            <div className='bg-bg-tertiary rounded-lg p-4'>
              <h4 className='font-semibold text-gray-900 dark:text-white mb-2'>
                Korean (ko)
              </h4>
              <ul className='text-sm text-gray-700 dark:text-gray-300 space-y-1'>
                <li>• Latin numbers</li>
                <li>• Left-to-right (LTR)</li>
                <li>• Korean month/weekday names</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className='space-y-16'>
        {internationalizationGroups.map(([groupName, groupExamples]) => (
          <div key={groupName} id={toKebabCase(groupName)}>
            <h2 className='text-3xl font-bold text-gray-900 dark:text-white mb-8 pb-4 border-b border-border'>
              {groupName === 'Locale' ? 'Locales' : groupName}
              <HeadingLink id={toKebabCase(groupName)} />
            </h2>
            {groupName === 'Translation Customization' && (
              <TranslationCustomizationContent />
            )}
            <div className='space-y-8'>
              {Object.entries(groupExamples).map(([exampleKey, config]) => (
                <ExampleRenderer
                  key={exampleKey}
                  config={config}
                  exampleKey={exampleKey}
                  category={groupName}
                  showFullOutput={
                    groupName === 'Locale' && exampleKey === 'PersianCalendar'
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
