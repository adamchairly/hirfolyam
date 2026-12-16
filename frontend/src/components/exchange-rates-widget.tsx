import { ChevronDown, ChevronUp } from 'lucide-react'

import { useExchangeRates } from '@/hooks/use-exchange-rates'
import { cn } from '@/lib/utils'

const rateFormatter = new Intl.NumberFormat('hu-HU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const percentageFormatter = new Intl.NumberFormat('hu-HU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('hu-HU', {
  timeZone: 'Europe/Budapest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function getRateMovement(rate: number | undefined, previous: number | undefined) {
  if (rate === undefined || previous === undefined) {
    return {
      className: 'text-neutral-100',
      icon: null,
      description: 'A változás nem érhető el.',
    }
  }

  const change = rate - previous

  if (change === 0) {
    return {
      className: 'text-neutral-100',
      icon: null,
      description: 'Változatlan.',
    }
  }

  const isRising = change > 0
  const amount = rateFormatter.format(Math.abs(change))
  const percentage = percentageFormatter.format(Math.abs(change) / previous)

  return {
    className: isRising ? 'text-red-400' : 'text-emerald-400',
    icon: isRising ? ChevronUp : ChevronDown,
    description: `${isRising ? 'Emelkedés' : 'Csökkenés'}: ${amount} Ft (${percentage}).`,
  }
}

export function ExchangeRatesWidget() {
  const { rates, isLoading, hasError } = useExchangeRates()
  const eur = rates ? rateFormatter.format(rates.eur) : '—'
  const usd = rates ? rateFormatter.format(rates.usd) : '—'
  const eurMovement = getRateMovement(rates?.eur, rates?.previous?.eur)
  const usdMovement = getRateMovement(rates?.usd, rates?.previous?.usd)
  const status = hasError ? 'Az árfolyamok most nem elérhetők.' : 'Árfolyamok betöltése…'
  const comparison = rates?.previous
    ? `Összehasonlítás az előző elérhető adattal (${dateFormatter.format(new Date(rates.previous.date))}). EUR: ${eurMovement.description} USD: ${usdMovement.description}`
    : 'Az előző napi változás nem érhető el.'
  const description = rates
    ? `Napi referenciaárfolyam: 1 EUR = ${eur} Ft, 1 USD = ${usd} Ft. Adat dátuma: ${dateFormatter.format(new Date(rates.date))}`
    : status

  return (
    <a
      href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html"
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${description} ${rates ? `${comparison} ` : ''}Forrás: ECB, Frankfurter API. A forrás megnyitása új lapon.`}
      aria-busy={isLoading}
      className="flex min-h-6 shrink-0 items-center gap-3 rounded-sm text-xs transition-opacity hover:opacity-80"
    >
      <span className={cn('flex items-center gap-1.5 whitespace-nowrap', eurMovement.className)} aria-hidden="true">
        EUR
        <span className="font-semibold tabular-nums">{eur}</span>
        Ft
        {eurMovement.icon && <eurMovement.icon strokeWidth={2.5} className="-ml-0.5 size-3.5" />}
      </span>

      <span className={cn('flex items-center gap-1.5 whitespace-nowrap', usdMovement.className)} aria-hidden="true">
        USD
        <span className="font-semibold tabular-nums">{usd}</span>
        Ft
        {usdMovement.icon && <usdMovement.icon strokeWidth={2.5} className="-ml-0.5 size-3.5" />}
      </span>
    </a>
  )
}
