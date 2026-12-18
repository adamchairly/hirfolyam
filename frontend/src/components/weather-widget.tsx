import { Umbrella } from 'lucide-react'
import { Link } from 'react-router-dom'

import { WeatherIcon } from '@/components/weather-icon'
import { useForecast } from '@/hooks/use-forecast'
import { useWeatherPlace } from '@/hooks/use-weather-place'
import { getRainChance, rainAlertHours } from '@/lib/forecast'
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
  const rainChance = forecast ? getRainChance(forecast) : null
  const temperature = current ? formatCelsius(current.temperature) : '—°C'
  // The chance of rain takes the place of the unit, which the current temperature already shows.
  const formatLimit = rainChance === null ? formatCelsius : formatTemperature
  const range = today ? `${formatLimit(today.minimum)} / ${formatLimit(today.maximum)}` : '— / —'
  const status = hasError ? 'Az időjárás most nem elérhető.' : 'Időjárás betöltése…'
  const rain = rainChance === null ? '' : ` A következő ${rainAlertHours} órában ${rainChance}% eséllyel esik.`
  const description = current && today
    ? `${place.name}: ${temperature}, ${condition?.label}. Napi minimum: ${formatCelsius(today.minimum)}, maximum: ${formatCelsius(today.maximum)}.${rain}`
    : `${place.name}: ${status}`

  return (
    <Link
      to="/weather"
      aria-label={`${description} Részletes előrejelzés.`}
      aria-busy={isLoading}
      className="group flex min-h-6 shrink-0 items-center gap-2 rounded-sm"
    >
      <WeatherIcon kind={condition?.icon ?? 'unknown'} isDay={current?.isDay} />

      {/* On mobile the range drops below, so the widget fits beside the two-row date and rates. */}
      <span className="grid grid-cols-[auto_auto] items-baseline gap-x-2 whitespace-nowrap sm:flex" aria-hidden="true">
        <span className="text-sm font-semibold tabular-nums text-neutral-50">{temperature}</span>
        <span className="max-w-40 truncate text-xs font-semibold text-neutral-300 transition-colors group-hover:text-neutral-50">
          {place.name}
        </span>
        <span className="col-span-2 flex items-center gap-2 text-xs leading-4 tabular-nums text-neutral-400">
          {hasError && !forecast ? 'Nem elérhető' : range}
          {rainChance !== null && (
            <span className="flex items-center gap-0.5 text-sky-300">
              <Umbrella strokeWidth={2} className="size-3" />
              {rainChance}%
            </span>
          )}
        </span>
      </span>
    </Link>
  )
}
