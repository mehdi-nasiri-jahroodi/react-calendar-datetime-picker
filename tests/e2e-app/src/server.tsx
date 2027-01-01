import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import FocusApp from './FocusApp'

/** Render the focus app on the server, see vite.config.ts */
export const render = (search: string) =>
  renderToString(
    <StrictMode>
      <FocusApp search={search} />
    </StrictMode>
  )
