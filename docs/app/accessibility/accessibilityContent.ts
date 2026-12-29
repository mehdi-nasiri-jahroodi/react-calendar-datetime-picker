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
    details: [
      {
        title: 'ARIA Attributes',
        content: `The calendar uses these ARIA attributes:
• aria-haspopup and aria-expanded on input field
• role="dialog" and aria-modal on calendar modal
• aria-label on the calendar modal and on each date
• title on the previous and next buttons
• aria-selected on date cells
• aria-disabled on disabled dates
• role="spinbutton" with the current value on the wheels of the time picker`
      },
      {
        title: 'Screen Reader Announcements',
        content: `Screen readers can read:
• If the calendar is open or closed
• The focused date with day, month and year, such as "12 June 2025". Today is marked
• If a date is selected
• If a date is disabled
The calendar has no ARIA live region. Changing the month is not announced by itself.`
      }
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
        attribute: 'aria-selected',
        description: 'Indicates selected state'
      },
      {
        element: 'Disabled dates',
        attribute: 'aria-disabled',
        description: 'Indicates disabled state'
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
      'Full RTL support for Persian and other right-to-left languages, including proper keyboard navigation.',
    details: [
      {
        title: 'Persian Calendar (RTL)',
        content: `In RTL mode, arrow keys are reversed - right arrow moves backward in time, left arrow moves forward. Ctrl with an arrow key does the same for months. This matches user expectations in right-to-left languages.`
      }
    ]
  },
  'High Contrast Mode': {
    intro:
      'There are no special styles for the high contrast setting of the system. You can create your own high contrast theme with CSS variables.',
    details: [
      {
        title: 'CSS Variables for Customization',
        content: `Override the colors with CSS variables and apply them with \`calenderModalClass\`.`
      }
    ]
  },
  'Testing Accessibility': {
    intro:
      "Tools and methods for testing the calendar's accessibility features."
  }
}
