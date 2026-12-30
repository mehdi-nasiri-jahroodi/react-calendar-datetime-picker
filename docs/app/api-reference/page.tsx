import { Fragment } from 'react'
import {
  sharedProps,
  sharedPropGroups,
  dtPickerOnlyProps,
  dtCalendarOnlyProps,
  types
} from './apiReference'
import { HeadingLink } from '../components/HeadingLink'
import { PropsTable, TypeDefinition } from '../components'
import { renderText } from '../components/renderText'
import { apiReferenceContent } from './apiReferenceContent'

// Type links mapping
const typeLinks: Record<string, string> = {
  Day: '/types#day',
  Range: '/types#range',
  Multi: '/types#multi',
  Week: '/types#week',
  CalendarLocale: '#calendarlocale',
  CalendarUILocale: '#calendaruilocale',
  RangeDate: '#rangedate',
  CalendarSystem: '/types#calendarsystem',
  CalendarType: '/types#calendartype',
  DateInput: '/types#dateinput',
  InitValueInput: '/types#initvalueinput',
  CalendarConstraintsInput: '/types#calendarconstraintsinput',
  PresetRangesConfig: '/types#presetrangesconfig',
  CalendarCustomization: '/types#calendarcustomization',
  CalendarClasses: '/types#calendarcustomization',
  CalendarIcons: '/types#calendarcustomization',
  CalendarLabels: '/types#calendarcustomization'
}

export default function APIReference() {
  return (
    <div className='max-w-6xl mx-auto px-2 sm:px-6 py-12'>
      <div className='prose prose-lg max-w-none'>
        <h1>API Reference</h1>

        <p>
          Complete API documentation for React Calendar DateTime Picker
          components, types, and utilities.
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

        <div className='space-y-6 mt-6'>
          {types.map((type) => (
            <div key={type.name} id={type.name.toLowerCase()}>
              <h3>
                {type.name}
                <HeadingLink id={type.name.toLowerCase()} />
              </h3>
              <TypeDefinition definition={type.definition} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
