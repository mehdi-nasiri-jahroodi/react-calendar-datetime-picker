import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Accessibility | React Calendar DateTime Picker',
  description:
    'Complete accessibility guide for React Calendar DateTime Picker. Learn about keyboard navigation, ARIA support, screen readers, and focus management.',
  keywords: [
    'react calendar accessibility',
    'date picker a11y',
    'keyboard navigation',
    'aria labels',
    'screen reader',
    'accessible calendar',
    'keyboard shortcuts'
  ],
  openGraph: {
    title: 'Accessibility | React Calendar DateTime Picker',
    description:
      'Complete accessibility guide with keyboard navigation and ARIA support',
    type: 'article'
  }
}

export default function AccessibilityLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
