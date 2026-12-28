import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/types')

export default function TypesLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
