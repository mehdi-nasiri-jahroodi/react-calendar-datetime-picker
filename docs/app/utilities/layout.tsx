import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/utilities')

export default function UtilitiesLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
