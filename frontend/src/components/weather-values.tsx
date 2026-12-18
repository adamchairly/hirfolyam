import { Droplet, Wind } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatPrecipitation, formatSpeed, hasPrecipitation } from '@/lib/weather-format'

interface WeatherValueProps {
  value: number | null
  // Read out before the value, where nothing else says what it is.
  label?: string
  className?: string
}

const valueClassName = 'flex items-center gap-1 text-xs whitespace-nowrap tabular-nums'

export function WindSpeed({ value, label, className }: WeatherValueProps) {
  return (
    <span className={cn(valueClassName, 'text-neutral-400', className)}>
      <Wind aria-hidden="true" strokeWidth={2} className="size-3" />
      {label && <span className="sr-only">{label}: </span>}
      {formatSpeed(value)}
    </span>
  )
}

// Dimmed when nothing falls, so the rain stands out.
export function Precipitation({ value, label, className }: WeatherValueProps) {
  return (
    <span
      className={cn(
        valueClassName,
        hasPrecipitation(value) ? 'font-semibold text-sky-300' : 'text-neutral-500',
        className,
      )}
    >
      <Droplet aria-hidden="true" strokeWidth={2} className="size-3" />
      {label && <span className="sr-only">{label}: </span>}
      {formatPrecipitation(value)}
    </span>
  )
}
