import { CURRENT_VERSION } from './version'

/**
 * The package in the install commands. The docs of a beta are online before the
 * version is released, and without @beta npm would install the version before it.
 */
export const INSTALL_PACKAGE = CURRENT_VERSION.includes('-')
  ? 'react-calendar-datetime-picker@beta'
  : 'react-calendar-datetime-picker'
