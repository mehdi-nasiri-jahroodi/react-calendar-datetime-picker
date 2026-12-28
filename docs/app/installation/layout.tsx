import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/installation')

export default function InstallationLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
