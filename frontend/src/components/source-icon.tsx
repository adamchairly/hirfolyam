import { useState } from 'react'

import { cn } from '@/lib/utils'
import type { Source } from '@/types/source'

interface SourceIconProps {
  source: Pick<Source, 'name' | 'iconUrl'>
  className?: string
}

// A light disc keeps the dark, transparent logos visible and the mixed shapes uniform.
export function SourceIcon({ source, className }: SourceIconProps) {
  const [failedIconUrl, setFailedIconUrl] = useState<string | null>(null)
  const [loadedIconUrl, setLoadedIconUrl] = useState<string | null>(null)
  const icon = source.iconUrl
  const hasIcon = Boolean(icon) && icon !== failedIconUrl
  const isLoading = hasIcon && icon !== loadedIconUrl

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        isLoading ? 'animate-pulse bg-muted' : 'bg-neutral-100',
        className,
      )}
    >
      {icon && hasIcon ? (
        // The icon stays hidden until it has fully loaded, so a slow one pulses instead of drawing in pieces.
        <img
          src={icon}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={cn(
            'size-full object-cover transition-opacity duration-300 motion-reduce:transition-none',
            isLoading ? 'opacity-0' : 'opacity-100',
          )}
          onLoad={() => {
            setLoadedIconUrl(icon)
          }}
          onError={() => {
            setFailedIconUrl(icon)
          }}
        />
      ) : (
        <span aria-hidden="true" className="text-xs leading-none font-semibold text-neutral-950">
          {source.name.slice(0, 1).toLocaleUpperCase('hu-HU')}
        </span>
      )}
    </span>
  )
}
