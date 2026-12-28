import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Quick Start Guide | React Calendar DateTime Picker',
  description:
    'Add a date picker to your React app in two steps: install the package and copy one working example.',
  keywords: [
    'react calendar quick start',
    'react date picker tutorial',
    'dtpicker',
    'dtcalendar',
    'react calendar examples',
    'date picker guide',
    'calendar types',
    'date range picker'
  ],
  openGraph: {
    title: 'Quick Start Guide | React Calendar DateTime Picker',
    description: 'Add a date picker to your React app in two steps',
    type: 'article'
  }
}

export default function GettingStartedLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
