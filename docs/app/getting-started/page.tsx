'use client'

import { HeadingLink } from '../components/HeadingLink'
import { LiveDemo } from '../components/LiveDemo'
import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import '../../../src/styles/index.scss'
import { Breadcrumb, CodeBlock, FeatureList } from '../components'
import { renderText } from '../components/renderText'
import { useTheme } from '../contexts/ThemeContext'
import { gettingStartedContent } from './gettingStartedContent'

export default function GettingStarted() {
  const [date, setDate] = useState<Day | null>(null)
  const { theme } = useTheme()
  const { title, intro, install, firstPicker, options, languageAndCalendar } =
    gettingStartedContent

  return (
    <div className='max-w-4xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <Breadcrumb>GET STARTED &gt;</Breadcrumb>
        <h1>{title}</h1>
        <p>{intro}</p>

        <h2 id='install'>
          {install.title}
          <HeadingLink id='install' />
        </h2>
        <p>{install.text}</p>
        <CodeBlock language='bash' code={install.code} className='mb-4' />

        <h2 id='add-the-picker'>
          {firstPicker.title}
          <HeadingLink id='add-the-picker' />
        </h2>
        <p>{renderText(firstPicker.text)}</p>
        <CodeBlock code={firstPicker.code} className='mb-4' />
        <h3>{firstPicker.resultTitle}</h3>
        <p>{renderText(firstPicker.resultText)}</p>
      </div>

      <div className='my-6 p-6 bg-bg-secondary border border-border rounded-lg'>
        <LiveDemo minHeight={44}>
          <DtPicker
            initValue={date}
            onChange={setDate}
            dark={theme === 'dark'}
          />
        </LiveDemo>
        <pre className='mt-4 text-sm text-gray-700 dark:text-gray-200'>
          {JSON.stringify(date)}
        </pre>
      </div>

      <div className='prose prose-lg max-w-none'>
        <p>{renderText(firstPicker.calendarOnly)}</p>

        <h2 id='options'>
          {options.title}
          <HeadingLink id='options' />
        </h2>
        <table>
          <thead>
            <tr>
              <th>Add this prop</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            {options.items.map((item) => (
              <tr key={item.code}>
                <td>
                  <code>{item.code}</code>
                </td>
                <td>{renderText(item.text)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 id='language-and-calendar'>
          {languageAndCalendar.title}
          <HeadingLink id='language-and-calendar' />
        </h2>
        <p>{renderText(languageAndCalendar.text)}</p>

        <FeatureList
          title='Next Steps'
          items={gettingStartedContent.nextSteps}
          variant='next-steps'
          headingLevel={2}
        />
      </div>
    </div>
  )
}
