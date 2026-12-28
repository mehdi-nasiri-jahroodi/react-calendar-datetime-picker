/**
 * Content definitions for API Reference sections.
 * Used to render section descriptions and introductions.
 */

export const apiReferenceContent = {
  Components: {
    intro: '`DtCalendar` and `DtPicker` share most props.',
    details: [
      {
        title: 'Shared Props',
        content: `These props are available in both \`DtCalendar\` and \`DtPicker\`:`
      },
      {
        title: 'DtPicker Only',
        content: `These props are only available in \`DtPicker\`:`
      },
      {
        title: 'DtCalendar Only',
        content: `These props are only available in \`DtCalendar\`:`
      }
    ]
  }
}
