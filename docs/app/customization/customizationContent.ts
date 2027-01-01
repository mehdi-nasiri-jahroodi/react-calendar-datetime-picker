/**
 * Content definitions for customization categories.
 * Used with CategoryContentDisplay component to render category descriptions.
 */

export const customizationContent = {
  'Custom Trigger Elements': {
    intro:
      'Bind the calendar modal to any HTML element instead of just input fields. Use the `triggerElement` prop to create custom-styled triggers like buttons, divs, or any interactive element. When provided, the default input field will not be rendered.',
    typeDefinitions: ['triggerElement?: ReactNode'],
    details: [
      {
        title: 'Props:',
        content: `• triggerElement - Accepts any React node (button, div, input, etc.). When provided, replaces the default input field. The element will trigger the calendar modal when clicked.`
      }
    ]
  },
  Themes: {
    intro:
      'The calendar supports light and dark themes, as well as custom themes using CSS variables. The `dark` prop enables the dark theme for both DtPicker and DtCalendar components.',
    typeDefinitions: ['dark?: boolean'],
    details: [
      {
        title: 'Props:',
        content: `• dark - When set to \`true\`, enables the dark theme. Default is \`false\` (light theme).`
      }
    ]
  },
  'CSS Variables': {
    intro:
      'The easiest way to customize the calendar appearance is by overriding CSS variables. Apply custom variables using the `calenderModalClass` prop. This class is applied to the calendar component, allowing you to override any CSS variable.',
    typeDefinitions: ['calenderModalClass?: string'],
    details: [
      {
        title: 'Props:',
        content: `• calenderModalClass - A CSS class name that will be applied to the calendar component. Use this class to override CSS variables for colors, spacing, fonts, and more.`
      },
      {
        title: 'Shadow DOM:',
        content:
          'Load the CSS inside an open shadow root, and set the variables on its host element. Variables on `:root` do not reach the calendar there.'
      }
    ]
  },
  'Custom CSS Classes': {
    intro:
      'Add your own CSS class to one part of the calendar with `classes` in the `customization` prop. To change colors or sizes of the whole calendar, CSS variables with `calenderModalClass` are easier.',
    typeDefinitions: [
      `interface CalendarClasses {
  header?: string
  days?: string
  months?: string
  years?: string
}

customization?: {
  classes?: CalendarClasses
}`
    ],
    details: [
      {
        title: 'Properties:',
        content: `• header - Custom CSS class for the calendar header
• days - Custom CSS class for the days grid container
• months - Custom CSS class for the months selection view
• years - Custom CSS class for the years selection view`
      }
    ],
    codeExample: `import { DtCalendar } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import React, { useState } from 'react'

// Outside of the component: it never changes
const customization = {
  classes: {
    header: 'my-header',
    days: 'my-days',
    months: 'my-months',
    years: 'my-years'
  }
}

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <DtCalendar
      customization={customization}
      onChange={setDate}
    />
  )
}`,
    cssCode: `/* styles.css */
/* Two classes, to override the default styles */
.calendar-header.my-header {
  background-color: #6d28d9;
}

.calendar-grid.my-days {
  background-color: #f5f3ff;
}

.calendar-months.my-months,
.calendar-years.my-years {
  background-color: #ede9fe;
}`,
    cssClasses: {
      calendarStructure: [
        {
          class: '.react-calendar-datetime-picker',
          description: 'Root container'
        },
        { class: '.calendar-header', description: 'Header section' },
        { class: '.calendar-grid', description: 'Days grid container' },
        {
          class: '.calendar-months',
          description: 'Months selection view'
        },
        { class: '.calendar-years', description: 'Years selection view' }
      ],
      interactiveElements: [
        { class: '.calendar-day', description: 'Individual day cells' },
        { class: '.calendar-day-selected', description: 'Selected days' },
        { class: '.calendar-day-today', description: "Today's date" },
        { class: '.calendar-day-disabled', description: 'Disabled days' },
        { class: '.calendar-nav-btn', description: 'Navigation buttons' }
      ]
    }
  },
  'Custom Icons': {
    intro:
      'Customize navigation icons using the `customization` prop with the `icons` property. Replace the default chevron icons with your own React components. For DtPicker, you can also customize the calendar trigger icon.',
    typeDefinitions: [
      `interface CalendarIcons {
  next?: React.ComponentType<{ className?: string }>
  previous?: React.ComponentType<{ className?: string }>
  calendar?: React.ComponentType<{ className?: string }>
}

customization?: {
  icons?: CalendarIcons
}`
    ],
    details: [
      {
        title: 'Properties:',
        content: `• next - React component for the next month navigation button. Receives a \`className\` prop.
• previous - React component for the previous month navigation button. Receives a \`className\` prop.
• calendar - React component for the calendar trigger icon in DtPicker (only works for DtPicker, not DtCalendar). Receives a \`className\` prop.`
      }
    ]
  }
}
