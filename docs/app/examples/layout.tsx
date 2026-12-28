import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/examples')

export default function ExamplesLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
