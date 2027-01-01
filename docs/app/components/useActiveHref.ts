'use client'

import { useEffect, useState } from 'react'

/** A section is active when its top is above this line, just below the header */
const LINE = 160

/** The link of the section that is on the screen, or of the page */
function findActiveHref(path: string, hrefs: string[]) {
  const page = hrefs.includes(path) ? path : null
  const sections = hrefs
    .filter((href) => href.startsWith(`${path}#`))
    .flatMap((href) => {
      const element = document.getElementById(href.split('#')[1])
      return element ? [{ href, box: element.getBoundingClientRect() }] : []
    })
    .sort((a, b) => a.box.top - b.box.top)

  // The last sections can be too short to reach the line
  const { scrollHeight } = document.documentElement
  if (
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= scrollHeight - 2
  ) {
    const clicked = sections.find(
      ({ href, box }) =>
        href === path + window.location.hash &&
        box.top >= 0 &&
        box.top < window.innerHeight
    )
    const last = clicked ?? sections[sections.length - 1]
    if (last) return last.href
  }

  const passed = sections.filter(({ box }) => box.top <= LINE)
  return passed[passed.length - 1]?.href ?? page ?? sections[0]?.href ?? null
}

/** The link in the sidebar for what the reader sees. Follows scrolling. */
export function useActiveHref(pathname: string | null, hrefs: string[]) {
  const path = (pathname ?? '').replace(/\/$/, '')
  // The sections are only known in the browser
  const [active, setActive] = useState({ path, href: path })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const update = () => {
      const href = findActiveHref(path, hrefs) ?? path
      setActive((current) =>
        current.path === path && current.href === href
          ? current
          : { path, href }
      )
    }
    // Wait for a pause, or groups open and close on the way to a far section
    const updateSoon = () => {
      clearTimeout(timer)
      timer = setTimeout(update, 80)
    }

    updateSoon()
    window.addEventListener('scroll', updateSoon, { passive: true })
    window.addEventListener('resize', updateSoon)
    window.addEventListener('hashchange', updateSoon)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', updateSoon)
      window.removeEventListener('resize', updateSoon)
      window.removeEventListener('hashchange', updateSoon)
    }
  }, [path, hrefs])

  return active.path === path ? active.href : path
}
