const decimalFormatter = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 1 })

const weekdayFormatter = new Intl.DateTimeFormat('hu-HU', {
  timeZone: 'UTC',
  weekday: 'long',
})

const dateFormatter = new Intl.DateTimeFormat('hu-HU', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const clockFormatter = new Intl.DateTimeFormat('hu-HU', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// Whole degrees, with a real minus sign.
export function formatTemperature(value: number): string {
  const rounded = Math.round(value)

  return rounded < 0 ? `−${Math.abs(rounded)}°` : `${rounded}°`
}

export function formatSpeed(value: number | null): string {
  return value === null ? '—' : `${Math.round(value)} km/h`
}

export function formatPrecipitation(value: number | null): string {
  return value === null ? '—' : `${decimalFormatter.format(value)} mm`
}

// Whether the amount shows as more than 0 mm, so a trace too small to show counts as dry.
export function hasPrecipitation(value: number | null): boolean {
  return value !== null && Math.round(value * 10) > 0
}

// The times of the forecast are local to the place, so they are read as written.
export function formatClock(time: string): string {
  return time.slice(11, 16)
}

export function formatFetchedDate(timestamp: number): string {
  return dateFormatter.format(timestamp)
}

export function formatFetchedTime(timestamp: number): string {
  return clockFormatter.format(timestamp)
}

export function getDayOfMonth(date: string): number {
  return Number(date.slice(8, 10))
}

export function formatWeekday(date: string): string {
  const weekday = weekdayFormatter.format(new Date(`${date}T12:00:00Z`))

  return weekday.charAt(0).toUpperCase() + weekday.slice(1)
}

function toDayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 86_400_000
}

export function formatDayName(date: string, today: string): string {
  const offset = toDayNumber(date) - toDayNumber(today)

  if (offset === 0) {
    return 'Ma'
  }

  if (offset === 1) {
    return 'Holnap'
  }

  return formatWeekday(date)
}
