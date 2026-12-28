import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/customization')

export default function CustomizationLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
