import { useId } from 'react'

import { ErrorMessage } from '@/components/messages'
import { ShortTermForecast, ShortTermForecastSkeleton } from '@/components/short-term-forecast'
import { Skeleton } from '@/components/ui/skeleton'
import { WeatherIcon } from '@/components/weather-icon'
import { WeatherPlaceHeader } from '@/components/weather-place-header'
import type { Forecast } from '@/lib/forecast'
import { panelClassName } from '@/lib/panel'
import { getWeatherCondition } from '@/lib/weather-condition'
import {
  formatClock,
  formatFetchedDate,
  formatFetchedTime,
  formatSpeed,
  formatTemperature,
} from '@/lib/weather-format'
import type { PlaceSelection, WeatherPlace } from '@/lib/weather-place'

// The shared layout of the conditions and their placeholder. The details go under the temperature,
// three to a row on phones and five in a row from there, and beside it on wide screens.
const conditionsClassName = 'flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8'
// Between the conditions and the hours, so the hours read as a part of their own.
const partsClassName = 'space-y-10'
const detailsClassName = 'grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-5 lg:flex lg:gap-x-10'

function Stat({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs whitespace-nowrap text-neutral-400">{label}</dt>
      <dd className="type-subtitle whitespace-nowrap tabular-nums text-neutral-50">{value}</dd>
    </div>
  )
}

function Conditions({ forecast }: { forecast: Forecast }) {
  const { current } = forecast
  const today = forecast.days[0]
  const condition = getWeatherCondition(current.code, current.isDay)
  const stats = [
    {
      label: 'Hőérzet',
      value: current.apparentTemperature === null ? '—' : formatTemperature(current.apparentTemperature),
    },
    { label: 'Szél', value: formatSpeed(current.windSpeed) },
    { label: 'Páratartalom', value: current.humidity === null ? '—' : `${Math.round(current.humidity)}%` },
    { label: 'Napkelte', value: today.sunrise ? formatClock(today.sunrise) : '—' },
    { label: 'Napnyugta', value: today.sunset ? formatClock(today.sunset) : '—' },
  ]

  return (
    <div className={conditionsClassName}>
      <div className="flex items-center gap-3">
        <WeatherIcon kind={condition.icon} isDay={current.isDay} className="size-14 text-neutral-50 sm:size-16" />
        <div>
          <p className="type-title tabular-nums">{formatTemperature(current.temperature)}</p>
          <p className="text-sm text-neutral-300">{condition.label}</p>
        </div>
      </div>

      <dl className={detailsClassName}>
        {stats.map((stat) => <Stat key={stat.label} label={stat.label} value={stat.value} />)}
      </dl>
    </div>
  )
}

function ConditionsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Időjárás betöltése…</span>
      <div aria-hidden="true" className={partsClassName}>
        <div className={conditionsClassName}>
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 sm:size-16" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-16 sm:h-8" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:flex lg:gap-6">
            {[0, 1, 2, 3, 4].map((index) => <Skeleton key={index} className="h-10 lg:w-20" />)}
          </div>
        </div>
        <ShortTermForecastSkeleton />
      </div>
    </div>
  )
}

interface CurrentWeatherProps {
  selection: PlaceSelection
  place: WeatherPlace
  forecast: Forecast | null
  hasError: boolean
  onRetry: () => void
}

export function CurrentWeather({ selection, place, forecast, hasError, onRetry }: CurrentWeatherProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className={panelClassName}>
      <WeatherPlaceHeader titleId={titleId} selection={selection} place={place}>
        {forecast && (
          <p className="text-xs whitespace-nowrap tabular-nums text-neutral-400">
            <span className="sr-only">Frissítve: </span>
            <time dateTime={new Date(forecast.fetchedAt).toISOString()}>
              {formatFetchedDate(forecast.fetchedAt)}
              {' '}
              {formatFetchedTime(forecast.fetchedAt)}
            </time>
          </p>
        )}
      </WeatherPlaceHeader>

      <div className="mt-5">
        {forecast && (
          <div className={partsClassName}>
            <Conditions forecast={forecast} />
            <ShortTermForecast forecast={forecast} />
          </div>
        )}

        {!forecast && !hasError && <ConditionsSkeleton />}

        {!forecast && hasError && <ErrorMessage onRetry={onRetry}>Az előrejelzés most nem elérhető.</ErrorMessage>}
      </div>
    </section>
  )
}
