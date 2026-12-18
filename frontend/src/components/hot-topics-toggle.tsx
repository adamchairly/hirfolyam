import { Sparkles } from 'lucide-react'

import { ControlButton, ControlTrack } from '@/components/control'
import { useHotTopicsVisibility } from '@/hooks/use-hot-topics-visibility'

export function HotTopicsToggle() {
  const { isVisible, updateVisibility } = useHotTopicsVisibility()
  const label = isVisible ? 'AI-összefoglaló elrejtése' : 'AI-összefoglaló megjelenítése'

  return (
    <ControlTrack>
      <ControlButton
        size="icon"
        aria-label="AI-összefoglaló"
        aria-pressed={isVisible}
        title={label}
        onClick={() => {
          updateVisibility(!isVisible)
        }}
      >
        <Sparkles strokeWidth={1.75} className="size-4" />
      </ControlButton>
    </ControlTrack>
  )
}
