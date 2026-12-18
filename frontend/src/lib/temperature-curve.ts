// The white accent of the charts, the neutral-100 of the chosen tabs, the same as the exchange rate chart.
export const curveColor = '#f5f5f5'
export const curveAreaColor = 'rgb(245 245 245 / 0.1)'

// Where a temperature sits from the top of a chart, in percent: the highest of the values at top, the lowest at bottom.
// Rounded the same way as the labels, so a label sits on its dot.
export function getTemperatureScale(values: number[], top: number, bottom: number) {
  const rounded = values.map((value) => Math.round(value))
  const highest = Math.max(...rounded)
  const lowest = Math.min(...rounded)
  const range = highest - lowest

  return (value: number) => (
    range === 0
      ? (top + bottom) / 2
      : top + ((highest - Math.round(value)) / range) * (bottom - top)
  )
}
