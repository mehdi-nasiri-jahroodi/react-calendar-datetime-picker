# react-calendar-datetime-picker

![Calendar Preview](./docs/public/image/react-datetime-picker.png)

A date and time picker for React, with Gregorian and Jalali (Persian) calendars.

📚 **[Documentation and live examples](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/)**

## Features

- **Two calendars:** Gregorian and Jalali
- **Four ways to select:** a single date, a range, multiple dates or a week, with or without a time
- **Six languages:** English, Persian (right to left), German, Spanish, French and Korean, and you can change every text
- **Two components:** `DtPicker` with an input or your own button, and `DtCalendar` for only the calendar
- **Limits:** first and last date, disabled dates, or your own function
- **Styling:** dark theme, CSS variables, and your own classes and icons
- **Keyboard and ARIA:** use the calendar without a mouse
- **TypeScript:** types and date functions are included

## Installation

You need React 18 or newer.

```bash
npm install react-calendar-datetime-picker
```

## Quick Start

```tsx
import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return <DtPicker initValue={date} onChange={setDate} />
}
```

`calendarSystem` sets which calendar is used, and `locale` sets the language. You can combine them freely:

```tsx
<DtPicker calendarSystem='jalali' locale='en' onChange={setDate} />
```

## Learn more

- [Quick Start](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/getting-started/)
- [Common Tasks](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/common-tasks/): forms, reset, Next.js and APIs
- [Examples](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/examples/)
- [API Reference](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/api-reference/)
- [What's new in version 2](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/migration/#whats-new)
- [Migration Guide](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/migration/): from version 1

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm run dev:examples

# Build library
pnpm run build

# Run tests
pnpm test

# Type checking
pnpm run typecheck

# Linting
pnpm run lint
```

### Developer documentation

- **[Architecture](./docs-dev/ARCHITECTURE.md)** - Project architecture and structure
- **[Development Guide](./docs-dev/DEVELOPMENT.md)** - Development workflow and guidelines
- **[Deployment Guide](./docs-dev/DEPLOYMENT.md)** - Deployment guide for npm and GitHub Pages
- **[Monorepo Setup](./docs-dev/MONOREPO.md)** - Monorepo structure and configuration
- **[Version Management](./docs-dev/VERSIONING.md)** - Version management and publishing

See [docs-dev/README.md](./docs-dev/README.md) for complete documentation index.

## License

MIT © [mehdi-nasiri-jahroodi](https://github.com/mehdi-nasiri-jahroodi)
