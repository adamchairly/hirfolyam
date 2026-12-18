import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import uPlot from 'uplot'
import 'uplot/dist/uPlot.min.css'

import { getRateFormatter, rateDateFormatter, toRateDate } from '@/lib/exchange-rate-format'

export interface ExchangeRatePoint {
  date: string
  rate: number
}

interface ExchangeRateChartProps {
  label: string
  points: ExchangeRatePoint[]
  fractionDigits?: number
  // Gets the index of the point under the cursor, and null when the cursor leaves the chart.
  onHover?: (index: number | null) => void
}

// The point under the cursor, with the middle of its date label from the left edge of the chart, in CSS pixels.
interface HoveredPoint {
  index: number
  left: number
}

// The chart draws on a canvas, so the colors are given as values. The accent of the charts is white,
// the neutral-100 of the chosen tabs, the same as the temperature curves.
// The grid has the neutral-700 of the borders. The surface is only used by the point under the cursor, which is an element
// and not drawn on the canvas, so it can follow the background the chart sits on.
const lineColor = '#f5f5f5'
const areaColor = 'rgb(245 245 245 / 0.1)'
const surfaceColor = 'var(--background)'
const gridColor = '#404040'
const axisTextColor = '#a3a3a3'
const fontFamily = 'Inter, ui-sans-serif, system-ui, sans-serif'
// As large as text-xs, like the small texts around the chart.
const axisFontSize = 12
const axisFont = `${axisFontSize}px ${fontFamily}`
// Room under the plot for the date labels. The h-6 of the hovered date covers the same band.
const dateAxisHeight = 24
// The least space between two date labels, in CSS pixels
const dateLabelGap = 8
const dayInMilliseconds = 24 * 60 * 60 * 1000

const dayFormatter = new Intl.DateTimeFormat('hu-HU', { month: 'short', day: 'numeric' })
const monthFormatter = new Intl.DateTimeFormat('hu-HU', { month: 'short' })

interface DateTick {
  index: number
  label: string
}

// The ticks a range can label, and how many of them may be skipped between two labels.
interface DateAxisPlan {
  ticks: DateTick[]
  steps: number[]
}

// Every day up to a month and a half, then the first day of each month, past a bit more than a year the first day of each year.
function getDateAxisPlan(points: ExchangeRatePoint[]): DateAxisPlan {
  const dates = points.map((point) => toRateDate(point.date))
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
  const formatter = getRateFormatter(decimals.length)

  return splits.map((split) => formatter.format(split))
}

function createOptions(
  width: number,
  height: number,
  readDateAxisPlan: () => DateAxisPlan,
  onHover: (point: HoveredPoint | null) => void,
): uPlot.Options {
  return {
    width,
    height,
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
        size: 50,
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
          const index = chart.cursor.idx

          onHover(index === null || index === undefined
            ? null
            : { index, left: chart.bbox.left / uPlot.pxRatio + chart.valToPos(chart.data[0][index], 'x') })
        },
      ],
    },
  }
}

// Only the chart: the rates themselves are shown by the page. The date of the point under the cursor
// takes the place of the date labels.
export function ExchangeRateChart({ label, points, fractionDigits = 2, onHover }: ExchangeRateChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const dateRef = useRef<HTMLTimeElement>(null)
  const chartRef = useRef<uPlot | null>(null)
  const dateAxisPlanRef = useRef<DateAxisPlan>({ ticks: [], steps: [1] })
  const onHoverRef = useRef(onHover)
  const [hovered, setHovered] = useState<HoveredPoint | null>(null)
  const data = useMemo<uPlot.AlignedData>(() => [
    points.map((_point, index) => index),
    points.map((point) => point.rate),
  ], [points])
  const dateAxisPlan = useMemo(() => getDateAxisPlan(points), [points])

  useEffect(() => {
    onHoverRef.current = onHover
  }, [onHover])

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    // The cursor reports every mouse move, but the page only needs to know when it reaches another point.
    let hoveredIndex: number | null = null
    const chart = new uPlot(
      createOptions(container.clientWidth, container.clientHeight, () => dateAxisPlanRef.current, (point) => {
        const index = point?.index ?? null

        if (index === hoveredIndex) {
          return
        }

        hoveredIndex = index
        setHovered(point)
        onHoverRef.current?.(index)
      }),
      [[], []],
      container,
    )
    // The height comes from the container's classes, so it can change with the screen width.
    const observer = new ResizeObserver(() => {
      chart.setSize({ width: container.clientWidth, height: container.clientHeight })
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

  // Centred under the point, but kept inside the chart at the edges.
  useLayoutEffect(() => {
    const date = dateRef.current
    const container = containerRef.current

    if (!hovered || !date || !container) {
      return
    }

    const width = date.offsetWidth

    date.style.left = `${Math.min(Math.max(hovered.left - width / 2, 0), container.clientWidth - width)}px`
  }, [hovered])

  const rateFormatter = getRateFormatter(fractionDigits)
  const first = points[0]
  const latest = points[points.length - 1]
  const hoveredPoint = hovered && hovered.index < points.length ? points[hovered.index] : null
  const rates = points.map((point) => point.rate)
  const summary = `${label}: ${rateDateFormatter.format(toRateDate(first.date))} ${rateFormatter.format(first.rate)} Ft, `
    + `${rateDateFormatter.format(toRateDate(latest.date))} ${rateFormatter.format(latest.rate)} Ft. `
    + `Legalacsonyabb ${rateFormatter.format(Math.min(...rates))} Ft, legmagasabb ${rateFormatter.format(Math.max(...rates))} Ft.`

  return (
    <figure role="img" aria-label={summary} className="relative">
      <div
        ref={containerRef}
        aria-hidden="true"
        className="h-60 overflow-hidden sm:h-80 [&_.u-cursor-x]:border-solid [&_.u-cursor-x]:border-neutral-500"
      />

      {hoveredPoint && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-background">
          <time
            ref={dateRef}
            dateTime={hoveredPoint.date}
            className="absolute top-1 rounded-sm bg-neutral-100 px-1.5 py-[3px] text-xs leading-none font-semibold whitespace-nowrap text-neutral-950"
          >
            {rateDateFormatter.format(toRateDate(hoveredPoint.date))}
          </time>
        </div>
      )}
    </figure>
  )
}
