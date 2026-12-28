import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/api-reference')

export default function APIReferenceLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
