/**
 * Content definitions for installation page.
 * Pure content data extracted from page markup.
 */

import { INSTALL_PACKAGE } from '../config/packageName'

export const installationContent = {
  title: 'Installation',
  intro: 'You need React 18 or newer. TypeScript types are included.',

  packageManagers: {
    title: 'Package Managers',
    description: 'Install the package using npm, yarn, or pnpm:',
    commands: {
      npm: `npm install ${INSTALL_PACKAGE}`,
      yarn: `yarn add ${INSTALL_PACKAGE}`,
      pnpm: `pnpm add ${INSTALL_PACKAGE}`
    }
  },

  importStyles: {
    title: 'Import Styles',
    description:
      'Import the CSS file once, in your main file or in the component. Without it, the calendar has no styles:',
    code: "import 'react-calendar-datetime-picker/style.css'"
  },

  aiTools: {
    title: 'AI Coding Tools',
    description:
      'These docs are also available as Markdown, for tools such as Claude Code, Cursor or Copilot. Give your tool this address:',
    note: 'The same files are in the package, for the version you installed: `node_modules/react-calendar-datetime-picker/dist/docs/llms.txt`.'
  },

  nextSteps: [
    {
      href: '/getting-started',
      text: 'Quick Start',
      description: '- add your first date picker'
    },
    {
      href: '/common-tasks',
      text: 'Common Tasks',
      description: '- forms, reset, Next.js and APIs'
    }
  ]
}
