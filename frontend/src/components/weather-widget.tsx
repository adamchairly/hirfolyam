import { Link } from 'react-router-dom'

import { WeatherIcon } from '@/components/weather-icon'
import { useForecast } from '@/hooks/use-forecast'
import { useWeatherPlace } from '@/hooks/use-weather-place'
import { getWeatherCondition } from '@/lib/weather-condition'
import { formatTemperature } from '@/lib/weather-format'

function formatCelsius(value: number): string {
  return `${formatTemperature(value)}C`
}

export function WeatherWidget() {
  const { place } = useWeatherPlace()
  const { forecast, isLoading, hasError } = useForecast(place)
  const current = forecast?.current
  const today = forecast?.days[0]
  const condition = current ? getWeatherCondition(current.code, current.isDay) : null
  const temperature = current ? formatCelsius(current.temperature) : '—°C'
  // The unit is already there on the current temperature beside it.
  const range = today ? `${formatTemperature(today.minimum)} / ${formatTemperature(today.maximum)}` : '— / —'
  const status = hasError ? 'Az időjárás most nem elérhető.' : 'Időjárás betöltése…'
  const description = current && today
    ? `${place.name}: ${temperature}, ${condition?.label}. Napi minimum: ${formatCelsius(today.minimum)}, maximum: ${formatCelsius(today.maximum)}.`
    : `${place.name}: ${status}`

  return (
    <Link
      to="/weather"
      aria-label={`${description} Részletes előrejelzés.`}
      aria-busy={isLoading}
      className="group flex min-h-6 shrink-0 items-center gap-2 rounded-sm"
    >
      <WeatherIcon kind={condition?.icon ?? 'unknown'} isDay={current?.isDay} />

      {/* On mobile the two rows line up with the date and the rates: the place above, the values below. */}
      <span className="flex flex-col gap-1 text-xs leading-4 whitespace-nowrap sm:flex-row sm:items-center sm:gap-2" aria-hidden="true">
        <span className="max-w-40 truncate text-neutral-300 transition-colors group-hover:text-neutral-50">
          {place.name}
        </span>
        <span className="flex min-h-6 items-center gap-2 tabular-nums">
          <span className="font-semibold text-neutral-50">{temperature}</span>
          <span className="text-neutral-400">{hasError && !forecast ? 'Nem elérhető' : range}</span>
        </span>
      </span>
    </Link>
  )
}
