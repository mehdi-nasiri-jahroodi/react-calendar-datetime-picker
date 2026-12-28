import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/accessibility')

export default function AccessibilityLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
