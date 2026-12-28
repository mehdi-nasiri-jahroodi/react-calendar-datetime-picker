import type { Metadata } from 'next'
import '../../public/fonts/palanquin/palanquin.css'
import '../../public/fonts/IRANSansFa/css/fontiran.css'
import '../../styles/main.scss'
import 'react-calendar-datetime-picker-legacy/dist/style.css'
import { LegacyLightMode } from './LegacyLightMode'

export const metadata: Metadata = {
  title: 'Version 1 docs (old)',
  description:
    'Documentation of the old version 1 of React Calendar DateTime Picker. For new projects, use the current version.',
  // Not the canonical address of the homepage
  alternates: { canonical: null }
}

export default function LegacyLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <LegacyLightMode>{children}</LegacyLightMode>
}
