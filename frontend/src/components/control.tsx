import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

const controlButtonVariants = cva(
  'inline-flex h-7 items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-wait',
  {
    variants: {
      variant: {
        // One of a few options, or a setting that is on or off. Only filled while it is pressed.
        option: 'text-neutral-500 hover:text-neutral-300 aria-pressed:bg-neutral-900 aria-pressed:text-neutral-50',
        // Something that happens on a click. Always looks like a pressed option.
        action: 'bg-neutral-900 text-neutral-50 hover:bg-neutral-950',
      },
      size: {
        text: 'px-2.5',
        icon: 'w-7',
      },
    },
    defaultVariants: {
      variant: 'option',
      size: 'text',
    },
  },
)

interface ControlTrackProps {
  // Names the options as a group. A single button names itself.
  label?: string
  // Only for the layout, such as the width.
  className?: string
  children: ReactNode
}

// The faint strip that holds the small controls of a page.
export function ControlTrack({ label, className, children }: ControlTrackProps) {
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5 rounded-md bg-neutral-900/35 p-0.5', className)}
    >
      {children}
    </div>
  )
}

type ControlButtonProps = Omit<ComponentProps<'button'>, 'type' | 'className'> & VariantProps<typeof controlButtonVariants>

// Takes no class names, so every control looks the same. An icon in it is size-4 with a stroke of 1.75.
export function ControlButton({ variant, size, ...props }: ControlButtonProps) {
  return <button type="button" className={controlButtonVariants({ variant, size })} {...props} />
}
