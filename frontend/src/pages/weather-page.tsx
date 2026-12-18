import { useEffect } from 'react'

import { CurrentWeather } from '@/components/current-weather'
import { MediumTermForecast } from '@/components/medium-term-forecast'
import { Skeleton } from '@/components/ui/skeleton'
import { useForecast } from '@/hooks/use-forecast'
import { useWeatherPlace } from '@/hooks/use-weather-place'
import { forecastDays } from '@/lib/forecast'
import { panelClassName } from '@/lib/panel'

const sourceLinkClassName = 'transition-colors hover:text-neutral-50 hover:underline'

export function WeatherPage() {
  const { selection, place } = useWeatherPlace()
  const { forecast, hasError, retry } = useForecast(place)

  useEffect(() => {
    document.title = 'Időjárás | hírfolyam'
  }, [])

  return (
    <>
      <h1 className="sr-only">Időjárás</h1>

      <div className="space-y-4 pt-6 sm:space-y-6">
        <CurrentWeather selection={selection} place={place} forecast={forecast} hasError={hasError} onRetry={retry} />

        {forecast && <MediumTermForecast days={forecast.days} />}

        {!forecast && !hasError && (
          <div aria-hidden="true" className={panelClassName}>
            <p className="type-title mb-4 text-neutral-50">{forecastDays} napos előrejelzés</p>
            <Skeleton className="h-72 w-full" />
          </div>
        )}
      </div>

      <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-5 text-neutral-400">
        Források:{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className={sourceLinkClassName}>
          Open-Meteo
        </a>
        {', '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className={sourceLinkClassName}>
          © OpenStreetMap
        </a>
      </p>
    </>
  )
}
