import { createStoredValue } from '@/lib/stored-value'

export interface WeatherPlace {
  name: string
  latitude: number
  longitude: number
  isOwn: boolean
}

export interface OwnPlace {
  latitude: number
  longitude: number
  // Null when the place has no settlement name, or the name could not be looked up.
  name: string | null
}

export interface PlaceSelection {
  useOwn: boolean
  own: OwnPlace | null
}

export type LocateResult =
  | { ok: true, place: OwnPlace }
  | { ok: false, reason: 'denied' | 'error' }

export const budapest: WeatherPlace = {
  name: 'Budapest',
  latitude: 47.4979,
  longitude: 19.0402,
  isOwn: false,
}

export const ownPlaceLabel = 'Saját helyem'

const defaultSelection: PlaceSelection = { useOwn: false, own: null }

function isCoordinate(value: unknown, limit: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit
}

function parseSelection(stored: string): PlaceSelection {
  const value = JSON.parse(stored) as Partial<PlaceSelection> | null
  const own = value?.own
  const validOwn = own
    && isCoordinate(own.latitude, 90)
    && isCoordinate(own.longitude, 180)
    && (own.name === null || typeof own.name === 'string')
    ? { latitude: own.latitude, longitude: own.longitude, name: own.name }
    : null

  return {
    useOwn: value?.useOwn === true && validOwn !== null,
    own: validOwn,
  }
}

// The page and the header widget read the same place, also across tabs.
export const placeSelection = createStoredValue<PlaceSelection>(
  'hirfolyam:weather:place:v1',
  defaultSelection,
  parseSelection,
  JSON.stringify,
)

export function getSelectedPlace(selection: PlaceSelection): WeatherPlace {
  if (!selection.useOwn || !selection.own) {
    return budapest
  }

  return {
    name: selection.own.name ?? ownPlaceLabel,
    latitude: selection.own.latitude,
    longitude: selection.own.longitude,
    isOwn: true,
  }
}

// Two decimals are about a kilometre, enough for a forecast, and the exact position is never stored or sent.
function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      maximumAge: 10 * 60_000,
      timeout: 15_000,
    })
  })
}

interface NominatimResponse {
  address?: {
    city?: unknown
    town?: unknown
    village?: unknown
  }
}

// Looked up once, when the reader shares the place. The name is only a label, so a failed lookup is not an error.
async function findSettlementName(latitude: number, longitude: number): Promise<string | null> {
  try {
    const parameters = new URLSearchParams({
      format: 'jsonv2',
      lat: latitude.toFixed(2),
      lon: longitude.toFixed(2),
      zoom: '14',
      'accept-language': 'hu',
    })
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${parameters}`, {
      signal: AbortSignal.timeout(8_000),
      credentials: 'omit',
      // Nominatim asks apps to identify themselves, and a browser can only do that with the referrer.
      referrerPolicy: 'strict-origin',
    })

    if (!response.ok) {
      return null
    }

    const address = (await response.json() as NominatimResponse | null)?.address
    // The municipality is the district (járás) in Hungary, so it is not used as the name.
    const name = [address?.city, address?.town, address?.village]
      .find((value): value is string => typeof value === 'string' && value.trim() !== '')

    return name?.trim() ?? null
  } catch {
    return null
  }
}

export async function locateOwnPlace(): Promise<LocateResult> {
  if (!('geolocation' in navigator)) {
    return { ok: false, reason: 'error' }
  }

  try {
    const { coords } = await getPosition()
    const latitude = roundCoordinate(coords.latitude)
    const longitude = roundCoordinate(coords.longitude)

    return {
      ok: true,
      place: {
        latitude,
        longitude,
        name: await findSettlementName(latitude, longitude),
      },
    }
  } catch (error) {
    const isDenied = typeof error === 'object'
      && error !== null
      && (error as GeolocationPositionError).code === 1

    return { ok: false, reason: isDenied ? 'denied' : 'error' }
  }
}
