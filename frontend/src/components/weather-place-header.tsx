import { Check, ChevronDown, LoaderCircle, LocateFixed, LocateOff } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useState, type ReactNode } from 'react'

import { ControlButton, ControlTrack } from '@/components/control'
import { cn } from '@/lib/utils'
import {
  locateOwnPlace,
  ownPlaceLabel,
  placeSelection,
  type PlaceSelection,
  type WeatherPlace,
} from '@/lib/weather-place'

type LocateStatus = 'idle' | 'locating' | 'denied' | 'error'

// Read out by screen readers, and shown when the pointer rests on the button.
const statusMessages: Record<Exclude<LocateStatus, 'idle'>, string> = {
  locating: 'Helymeghatározás…',
  denied: 'A helymeghatározás le van tiltva a böngészőben.',
  error: 'Nem sikerült meghatározni a helyet.',
}

// What is happening is shown only in the button, short enough to leave room for the name of the place.
const buttonLabels: Record<LocateStatus, string> = {
  idle: 'Saját helyem',
  locating: 'Helymeghatározás…',
  denied: 'Letiltva',
  error: 'Nem sikerült',
}

const buttonIcons: Record<LocateStatus, typeof LocateFixed> = {
  idle: LocateFixed,
  locating: LoaderCircle,
  denied: LocateOff,
  error: LocateOff,
}

const itemClassName = 'flex cursor-pointer items-center justify-between gap-6 rounded-md px-2.5 py-2 text-sm text-neutral-300 outline-none select-none data-highlighted:bg-neutral-800 data-highlighted:text-neutral-50'

interface WeatherPlaceHeaderProps {
  titleId: string
  selection: PlaceSelection
  place: WeatherPlace
  // Details of the place, under the title on narrow screens and beside the location button on wider ones.
  children?: ReactNode
}

// The place on the left as the title, with a menu once there are two to choose from.
// The button that asks for the own place on the right, which also shows that it is looking and what went wrong.
export function WeatherPlaceHeader({ titleId, selection, place, children }: WeatherPlaceHeaderProps) {
  const [status, setStatus] = useState<LocateStatus>('idle')
  const isLocating = status === 'locating'
  const StatusIcon = buttonIcons[status]

  // The place is asked for only here, never in the background.
  async function locate() {
    setStatus('locating')

    const result = await locateOwnPlace()

    if (result.ok) {
      placeSelection.set({ useOwn: true, own: result.place })
      setStatus('idle')
    } else {
      setStatus(result.reason)
    }
  }

  function select(value: string) {
    setStatus('idle')
    placeSelection.set({ ...selection, useOwn: value === 'own' && selection.own !== null })
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
      <h2 id={titleId} className="type-title col-start-1 row-start-1 min-w-0 text-neutral-50">
        {/* With one place there is nothing to choose from, so the name is not a menu yet. */}
        {selection.own ? (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger
              aria-label={`Helyszín: ${place.name}`}
              className="group inline-flex max-w-full items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <span className="truncate">{place.name}</span>
              <ChevronDown
                aria-hidden="true"
                strokeWidth={2}
                className="size-5 shrink-0 text-neutral-400 transition-transform group-data-[state=open]:rotate-180"
              />
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={8}
                collisionPadding={16}
                className="z-50 min-w-48 max-w-[calc(100vw-2rem)] origin-(--radix-dropdown-menu-content-transform-origin) rounded-lg bg-neutral-900 p-1 shadow-xl shadow-black/40 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
              >
                <DropdownMenu.RadioGroup value={selection.useOwn ? 'own' : 'budapest'} onValueChange={select}>
                  <DropdownMenu.RadioItem value="budapest" className={itemClassName}>
                    Budapest
                    <DropdownMenu.ItemIndicator>
                      <Check aria-hidden="true" strokeWidth={2} className="size-4" />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                  <DropdownMenu.RadioItem value="own" className={itemClassName}>
                    <span className="truncate">{selection.own.name ?? ownPlaceLabel}</span>
                    <DropdownMenu.ItemIndicator>
                      <Check aria-hidden="true" strokeWidth={2} className="size-4" />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                </DropdownMenu.RadioGroup>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ) : (
          place.name
        )}
      </h2>

      {children && (
        <div className="col-start-1 row-start-2 mt-0.5 sm:col-start-2 sm:row-start-1 sm:mt-0">
          {children}
        </div>
      )}

      <ControlTrack className="col-start-2 row-start-1 justify-self-end sm:col-start-3">
        <ControlButton
          variant="action"
          disabled={isLocating}
          title={status === 'idle' ? undefined : statusMessages[status]}
          onClick={() => {
            void locate()
          }}
        >
          <StatusIcon aria-hidden="true" strokeWidth={1.75} className={cn('size-4', isLocating && 'animate-spin')} />
          {buttonLabels[status]}
        </ControlButton>
      </ControlTrack>

      {/* Only for screen readers, and always there, so they notice when the message changes. */}
      <p role="status" className="sr-only">
        {status === 'idle' ? null : statusMessages[status]}
      </p>
    </div>
  )
}
