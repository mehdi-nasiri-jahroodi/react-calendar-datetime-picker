import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/getting-started')

export default function GettingStartedLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
