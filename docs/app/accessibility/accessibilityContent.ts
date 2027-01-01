/**
 * Content definitions for accessibility sections.
 * Used with CategoryContentDisplay component to render section descriptions.
 */

export const accessibilityContent = {
  'Keyboard Navigation': {
    intro:
      'Full keyboard support allows users to navigate and interact with the calendar without using a mouse.',
    keyboardShortcuts: {
      datePickerInput: [
        { key: 'Tab', description: 'Focus input field' },
        { key: 'Enter', description: 'Open calendar' },
        { key: 'Escape', description: 'Close calendar' }
      ],
      calendarNavigation: [
        { key: 'Arrow Keys', description: 'Navigate between dates' },
        { key: 'Enter', description: 'Select date', alternative: 'Space' },
        { key: 'T', description: 'Jump to today' },
        { key: 'Page Up/Down', description: 'Navigate months' },
        { key: 'Ctrl + Left/Right', description: 'Navigate months' },
        { key: 'Home/End', description: 'First/last day of month' },
        { key: 'Escape', description: 'Close calendar' }
      ],
      timeWheel: [
        { key: 'Tab', description: 'Go to the next wheel' },
        { key: 'Arrow Up/Down', description: 'Next/previous value' },
        { key: 'Page Up/Down', description: '5 values up/down' },
        { key: 'Home/End', description: 'First/last value' }
      ]
    }
  },
  'ARIA Support and Screen Readers': {
    intro:
      'The calendar uses ARIA attributes, so screen readers can read the focused date, the selected dates and the disabled dates.',
    announcements: [
      'If the calendar is open or closed',
      'The focused date with day, month and year, such as "12 June 2025". Today is marked',
      'If a date is selected',
      'If a date is disabled'
    ],
    testSteps: [
      'Turn on your screen reader, such as NVDA, JAWS, VoiceOver or Narrator.',
      'Go to a calendar on this page with Tab.',
      'Move between the dates with the arrow keys. You hear each date, and if it is selected.',
      'Go to the previous and next buttons to hear their names.'
    ],
    ariaAttributesTable: [
      {
        element: 'Input field',
        attribute: 'aria-haspopup',
        description: 'Indicates the input opens a popup'
      },
      {
        element: 'Input field',
        attribute: 'aria-expanded',
        description: 'Indicates if calendar is open'
      },
      {
        element: 'Calendar modal',
        attribute: 'role="dialog"',
        description: 'Identifies the calendar as a dialog'
      },
      {
        element: 'Calendar modal',
        attribute: 'aria-modal',
        description: 'Indicates modal behavior'
      },
      {
        element: 'Calendar modal',
        attribute: 'aria-label',
        description: 'Descriptive label for the calendar'
      },
      {
        element: 'Navigation buttons',
        attribute: 'title',
        description: 'Names of the previous and next buttons'
      },
      {
        element: 'Date cells',
        attribute: 'aria-label',
        description: 'The date with day, month and year'
      },
      {
        element: 'Date cells',
        attribute: 'aria-selected',
        description: 'Indicates selected state'
      },
      {
        element: 'Date cells',
        attribute: 'aria-current',
        description: 'Marks today'
      },
      {
        element: 'Disabled dates',
        attribute: 'aria-disabled',
        description: 'Indicates disabled state'
      },
      {
        element: 'Wheels of the time picker',
        attribute: 'role="spinbutton"',
        description: 'A wheel with its current value'
      }
    ]
  },
  'Focus Management': {
    intro:
      'Proper focus management ensures keyboard users can navigate naturally through the interface.',
    details: [
      {
        title: 'Focus Trap',
        content: `When the calendar modal is open, focus is trapped within the calendar. Users can tab through interactive elements and use Escape to close.`
      },
      {
        title: 'Focus Restoration',
        content: `When the calendar closes, focus returns to the trigger element (input field).`
      }
    ]
  },
  'RTL (Right-to-Left) Support': {
    intro:
      'In Persian and other right-to-left languages, the arrow keys are reversed: the right arrow goes back in time and the left arrow goes forward. Ctrl with an arrow key does the same for months.'
  },
  'High Contrast Mode': {
    intro:
      'There are no special styles for the high contrast setting of the system. You can create your own theme with CSS variables, and apply it with `calenderModalClass`. This example is for the light theme. All text has a contrast of at least 7:1, also in the header, the selected day and the Today button.'
  },
  'Testing Accessibility': {
    intro:
      "Tools and methods for testing the calendar's accessibility features."
  }
}
