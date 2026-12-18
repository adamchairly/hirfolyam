const rateFormatters = new Map<number, Intl.NumberFormat>()

// A currency worth only a few forints needs more decimals to show its moves.
export function getRateFormatter(fractionDigits: number): Intl.NumberFormat {
  let formatter = rateFormatters.get(fractionDigits)

  if (!formatter) {
    formatter = new Intl.NumberFormat('hu-HU', {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
    rateFormatters.set(fractionDigits, formatter)
  }

  return formatter
}

export const rateDateFormatter = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

// A rate belongs to a day, so its date is read as a local date, not as midnight UTC.
export function toRateDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)

  return new Date(year, month - 1, day)
}
