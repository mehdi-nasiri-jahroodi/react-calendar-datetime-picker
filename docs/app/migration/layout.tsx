import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/migration')

export default function MigrationLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
