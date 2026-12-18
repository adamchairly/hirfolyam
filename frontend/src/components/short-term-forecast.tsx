import { useId, type CSSProperties } from 'react'

import { HorizontalScroller } from '@/components/horizontal-scroller'
import { TemperatureCurve, TemperatureMark } from '@/components/temperature-curve'
import { Skeleton } from '@/components/ui/skeleton'
import { WeatherIcon } from '@/components/weather-icon'
import { Precipitation, WindSpeed } from '@/components/weather-values'
import {
  forecastHours,
  getDayPartChances,
  type DailyForecast,
  type Forecast,
  type HourlyForecast,
} from '@/lib/forecast'
import { getTemperatureScale } from '@/lib/temperature-curve'
import { cn } from '@/lib/utils'
import { getWeatherCondition } from '@/lib/weather-condition'
import {
  formatClock,
  formatPrecipitation,
  formatSpeed,
  formatTemperature,
  formatWeekday,
} from '@/lib/weather-format'

// The highest and the lowest temperature of the hours sit this far from the top of the chart, in percent.
// Only the labels above the dots need room.
const chartTop = 30
const chartBottom = 85

const rowClassName = 'grid justify-items-center'

function getColumnsStyle(count: number): CSSProperties {
  return { gridTemplateColumns: `repeat(${count}, 4.5rem)` }
}

// A new day is named on its first hour, by the day of the week.
function getDayName(hour: HourlyForecast): string | null {
  return formatClock(hour.time) === '00:00' ? formatWeekday(hour.time.slice(0, 10)) : null
}

function describeHour(hour: HourlyForecast): string {
  const dayName = getDayName(hour)
  const parts = [
    `${dayName ? `${dayName} ` : ''}${formatClock(hour.time)}`,
    getWeatherCondition(hour.code, hour.isDay).label,
    formatTemperature(hour.temperature),
    `csapadék ${formatPrecipitation(hour.precipitation)}`,
    `szél ${formatSpeed(hour.windSpeed)}`,
  ]

  return parts.join(', ')
}

interface TodaySummaryProps {
  day: DailyForecast
  todayHours: HourlyForecast[]
  currentTime: string
}

