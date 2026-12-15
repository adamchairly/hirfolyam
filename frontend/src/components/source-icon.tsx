import { useState } from 'react'

import { cn } from '@/lib/utils'
import type { Source } from '@/types/source'

interface SourceIconProps {
  source: Source
  className?: string
}

export function SourceIcon({ source, className }: SourceIconProps) {
  const [failedIconUrl, setFailedIconUrl] = useState<string | null>(null)
  const icon = source.iconUrl

  return (
    <span className={cn('flex shrink-0 items-center justify-center overflow-hidden', className)}>
      {icon && icon !== failedIconUrl ? (
        <img
          src={icon}
          alt=""
          width={32}
          height={32}
          referrerPolicy="no-referrer"
          className="size-full rounded-sm object-contain"
          onError={() => {
            setFailedIconUrl(icon)
          }}
        />
      ) : (
        <span aria-hidden="true" className="text-[10px] font-bold text-neutral-300">
          {source.name.slice(0, 2).toLocaleUpperCase('hu-HU')}
        </span>
      )}
    </span>
  )
}
