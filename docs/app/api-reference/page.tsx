import { Fragment } from 'react'
import Link from 'next/link'
import {
  sharedProps,
  sharedPropGroups,
  dtPickerOnlyProps,
  dtCalendarOnlyProps
} from './apiReference'
import { HeadingLink } from '../components/HeadingLink'
import { PropsTable } from '../components'
import { renderText } from '../components/renderText'
import { documentedTypes, typeLinks } from '../types/documentedTypes'
import { apiReferenceContent } from './apiReferenceContent'

export default function APIReference() {
  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <h1>API Reference</h1>

        <p>
          All props of <code>DtPicker</code> and <code>DtCalendar</code>. The
          functions are on the page <Link href='/utilities'>Utilities</Link>.
        </p>

        <h2 id='components'>
          Components
          <HeadingLink id='components' />
        </h2>
        <p>{renderText(apiReferenceContent.Components.intro)}</p>

        <h3 id='shared-props'>
          Shared Props
          <HeadingLink id='shared-props' />
        </h3>
        <p>{renderText(apiReferenceContent.Components.details[0].content)}</p>
        {sharedPropGroups.map((group) => (
          <Fragment key={group.title}>
            <h4>{group.title}</h4>
            <PropsTable
              props={sharedProps.filter((prop) =>
                group.props.includes(prop.name)
              )}
              typeLinks={typeLinks}
            />
          </Fragment>
        ))}

        <h3 id='dtpicker'>
          DtPicker Only
          <HeadingLink id='dtpicker' />
        </h3>
        <p>{renderText(apiReferenceContent.Components.details[1].content)}</p>
        <PropsTable props={dtPickerOnlyProps} typeLinks={typeLinks} />

        {dtCalendarOnlyProps.length > 0 && (
          <>
            <h3 id='dtcalendar'>
              DtCalendar Only
              <HeadingLink id='dtcalendar' />
            </h3>
            <p>
              {renderText(apiReferenceContent.Components.details[2].content)}
            </p>
            <PropsTable props={dtCalendarOnlyProps} typeLinks={typeLinks} />
          </>
        )}

        <h2 id='types'>
          Types
          <HeadingLink id='types' />
        </h2>

        <p>
          The page <Link href='/types'>Data Types</Link> explains every type,
          with examples.
        </p>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>What it is</th>
            </tr>
          </thead>
          <tbody>
            {/* The ids keep old links to the types on this page working */}
            {documentedTypes.map((type) => (
              <tr key={type.name} id={type.name.toLowerCase()}>
                <td>
                  <Link href={type.href}>
                    <code>{type.name}</code>
                  </Link>
                </td>
                <td>{type.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