// The day on top with the rain, the temperatures under it, then the parts of the day.
// Above the hours on narrow screens, with the look and the wind beside the temperatures and the parts side by side.
// Beside the hours on wider screens, as a column with the parts in a list in the middle and the look and the wind under it.
// Every piece is placed by hand, so screen readers hear the same order on every screen.
function TodaySummary({ day, todayHours, currentTime }: TodaySummaryProps) {
  // A summary of the whole day, so it shows the daytime look.
  const condition = getWeatherCondition(day.code, true)

  return (
    <div className="grid shrink-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 sm:w-52 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-rows-[auto_auto_1fr_auto]">
      <p className="col-start-1 row-start-1 text-sm font-semibold text-neutral-50">Ma</p>

      <WeatherIcon
        kind={condition.icon}
        className="col-start-1 row-start-2 size-6 text-neutral-50 sm:size-8"
      />

      <p className="col-start-2 row-start-2 text-xs whitespace-nowrap tabular-nums text-neutral-400 sm:col-span-2">
        <span className="sr-only">Legmagasabb: </span>
        <span className="type-subtitle text-neutral-50">{formatTemperature(day.maximum)}</span>
        <span aria-hidden="true"> / </span>
        <span className="sr-only">, legalacsonyabb: </span>
        {formatTemperature(day.minimum)}
      </p>

      <p className="col-start-3 row-start-2 line-clamp-2 text-xs leading-4 text-neutral-300 sm:col-span-2 sm:col-start-1 sm:row-start-4">
        {condition.label}
      </p>

      <Precipitation
        value={day.precipitation}
        label="Csapadék"
        className="col-start-4 row-start-1 justify-self-end sm:col-start-3"
      />
      <WindSpeed
        value={day.windSpeed}
        label="Legerősebb szél"
        className="col-start-4 row-start-2 justify-self-end sm:col-start-3 sm:row-start-4"
      />

      <div className="col-span-full row-start-3 mt-1 self-stretch sm:mt-0 sm:self-center">
        <p className="sr-only">Csapadék esélye napszakonként:</p>
        {/* The parts that are over are dimmed. */}
        <dl className="grid grid-cols-4 sm:grid-cols-1 sm:gap-1">
          {getDayPartChances(todayHours, currentTime).map((part) => (
            <div
              key={part.label}
              className="flex min-w-0 flex-col items-center px-1 text-center sm:flex-row sm:justify-between sm:gap-2 sm:p-0 sm:text-left"
            >
              <dt className={cn('max-w-full truncate text-xs', part.isPast ? 'text-neutral-500' : 'text-neutral-400')}>
                {part.label}
              </dt>
              <dd
                className={cn(
                  'text-xs font-semibold tabular-nums',
                  part.isPast ? 'text-neutral-500' : 'text-neutral-50',
                )}
              >
                {part.chance === null ? '—' : `${part.chance}%`}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

function HourlyTemperatureChart({ hours }: { hours: HourlyForecast[] }) {
  const scale = getTemperatureScale(hours.map((hour) => hour.temperature), chartTop, chartBottom)

  return (
    <div className="relative h-24">
      <TemperatureCurve heights={hours.map((hour) => scale(hour.temperature))} />

      {hours.map((hour, index) => (
        <TemperatureMark
          key={hour.time}
          left={`${((index + 0.5) / hours.length) * 100}%`}
          top={scale(hour.temperature)}
          value={hour.temperature}
        />
      ))}
    </div>
  )
}

function HourlyTimeline({ hours }: { hours: HourlyForecast[] }) {
  const columnsStyle = getColumnsStyle(hours.length)

  return (
    // On narrow screens it runs to the edge of the panel, so the cut hour shows that it scrolls.
    <div className="-mr-4 min-w-0 flex-1 sm:mr-0">
      <ol className="sr-only">
        {hours.map((hour) => <li key={hour.time}>{describeHour(hour)}</li>)}
      </ol>

      <HorizontalScroller
        label="Óránkénti előrejelzés, vízszintesen görgethető"
        previousLabel="Korábbi órák"
        nextLabel="Későbbi órák"
        className="pb-2"
      >
        <div aria-hidden="true" className="w-max pr-4 sm:pr-0">
          <div className="flex flex-col gap-1.5">
            <div className={rowClassName} style={columnsStyle}>
              {hours.map((hour) => {
                const dayName = getDayName(hour)

                return (
                  <div key={hour.time} className="flex min-h-8 max-w-full flex-col items-center">
                    <span className="text-sm font-semibold tabular-nums text-neutral-50">{formatClock(hour.time)}</span>
                    {dayName && (
                      <span className="max-w-full truncate px-1 text-xs font-medium text-neutral-300">
                        {dayName}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            <div className={rowClassName} style={columnsStyle}>
              {hours.map((hour) => (
                <WeatherIcon
                  key={hour.time}
                  kind={getWeatherCondition(hour.code, hour.isDay).icon}
                  isDay={hour.isDay}
                  className="size-7 text-neutral-50"
                />
              ))}
            </div>

            <HourlyTemperatureChart hours={hours} />

            <div className={rowClassName} style={columnsStyle}>
              {hours.map((hour) => <Precipitation key={hour.time} value={hour.precipitation} />)}
            </div>

            <div className={rowClassName} style={columnsStyle}>
              {hours.map((hour) => <WindSpeed key={hour.time} value={hour.windSpeed} />)}
            </div>
          </div>
        </div>
      </HorizontalScroller>
    </div>
  )
}

// The hours after the current one, which is shown above.
const sectionTitle = `${forecastHours - 1} órás előrejelzés`
// The same space as between the parts of the page, so the hours read as a part of their own.
const shortTermClassName = 'mt-10'
const contentClassName = 'flex flex-col gap-4 sm:flex-row sm:gap-8'

// Sits under the current weather, as a part of its own.
export function ShortTermForecast({ forecast }: { forecast: Forecast }) {
  const titleId = useId()
  const today = forecast.days[0]
  // The current hour is shown above, so the hours start with the next one.
  const hours = forecast.hours.slice(1)

  return (
    <section aria-labelledby={titleId} className={shortTermClassName}>
      <h3 id={titleId} className="type-title mb-4 text-neutral-50">{sectionTitle}</h3>

      <div className={contentClassName}>
        <TodaySummary day={today} todayHours={forecast.todayHours} currentTime={forecast.current.time} />
        <HourlyTimeline hours={hours} />
      </div>
    </section>
  )
}

export function ShortTermForecastSkeleton() {
  return (
    <div className={shortTermClassName}>
      <p className="type-title mb-4 text-neutral-50">{sectionTitle}</p>

      <div className={contentClassName}>
        <Skeleton className="h-24 shrink-0 sm:h-56 sm:w-52" />
        <Skeleton className="h-56 min-w-0 flex-1" />
      </div>
    </div>
  )
}
