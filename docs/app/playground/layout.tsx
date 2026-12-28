import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/playground')

export default function PlaygroundLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
