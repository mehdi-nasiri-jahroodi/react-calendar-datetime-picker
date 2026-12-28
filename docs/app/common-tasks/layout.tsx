import { Metadata } from 'next'

const description =
  'How to reset the date, use the picker in a form or with Next.js, send dates to an API, and convert Jalali dates to Gregorian.'

export const metadata: Metadata = {
  title: 'Common Tasks | React Calendar DateTime Picker',
  description,
  openGraph: {
    title: 'Common Tasks | React Calendar DateTime Picker',
    description,
    type: 'article'
  }
}

export default function CommonTasksLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
