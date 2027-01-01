import { StrictMode, version, type ReactNode } from 'react'
import * as ReactDOM from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import FocusApp from './FocusApp'
import './index.css'

declare const __LEGACY_ROOT__: boolean

// Only React 18 has these
type LegacyRender = (element: ReactNode, container: Element) => void
const legacy = ReactDOM as unknown as {
  render: LegacyRender
  hydrate: LegacyRender
}

const { pathname, search } = window.location
const params = new URLSearchParams(search)
const isServerRendered = pathname === '/ssr'

const app =
  isServerRendered || params.has('focus') ? (
    <FocusApp search={search} />
  ) : (
    <App />
  )
// Effects run at other moments in StrictMode, so the focus tests use both
const page = params.has('noStrictMode') ? app : <StrictMode>{app}</StrictMode>

const container = document.getElementById('root')!
if (__LEGACY_ROOT__) {
  legacy[isServerRendered ? 'hydrate' : 'render'](page, container)
} else if (isServerRendered) {
  hydrateRoot(container, page)
} else {
  createRoot(container).render(page)
}

document.documentElement.dataset.react = `${version.split('.')[0]}${
  __LEGACY_ROOT__ ? '-legacy' : ''
}`
