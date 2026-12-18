import { ExchangeRatesWidget } from '@/components/exchange-rates-widget'
import { WeatherWidget } from '@/components/weather-widget'
import { useCurrentTime } from '@/hooks/use-current-time'
import { useNameday } from '@/hooks/use-nameday'

const dateFormatter = new Intl.DateTimeFormat('hu-HU', {
  timeZone: 'Europe/Budapest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'long',
})
const isoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Budapest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

// It sits outside the header, so the pinned header comes back without it.
export function SiteTopBar() {
  const today = useCurrentTime()
  const nameday = useNameday(isoDateFormatter.format(today))

  return (
    <div className="overflow-hidden bg-neutral-950 text-neutral-50">
      {/* Mobile: date above the rates on the left, weather centred across both rows on the right.
          The weather gets its room first: the rates go on two lines and a long name day is cut before it. */}
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center justify-between gap-x-3 gap-y-1 px-4 py-1.5 text-xs leading-4 sm:flex sm:min-h-9 sm:gap-x-4 sm:px-6">
        <p className="min-w-0 truncate text-neutral-400">
          <time dateTime={today.toISOString()}>
            {dateFormatter.format(today).replaceAll('. ', '.').replace(',', '')}
          </time>
          {nameday && <span className="text-neutral-300"> {nameday}</span>}
        </p>

        <div className="contents sm:flex sm:shrink-0 sm:items-center sm:gap-5">
          <div className="max-sm:row-start-2 max-sm:justify-self-start">
            <ExchangeRatesWidget />
          </div>

          <div className="max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1 max-sm:justify-self-end">
            <WeatherWidget />
          </div>
        </div>
      </div>
    </div>
  )
}
