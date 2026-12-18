import { curveAreaColor, curveColor } from '@/lib/temperature-curve'
import { cn } from '@/lib/utils'
import { formatTemperature } from '@/lib/weather-format'

// Width of one column in the drawing. The drawing is stretched to its box, so only the ratios count.
const columnWidth = 100

// A curve through the middle of each column that levels off at every point, so it never overshoots a value,
// and runs flat to both edges of the box.
function getPath(heights: number[]): string {
  const points = heights.map((y, index) => ({ x: (index + 0.5) * columnWidth, y }))
  const [first] = points
  const last = points[points.length - 1]
  let path = `M 0 ${first.y} L ${first.x} ${first.y}`

  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1]
    const to = points[index]
    const middle = (from.x + to.x) / 2

    path += ` C ${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`
  }

  return `${path} L ${heights.length * columnWidth} ${last.y}`
}

// The line through the heights, in percent from the top, with the area under it.
// It fills its positioned parent, one column for each height.
export function TemperatureCurve({ heights }: { heights: number[] }) {
  if (heights.length === 0) {
    return null
  }

  const width = heights.length * columnWidth
  const path = getPath(heights)

  return (
    <svg
      viewBox={`0 0 ${width} 100`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible"
    >
      <path d={`${path} L ${width} 100 L 0 100 Z`} fill={curveAreaColor} />
      <path d={path} fill="none" stroke={curveColor} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

interface TemperatureMarkProps {
  // From the left of the chart, as a CSS length.
  left: string
  // From the top of the chart, in percent.
  top: number
  value: number
  // A low sits off the curve, with its value under the dot.
  isLow?: boolean
}

// A dot with its value above it, or under it for a low.
export function TemperatureMark({ left, top, value, isLow = false }: TemperatureMarkProps) {
  return (
    <>
      <span
        className={cn('absolute size-2 -translate-1/2 rounded-full ring-2 ring-background', isLow && 'bg-neutral-400')}
        style={{ left, top: `${top}%`, backgroundColor: isLow ? undefined : curveColor }}
      />

      {isLow ? (
        <span
          className="absolute -translate-x-1/2 pt-1.5 text-xs tabular-nums text-neutral-400"
          style={{ left, top: `${top}%` }}
        >
          {formatTemperature(value)}
        </span>
      ) : (
        <span
          className="absolute -translate-x-1/2 pb-1.5 text-sm font-semibold tabular-nums text-neutral-50"
          style={{ left, bottom: `${100 - top}%` }}
        >
          {formatTemperature(value)}
        </span>
      )}
    </>
  )
}
