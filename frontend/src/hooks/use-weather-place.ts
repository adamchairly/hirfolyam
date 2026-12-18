import { useMemo } from 'react'

import { useStoredValue } from '@/hooks/use-stored-value'
import { getSelectedPlace, placeSelection } from '@/lib/weather-place'

export function useWeatherPlace() {
  const selection = useStoredValue(placeSelection)
  // Kept stable while the selection does not change, because the forecast requests follow it.
  const place = useMemo(() => getSelectedPlace(selection), [selection])

  return { selection, place }
}
