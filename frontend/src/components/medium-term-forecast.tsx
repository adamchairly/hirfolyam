import { useId, type CSSProperties } from 'react'

import { HorizontalScroller } from '@/components/horizontal-scroller'
import { TemperatureCurve, TemperatureMark } from '@/components/temperature-curve'
import { WeatherIcon } from '@/components/weather-icon'
import { Precipitation, WindSpeed } from '@/components/weather-values'
import type { DailyForecast } from '@/lib/forecast'
import { panelClassName } from '@/lib/panel'
import { getTemperatureScale } from '@/lib/temperature-curve'
import { getWeatherCondition } from '@/lib/weather-condition'
import {
  formatDayName,
  formatPrecipitation,
  formatSpeed,
  formatTemperature,
  getDayOfMonth,
  formatWeekday,
} from '@/lib/weather-format'

// The highest and the lowest temperature of the period sit this far from the edges, in percent,
// to leave room for the labels above and below them.
const chartTop = 22
const chartBottom = 78

function getColumnsStyle(count: number): CSSProperties {
  return { gridTemplateColumns: `repeat(${count}, minmax(4.5rem, 1fr))` }
}

function TemperatureChart({ days }: { days: DailyForecast[] }) {
  const scale = getTemperatureScale(days.flatMap((day) => [day.maximum, day.minimum]), chartTop, chartBottom)

  return (
    <div className="relative h-40">
      <TemperatureCurve heights={days.map((day) => scale(day.maximum))} />

      {days.map((day, index) => {
        const left = `${((index + 0.5) / days.length) * 100}%`

        return (
          <div key={day.date}>
            <TemperatureMark left={left} top={scale(day.maximum)} value={day.maximum} />
            <TemperatureMark left={left} top={scale(day.minimum)} value={day.minimum} isLow />
          </div>
        )
      })}
    </div>
  )
}

function describeDay(day: DailyForecast, today: string): string {
  const condition = getWeatherCondition(day.code, true)
  const parts = [
    `${formatDayName(day.date, today)}, ${getDayOfMonth(day.date)}.`,
    condition.label,
    `legfeljebb ${formatTemperature(day.maximum)}`,
    `legalább ${formatTemperature(day.minimum)}`,
    `csapadék ${formatPrecipitation(day.precipitation)}`,
    `szél legfeljebb ${formatSpeed(day.windSpeed)}`,
  ]

  return parts.join(', ')
}

export function MediumTermForecast({ days }: { days: DailyForecast[] }) {
  const titleId = useId()
  const today = days[0].date
  const columnsStyle = getColumnsStyle(days.length)

  return (
    <section aria-labelledby={titleId} className={panelClassName}>
      <h2 id={titleId} className="type-title mb-4 text-neutral-50">{days.length} napos előrejelzés</h2>

      <ol className="sr-only">
        {days.map((day) => <li key={day.date}>{describeDay(day, today)}</li>)}
      </ol>

      <HorizontalScroller
        label="Középtávú előrejelzés, vízszintesen görgethető"
        previousLabel="Korábbi napok"
        nextLabel="Későbbi napok"
        className="pb-2"
      >
        <div aria-hidden="true" className="min-w-[720px]">
          <div className="grid" style={columnsStyle}>
            {days.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-2 px-1 pb-2 text-center">
                <div>
                  <p className="type-subtitle tabular-nums text-neutral-50">{getDayOfMonth(day.date)}</p>
                  <p className="truncate text-xs text-neutral-400">{formatWeekday(day.date)}</p>
                </div>
                <WeatherIcon kind={getWeatherCondition(day.code, true).icon} className="size-8 text-neutral-50" />
              </div>
            ))}
          </div>

          <TemperatureChart days={days} />

          <div className="grid" style={columnsStyle}>
            {days.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1 px-1 pt-2">
                <Precipitation value={day.precipitation} />
                <WindSpeed value={day.windSpeed} />
              </div>
            ))}
          </div>
        </div>
      </HorizontalScroller>
    </section>
  )
}
