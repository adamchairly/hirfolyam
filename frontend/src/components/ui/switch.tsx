import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        // The pseudo element makes the small switch easier to hit on touch screens.
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:bg-neutral-100 data-[state=unchecked]:bg-neutral-700",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4 rounded-full transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:bg-neutral-900 data-[state=unchecked]:translate-x-0 data-[state=unchecked]:bg-neutral-400"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
