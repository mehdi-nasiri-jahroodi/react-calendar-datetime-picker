import { pageMetadata } from '../config/pages'

export const metadata = pageMetadata('/common-tasks')

export default function CommonTasksLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
