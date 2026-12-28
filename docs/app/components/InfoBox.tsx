'use client'

import React from 'react'

interface InfoBoxProps {
  children: React.ReactNode
  variant?: 'info' | 'warning' | 'tip' | 'important'
  className?: string
  /** Leave this out of the Markdown docs */
  mdSkip?: boolean
}

const variantStyles = {
  info: 'border-accent',
  warning: 'border-yellow-500',
  tip: 'border-accent',
  important: 'border-yellow-500'
}

export function InfoBox({
  children,
  variant = 'info',
  className = '',
  mdSkip = false
}: InfoBoxProps) {
  return (
    <div
      data-md-skip={mdSkip || undefined}
      className={`bg-bg-tertiary border-l-4 ${variantStyles[variant]} p-4 my-6 ${className}`}
    >
      <div className='flex'>
        <div className='ml-3'>{children}</div>
      </div>
    </div>
  )
}
