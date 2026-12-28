'use client'

import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

const toKebabCase = (str: string) =>
  str
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

function Scroll() {
  const searchParams = useSearchParams()
  const category = searchParams.get('category')
  const example = searchParams.get('example')

  useEffect(() => {
    if (!category || !example) return
    const id = `${toKebabCase(category)}-${toKebabCase(example)}`
    let highlighted: HTMLElement | null = null
    const removeHighlight = () =>
      highlighted?.classList.remove('ring-2', 'ring-accent', 'ring-opacity-50')

    // Wait until the live demos have their size
    const scrollTimer = setTimeout(() => {
      highlighted = document.getElementById(id)
      highlighted?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      highlighted?.classList.add('ring-2', 'ring-accent', 'ring-opacity-50')
    }, 100)
    const highlightTimer = setTimeout(removeHighlight, 2100)

    return () => {
      clearTimeout(scrollTimer)
      clearTimeout(highlightTimer)
      removeHighlight()
    }
  }, [category, example])

  return null
}

/**
 * Scrolls to the example in ?category=...&example=...
 * Only this part waits for the browser, so the page itself is in the HTML.
 */
export function ScrollToExample() {
  return (
    <Suspense fallback={null}>
      <Scroll />
    </Suspense>
  )
}
