'use client'

import Link from 'next/link'
import { HeadingLink } from '../components/HeadingLink'
import { CodeBlock, Note } from '../components'
import { renderText } from '../components/renderText'
import { SITE_URL } from '../config/pages'
import { migrationContent } from './migrationContent'

const cellClass = 'px-6 py-3 text-left text-sm text-gray-700 dark:text-gray-300'

export default function MigrationGuide() {
  const { title, intro, whatsNew, fromV2, fromV1, help } = migrationContent

  return (
    <div className='max-w-4xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <h1>{title}</h1>
        <p>{intro}</p>

        <h2 id='whats-new'>
          {whatsNew.title}
          <HeadingLink id='whats-new' />
        </h2>
        <ul>
          {whatsNew.items.map((item) => (
            <li key={item.href}>
              {renderText(item.text)} <Link href={item.href}>More</Link>
            </li>
          ))}
        </ul>

        {/* The id is from before the release, so old links still work */}
        <h2 id='from-2-0-0'>
          {fromV2.title}
          <HeadingLink id='from-2-0-0' />
        </h2>
        <p>{fromV2.intro}</p>
        <CodeBlock language='bash' code={fromV2.code} className='mb-4' />
        {fromV2.groups.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.changes.map((change) => (
                <li key={change}>{renderText(change)}</li>
              ))}
            </ul>
          </div>
        ))}
        <p>
          {fromV2.oldDocs.text}{' '}
          <a href={`${SITE_URL}/v2/`}>{fromV2.oldDocs.linkText}</a>
        </p>

        <h2 id='from-v1'>
          {fromV1.title}
          <HeadingLink id='from-v1' />
        </h2>
        <p>{fromV1.intro}</p>
        {fromV1.steps.map((step) => (
          <div key={step.title}>
            <h3>{step.title}</h3>
            {step.description && <p>{renderText(step.description)}</p>}
            {step.code && (
              <CodeBlock
                language={step.language}
                code={step.code}
                className='mb-4'
              />
            )}
          </div>
        ))}

        <h3>{fromV1.propsTitle}</h3>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-border border border-border rounded-lg'>
            <thead className='bg-bg-tertiary'>
              <tr>
                <th className={cellClass}>Version 1</th>
                <th className={cellClass}>Version 3</th>
              </tr>
            </thead>
            <tbody className='bg-bg-secondary divide-y divide-border'>
              {fromV1.props.map((prop) => (
                <tr key={prop.old}>
                  <td className={cellClass}>
                    <code>{prop.old}</code>
                  </td>
                  <td className={cellClass}>
                    <code>{prop.new}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{renderText(fromV1.removed)}</p>
        <p>{renderText(fromV1.unchanged)}</p>

        <h3>{fromV1.newTitle}</h3>
        <ul>
          {fromV1.newItems.map((item) => (
            <li key={item.href}>
              {renderText(item.text)} <Link href={item.href}>More</Link>
            </li>
          ))}
        </ul>

        <Note>
          <p>
            {help.text} <a href={help.href}>{help.linkText}</a>
          </p>
        </Note>
      </div>
    </div>
  )
}
