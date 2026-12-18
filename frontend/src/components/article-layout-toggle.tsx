import { LayoutGrid, LayoutList, type LucideIcon } from 'lucide-react'

import { ControlButton, ControlTrack } from '@/components/control'
import { useArticleLayout } from '@/hooks/use-article-layout'
import type { ArticleLayout } from '@/lib/article-layout'

const options: { value: ArticleLayout, label: string, icon: LucideIcon }[] = [
  {
    value: 'list',
    label: 'Lista nézet',
    icon: LayoutList,
  },
  {
    value: 'grid',
    label: 'Rács nézet',
    icon: LayoutGrid,
  },
]

export function ArticleLayoutToggle() {
  const { layout, updateLayout } = useArticleLayout()

  return (
    <ControlTrack label="Elrendezés">
      {options.map((option) => (
        <ControlButton
          key={option.value}
          size="icon"
          aria-label={option.label}
          aria-pressed={layout === option.value}
          title={option.label}
          onClick={() => {
            updateLayout(option.value)
          }}
        >
          <option.icon strokeWidth={1.75} className="size-4" />
        </ControlButton>
      ))}
    </ControlTrack>
  )
}
