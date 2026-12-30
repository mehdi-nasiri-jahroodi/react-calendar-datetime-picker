'use client'

import { useEffect, useState } from 'react'

const LINK_ICON =
  'M13.19 8.69a4.5 4.5 0 0 1 1.24 7.24l-4.5 4.5a4.5 4.5 0 0 1-6.36-6.36l1.75-1.75m13.36-.65 1.75-1.75a4.5 4.5 0 0 0-6.36-6.36l-4.5 4.5a4.5 4.5 0 0 0 1.24 7.24'
const CHECK_ICON = 'M4.5 12.75l6 6 9-13.5'

/** An icon after a title that copies the link to it */
export function HeadingLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  // The browser still follows the link, so the address bar has it too
  const copy = async () => {
    const { origin, pathname } = window.location
    try {
      await navigator.clipboard.writeText(`${origin}${pathname}#${id}`)
      setCopied(true)
    } catch {
      // No access to the clipboard
    }
  }

  const label = copied ? 'Link copied' : 'Copy link to this section'

  return (
    <a
      href={`#${id}`}
      onClick={copy}
      className='heading-link'
      aria-label={label}
      title={label}
      data-copied={copied || undefined}
    >
      <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <path d={copied ? CHECK_ICON : LINK_ICON} />
      </svg>
    </a>
  )
}
