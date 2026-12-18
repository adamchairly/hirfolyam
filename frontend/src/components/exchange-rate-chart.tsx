import { ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import uPlot from 'uplot'
import 'uplot/dist/uPlot.min.css'

import { cn } from '@/lib/utils'

export interface ExchangeRatePoint {
  date: string
  rate: number
}

interface ExchangeRateChartProps {
  label: string
  points: ExchangeRatePoint[]
  // A currency worth only a few forints needs more decimals to show its moves.
  fractionDigits?: number
}

// The chart draws on a canvas, so the colors are given as values. They follow the card's neutral-900 surface.
const lineColor = '#338ced'
const areaColor = 'rgb(51 140 237 / 0.1)'
const surfaceColor = '#171717'
const gridColor = '#262626'
const axisTextColor = '#a3a3a3'
const fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif'
const axisFontSize = 11
const axisFont = `${axisFontSize}px ${fontFamily}`
const chartHeight = 240
// Room under the plot for the date labels
const dateAxisHeight = 24
// The least space between two date labels, in CSS pixels
const dateLabelGap = 8
const dayInMilliseconds = 24 * 60 * 60 * 1000

const percentageFormatter = new Intl.NumberFormat('hu-HU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

const dayFormatter = new Intl.DateTimeFormat('hu-HU', { month: 'short', day: 'numeric' })
const monthFormatter = new Intl.DateTimeFormat('hu-HU', { month: 'short' })

const numberFormatters = new Map<number, Intl.NumberFormat>()

function getNumberFormatter(fractionDigits: number): Intl.NumberFormat {
  let formatter = numberFormatters.get(fractionDigits)

  if (!formatter) {
    formatter = new Intl.NumberFormat('hu-HU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
    numberFormatters.set(fractionDigits, formatter)
  }

  return formatter
}

interface DateTick {
  index: number
  label: string
}

// The ticks a range can label, and how many of them may be skipped between two labels.
interface DateAxisPlan {
  ticks: DateTick[]
  steps: number[]
}

function toDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)

  return new Date(year, month - 1, day)
}

// Every day up to a month and a half, then the first day of each month, past a bit more than a year the first day of each year.
function getDateAxisPlan(points: ExchangeRatePoint[]): DateAxisPlan {
  const dates = points.map((point) => toDate(point.date))
  const spanDays = dates.length > 0 ? (dates[dates.length - 1].getTime() - dates[0].getTime()) / dayInMilliseconds : 0

  if (spanDays <= 45) {
    return {
      ticks: dates.map((date, index) => ({ index, label: dayFormatter.format(date) })),
      steps: [1, 2, 3, 4, 5, 6, 8, 10],
    }
  }

  const byYear = spanDays > 400
  const ticks = dates.flatMap((date, index) => {
    const previous = dates[index - 1]

    if (!previous) {
      return []
    }

    if (byYear) {
      return date.getFullYear() === previous.getFullYear() ? [] : [{ index, label: String(date.getFullYear()) }]
    }

    if (date.getMonth() === previous.getMonth()) {
      return []
    }

    // January shows the year instead, so the months keep their year.
    return [{ index, label: date.getMonth() === 0 ? String(date.getFullYear()) : monthFormatter.format(date) }]
  })

  return { ticks, steps: byYear ? [1, 2, 5] : [1, 2, 3, 6] }
}

// Counts back from the newest tick, so the newest one always has a label. Labels at the edges are moved inside the canvas.
function placeDateLabels(chart: uPlot, plan: DateAxisPlan, step: number) {
  const { ctx } = chart
  const gap = dateLabelGap * uPlot.pxRatio
  const labels = plan.ticks
    .filter((_tick, position) => (plan.ticks.length - 1 - position) % step === 0)
    .map((tick) => {
      const width = ctx.measureText(tick.label).width
      const center = chart.valToPos(tick.index, 'x', true)
      const left = Math.min(Math.max(center - width / 2, 0), ctx.canvas.width - width)

      return { text: tick.label, left, right: left + width }
    })

  return labels.every((label, position) => position === 0 || label.left - labels[position - 1].right >= gap)
    ? labels
    : null
}

function drawDateAxis(chart: uPlot, plan: DateAxisPlan) {
  const { ctx } = chart

  ctx.save()
  ctx.font = `${axisFontSize * uPlot.pxRatio}px ${fontFamily}`
  ctx.fillStyle = axisTextColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'

  const labels = plan.steps.reduce<ReturnType<typeof placeDateLabels>>(
    (found, step) => found ?? placeDateLabels(chart, plan, step),
    null,
  ) ?? placeDateLabels(chart, { ticks: plan.ticks.slice(-1), steps: [1] }, 1) ?? []
  const top = chart.bbox.top + chart.bbox.height + 8 * uPlot.pxRatio

  for (const label of labels) {
    ctx.fillText(label.text, label.left, top)
  }

  ctx.restore()
}

// As many decimals as the step between two ticks has, so steps such as 2,5 or 0,0005 keep their own labels.
function formatRateTicks(_chart: uPlot, splits: number[], _axisIndex: number, _space: number, increment: number) {
  const [, decimals = ''] = String(Number(increment.toFixed(6))).split('.')
  const formatter = getNumberFormatter(decimals.length)

  return splits.map((split) => formatter.format(split))
}

function createOptions(
  width: number,
  readDateAxisPlan: () => DateAxisPlan,
  onHover: (index: number | null) => void,
): uPlot.Options {
  return {
    width,
    height: chartHeight,
    padding: [8, 8, dateAxisHeight, 0],
    legend: { show: false },
    select: { show: false, left: 0, top: 0, width: 0, height: 0 },
    cursor: {
      y: false,
      drag: { x: false, y: false, setScale: false },
      points: {
        size: 10,
        width: 2,
        fill: lineColor,
        stroke: surfaceColor,
      },
    },
    scales: {
      // The working days follow each other at the same distance, without gaps for the weekends.
      x: {
        time: false,
        range: (_chart, minimum, maximum) => (minimum === maximum ? [minimum - 0.5, maximum + 0.5] : [minimum, maximum]),
      },
      y: {
        range: (_chart, minimum, maximum) => {
          const padding = (maximum - minimum) * 0.1 || maximum * 0.005

          return [minimum - padding, maximum + padding]
        },
      },
    },
    axes: [
      // Drawn by the draw hook, which can keep the labels inside the canvas.
      { show: false },
      {
        stroke: axisTextColor,
        font: axisFont,
        space: 36,
        values: formatRateTicks,
        grid: { stroke: gridColor, width: 1 },
        ticks: { show: false },
        gap: 6,
        size: 44,
      },
    ],
    series: [
      {},
      {
        stroke: lineColor,
        width: 2,
        fill: areaColor,
        points: { show: false },
      },
    ],
    hooks: {
      draw: [
        (chart) => {
          drawDateAxis(chart, readDateAxisPlan())
        },
      ],
      setCursor: [
        (chart) => {
          onHover(chart.cursor.idx ?? null)
        },
      ],
    },
  }
}

function getMovement(change: number) {
  if (change > 0) {
    return { className: 'text-red-400', icon: ChevronUp, sign: '+' }
  }

  if (change < 0) {
    return { className: 'text-emerald-400', icon: ChevronDown, sign: '−' }
  }

  return { className: 'text-neutral-400', icon: null, sign: '' }
}

export function ExchangeRateChart({ label, points, fractionDigits = 2 }: ExchangeRateChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<uPlot | null>(null)
  const dateAxisPlanRef = useRef<DateAxisPlan>({ ticks: [], steps: [1] })
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const data = useMemo<uPlot.AlignedData>(() => [
    points.map((_point, index) => index),
    points.map((point) => point.rate),
  ], [points])
  const dateAxisPlan = useMemo(() => getDateAxisPlan(points), [points])

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const chart = new uPlot(
      createOptions(container.clientWidth, () => dateAxisPlanRef.current, setHoveredIndex),
      [[], []],
      container,
    )
    const observer = new ResizeObserver(() => {
      chart.setSize({ width: container.clientWidth, height: chartHeight })
    })

    chartRef.current = chart
    observer.observe(container)

    return () => {
      observer.disconnect()
      chart.destroy()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    dateAxisPlanRef.current = dateAxisPlan
    chartRef.current?.setData(data)
  }, [data, dateAxisPlan])

  const rateFormatter = getNumberFormatter(fractionDigits)
  const first = points[0]
  const latest = points[points.length - 1]
  const shown = hoveredIndex !== null && hoveredIndex < points.length ? points[hoveredIndex] : latest
  const change = shown.rate - first.rate
  const movement = getMovement(change)
  const rates = points.map((point) => point.rate)
  const summary = `${label}: ${dateFormatter.format(toDate(first.date))} ${rateFormatter.format(first.rate)} Ft, `
    + `${dateFormatter.format(toDate(latest.date))} ${rateFormatter.format(latest.rate)} Ft. `
    + `Legalacsonyabb ${rateFormatter.format(Math.min(...rates))} Ft, legmagasabb ${rateFormatter.format(Math.max(...rates))} Ft.`

  return (
    <figure role="img" aria-label={summary}>
      <div aria-hidden="true">
        <div className="flex items-baseline justify-between gap-4 text-xs text-neutral-400">
          <span className="font-semibold tracking-wide text-neutral-300">{label}</span>
          <time dateTime={shown.date}>{dateFormatter.format(toDate(shown.date))}</time>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-2xl font-semibold tracking-tight text-neutral-50">
            {rateFormatter.format(shown.rate)} Ft
          </span>
          <span className={cn('flex items-center gap-0.5 text-xs font-medium tabular-nums', movement.className)}>
            {movement.icon && <movement.icon strokeWidth={2.5} className="size-3.5" />}
            {movement.sign}{rateFormatter.format(Math.abs(change))} Ft
            ({movement.sign}{percentageFormatter.format(Math.abs(change) / first.rate)})
          </span>
        </div>

        <div
          ref={containerRef}
          className="mt-4 h-[240px] overflow-hidden [&_.u-cursor-x]:border-solid [&_.u-cursor-x]:border-neutral-500"
        />
      </div>
    </figure>
  )
}
