import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/internationalization')

export default function InternationalizationLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
