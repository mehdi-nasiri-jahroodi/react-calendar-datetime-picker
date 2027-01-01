import Link from 'next/link'
import { CodeBlock, SectionHeader } from '../components'
import { HeadingLink } from '../components/HeadingLink'
import { renderText } from '../components/renderText'
import { utilityCategories } from '../api-reference/apiReference'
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

// Ids of sections that this page had before, so old links still work
const OLD_IDS: Record<string, string> = { getDaysInRange: 'range-utilities' }

const exampleStyle = {
  borderRadius: '0.25rem',
  lineHeight: '1.6',
  padding: '0.75rem'
}

export default function Utilities() {
  const { title, intro, usage, indexTitle, usageExamples } = utilitiesContent

  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none mb-8'>
        <h1>{title}</h1>
        <p>{renderText(intro)}</p>
        <p>{usage.description}</p>
      </div>
      <CodeBlock language='typescript' code={usage.code} className='mb-12' />

      {/* Links to every function. The Markdown docs don't need them. */}
      <nav
        id='function-reference'
        data-md-skip
        aria-label={indexTitle}
        className='bg-bg-secondary rounded-lg border border-border p-4 sm:p-8 mb-12'
      >
        <h2 className='text-2xl font-bold text-gray-900 dark:text-white mb-6'>
          {indexTitle}
        </h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {utilityCategories.map((category) => (
            <div key={category.id}>
              <a
                href={`#${category.id}`}
                className='font-semibold text-gray-900 dark:text-white hover:underline'
              >
                {category.name}
              </a>
              <ul className='mt-2 space-y-1 text-sm'>
                {category.utilities.map(({ name }) => (
                  <li key={name}>
                    <a
                      href={`#${name}`}
                      className='text-green-700 dark:text-accent-light hover:underline'
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className='space-y-12'>
        {utilityCategories.map((category) => (
          <section
            key={category.id}
            className='bg-bg-secondary rounded-lg border border-border p-4 sm:p-8'
          >
            <SectionHeader id={category.id}>{category.name}</SectionHeader>
            <p className='text-gray-700 dark:text-gray-300 mb-6'>
              {category.description}
            </p>

            <div className='space-y-4'>
              {category.utilities.map((utility) => (
                <div
                  key={utility.name}
                  id={utility.name}
                  className='border border-border rounded-lg p-4 bg-bg-tertiary'
                >
                  {OLD_IDS[utility.name] && <span id={OLD_IDS[utility.name]} />}
                  <h3 className='font-medium text-gray-900 dark:text-white mb-1'>
                    {utility.name}
                    <HeadingLink id={utility.name} />
                  </h3>
                  <p className='text-sm text-gray-700 dark:text-gray-300 mb-3'>
                    {utility.description}
                  </p>
                  <CodeBlock
                    language='typescript'
                    code={utility.example}
                    customStyle={exampleStyle}
                  />
                  <p className='mt-3 text-xs text-gray-700 dark:text-gray-300 break-words'>
                    <code>{renderTypeWithLinks(utility.signature)}</code>
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className='bg-bg-secondary rounded-lg border border-border p-4 sm:p-8'>
          <SectionHeader id='usage-examples'>
            {usageExamples.title}
          </SectionHeader>
          <p className='text-gray-700 dark:text-gray-300 mb-6'>
            {usageExamples.description}
          </p>

          <div className='space-y-6'>
            {[
              usageExamples.dateRangeValidation,
              usageExamples.calendarConversion,
              usageExamples.ageCalculation
            ].map((example) => (
              <div key={example.title}>
                <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-4'>
                  {example.title}
                </h3>
                <CodeBlock language='typescript' code={example.code} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
