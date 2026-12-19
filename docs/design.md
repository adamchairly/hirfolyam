# Design

How hírfolyam looks, why, and which Tailwind classes to use. The article pages are the reference: every other page takes its sizes, colors and spacing from them.

The lists in this document are closed. What is not on a list is not used. If a new part does not fit, change the list here first, then the code.

## Principles

1. **Content first, few filled surfaces.** Articles sit right on the page. A background needs a reason: it groups dense data (panel), shows what is chosen (control), or lifts something above the page (popover, floating button).
2. **Gray by default.** The whole interface is one neutral scale, and the accent is white. Color is only for meaning: a rate rising or falling, rain, a search match.
3. **Four text sizes.** Contrast comes from size, weight and brightness, not from new sizes or colors.
4. **Space instead of lines.** Groups are kept apart by spacing and a title. No divider lines and no framed cards.
5. **What can be clicked looks like it.** A track, a pill or an underline, with a hover state. Never color alone.
6. **States stay where they belong.** A button shows its own loading and error state. A skeleton has the shape of what it replaces, so nothing jumps.

## Colors

### Text

Four levels on the page, and one on light surfaces. Contrast is measured on the page background, where small text needs at least 4.5:1.

| Class | Hex | Contrast | Used for |
|---|---|---|---|
| `text-neutral-50` | `#fafafa` | 14.5 | titles, values, weather icons, the chosen option, any hovered text |
| `text-neutral-300` | `#d4d4d4` | 10.2 | body, leads, errors, text of chips and menu items, the name day and the place in the top bar |
| `text-neutral-400` | `#a1a1a1` | 5.8 | meta, labels, empty states, links that were opened |
| `text-neutral-500` | `#737373` | 3.2 | inactive only: an option not chosen, past hours, no rain, a source turned off |
| `text-neutral-950` | `#0a0a0a` | | on `bg-neutral-100` and `bg-amber-300` |

### Surfaces and lines

| Class | Hex | Used for |
|---|---|---|
| `bg-background` | `#262626` | the page, and the panel inside a panel |
| `bg-neutral-900/35` | | panel and control track, only through `panelClassName` and `ControlTrack` |
| `bg-neutral-900` | `#171717` | header, footer, popover, chosen option, buttons on the page, hover of a row in a panel |
| `bg-neutral-950` | `#0a0a0a` | top bar, buttons in the header, hover of a `neutral-900` button |
| `bg-neutral-800` | `#262626` | hover of a menu item and of a header button |
| `bg-muted` | `#404040` | skeleton |
| `bg-neutral-100` | `#f5f5f5` | accent: the button of the open page, the date label on the chart, a source icon disc |
| `border-neutral-700` | `#404040` | line of a tab, chart grid |
| `border-neutral-500` | `#737373` | hover of a tab line, chart cursor, ring of an empty checkbox |
| `border-neutral-100` | `#f5f5f5` | line of the chosen tab, chart line |

### State steps

A state moves one step, always the same way.

| At rest | Hover | Chosen |
|---|---|---|
| `text-neutral-500` | `text-neutral-300` | `text-neutral-50` |
| `text-neutral-400`, `text-neutral-300` | `text-neutral-50` | `text-neutral-50` |
| `bg-neutral-900` | `bg-neutral-950` | |
| `border-neutral-700` or transparent | `border-neutral-500` | `border-neutral-100` |

### Colors with a meaning

| Class | Meaning |
|---|---|
| `text-red-400` | the rate rises, with an up arrow and `+` |
| `text-emerald-400` | the rate falls, with a down arrow and `−` |
| `text-sky-300` | precipitation, with a drop icon |
| `bg-amber-300 text-neutral-950` | search match |

### Not allowed

- Any other step of the neutral scale, `black`, `white`, or another color family.
- A color with a meaning used as decoration, or as the only sign of that meaning.
- Hex values in the code. The only exceptions are the two charts, because a canvas and an SVG area need them. They use the hex values above.

## Type

Inter, in four sizes. Pick a role, not a size.

| Size | Role | Classes | Used for |
|---|---|---|---|
| 20 / 24 / 28px | Title | `type-title` | page title, article in the list, section title, exchange rate, current temperature |
| 16px | Subtitle | `type-subtitle` | article in the grid, hot topic, weather value, category name |
| 16px | Lead | `text-base leading-7 text-neutral-300` | article in the list |
| 14px | Small lead | `text-sm leading-6 text-neutral-300` | article in the grid, hot topic |
| 14px | Strong | `text-sm font-semibold` | navigation, hours, temperatures on a curve |
| 12px | Meta | `text-xs leading-5 text-neutral-400` | time, label, source note, footer |
| 12px | Emphasized value | `text-xs font-semibold tabular-nums text-neutral-50` | number inside meta text |
| 12px | Control | `text-xs font-medium` | options, buttons, chips |

`type-title` and `type-subtitle` are defined in `frontend/src/index.css`. They set the size, line height, weight and letter spacing, but not the color. The title is one role that grows with the screen: 20px on phones, 24px from `sm`, 28px from `lg`. No other text changes its size by itself.

Weights follow the role: `font-bold` in the two title roles, `font-semibold` for strong text, `font-medium` in controls and names in a list, normal for everything else.

Numbers that change or line up with others have `tabular-nums`.

### Not allowed

- `text-lg`, `text-xl` and above, or any size in brackets, such as `text-[11px]`.
- `uppercase`, `tracking-wide`, italics.
- A responsive size, such as `text-sm sm:text-base`. The label of the search button is the only one.

## Spacing and shape

### Outer space

The page has one gap, 24px, and only `main` in `App.tsx` sets it (`flex flex-col gap-6 py-6`):

- from the header to the first part of the page,
- between the parts, such as the toolbar, a panel and the source note,
- from the last part to the footer. On a page shorter than the window the footer stays at the bottom of the window, so the space above it is larger. That is intended.

**A component has no outer space.** No margin and no padding on its outermost element, unless that element has a background of its own, such as a panel, a button or a chip. Whoever places the parts next to each other sets the space between them, with `gap` or `space-y`. This way a part looks the same on every page, and the first and the last one add nothing to the gap of the page.

- A page returns its parts in a fragment, so they are direct children of `main`. A wrapper that is needed anyway repeats `flex flex-col gap-6`.
- A part with nothing to show returns `null`. An empty element would still take a gap.

### Inner space

| What | Classes | Set by |
|---|---|---|
| Page width | `mx-auto max-w-5xl px-4 sm:px-6`, header and top bar `max-w-7xl` | `App.tsx`, the header and the top bar |
| Articles in the list | `gap-14 sm:gap-16` | `articleListClassNames` |
| Articles in the grid | `gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10` | `articleListClassNames` |
| Edge of a panel | `p-4 sm:p-6` | `panelClassName` |
| Sections inside a panel | `space-y-10`, with `mb-4` under the title | the panel |

### Shape

| Radius | Size | Used for |
|---|---|---|
| `rounded-sm` | 2px | small marks, focus shape of text links |
| `rounded-md` | 4px | panels, controls, buttons |
| `rounded-lg` | 6px | popovers and menus |
| `rounded-full` | | chips, badges, switches, floating buttons |

Only what floats has a shadow: `shadow-lg shadow-black/40` for buttons, `shadow-xl shadow-black/40` for popovers. Article images have square corners.

Icons come from Lucide: `size-4` in controls, `size-5` in the header, `size-3` next to meta text. The stroke is `1.75` in controls, `2` for small icons and `1.5` for weather icons.

## Components

Look here before writing markup. If a shared component covers the need, use it. Its `className` is only for layout: width, place, margin. A different look is a new variant in the component, not a class name at the place of use.

| Need | Use | From |
|---|---|---|
| Choose one of a few options, or turn a setting on and off | `ControlTrack` with `ControlButton` | `components/control.tsx` |
| One action on a page, such as "Saját helyem" | `ControlTrack` with `ControlButton variant="action"` | `components/control.tsx` |
| Something could not be loaded | `ErrorMessage` | `components/messages.tsx` |
| There is nothing to show | `EmptyMessage` | `components/messages.tsx` |
| Every source is turned off | `DisabledSourcesMessage` | `components/disabled-sources-message.tsx` |
| Group dense data | `panelClassName` | `lib/panel.ts` |
| First row of a page with the last update and the controls | `PageToolbar` | `components/page-toolbar.tsx` |
| Title of a page that the navigation does not show | `PageHeader` | `components/page-header.tsx` |
| Content wider than the screen | `HorizontalScroller` | `components/horizontal-scroller.tsx` |
| Load the next page of a list | `InfiniteScroll` | `components/infinite-scroll.tsx` |
| Placeholder while loading | `Skeleton` | `components/ui/skeleton.tsx` |
| Turn a whole category on and off | `Switch` | `components/ui/switch.tsx` |
| The logo of a source | `SourceIcon` | `components/source-icon.tsx` |
| Open the sources behind a text | `SourceChip` | `components/source-chip.tsx` |
| Retry, floating button, clearing the search | `Button` | `components/ui/button.tsx` |

**Control.** The options name themselves with text, or with an icon and `size="icon"`. An icon-only button needs an `aria-label`. The chosen option has `aria-pressed`, and the track has a `label` when there is more than one option.

```tsx
<ControlTrack label="Időszak">
  <ControlButton aria-pressed={isChosen} onClick={choose}>1 hónap</ControlButton>
</ControlTrack>
```

**Panel.** Articles never get a panel, and panels are never nested. It also sets `--background`, so `bg-background`, `from-background` and `ring-background` match the panel inside it.

**Source icon.** Always on a light disc, so dark logos stay visible. Without a logo it shows the first letter of the name.

**Source chip.** The sign that the sources behind a text can be opened. It always stands in a button with the `group` class, which may be wider than the chip. `hasArrow` is for sources that open in place, not in a popover.

**Top bar.** Every text is 12px: the date and the daily range are meta, the name day and the place are one step brighter, the rates and the current temperature are emphasized values. The name comes before its value, as in `EUR 365,70` and `Budapest 6°C`. On phones it has two rows, the date and the place above, the rates and the temperatures below. It never scrolls sideways. The weather always fits: on a narrow phone the rates go on two lines, and a long name day is cut with an ellipsis.

**Scroller arrows.** Bare icons in `text-neutral-400`, without a background or a shadow. They sit in the padding of the panel, so they neither cover the data nor draw the eye from it.

**Messages.** Short, centered, in the place of the missing content, at the usual gap from the part above. While loading there is a `Skeleton`, or a spinner with text when more is added to the end of a list.

These looks have one place each, so they are not shared components. If a second place needs one, move it into a component first.

| Look | Place | Classes |
|---|---|---|
| Tab, main navigation | `site-header.tsx` | `border-b-2 border-transparent py-3 text-sm font-semibold text-neutral-400` |
| Tab, currency | `currency-tiles.tsx` | `border-b-2 border-neutral-700`, the faint line shows that it can be clicked |
| Header button | `site-header.tsx` | `size-10 rounded-md bg-neutral-950 text-neutral-50 hover:bg-neutral-800` |
| Popover and menu | `hot-topics.tsx`, `weather-place-header.tsx` | `rounded-lg bg-neutral-900 p-1 shadow-xl shadow-black/40`, items `rounded-md px-2.5 py-2` |
| Chart | `exchange-rate-chart.tsx`, `temperature-curve.tsx` | 2px white line with the same white at 10% under it, and a text version for screen readers |

## Motion and accessibility

- Colors change with `transition-colors`. Popovers take `duration-100`, larger movements `duration-200` or `duration-300`.
- Anything that moves respects `prefers-reduced-motion`.
- Links and buttons have a focus outline by default. Controls and tabs use `focus-visible:ring-2 focus-visible:ring-ring/50`, and the search button an inset `ring-ring`.
- Meaning is never carried by color alone: there is always an icon, a sign or a label too.
- Decorative icons have `aria-hidden`, icon-only buttons have an `aria-label`.

## Exceptions

There are no others.

- The logo has its own sizes, weight and letter spacing.
- The low temperatures on a curve and the knob of a switch that is off are `bg-neutral-400`.
- The scrollbar is `neutral-600`.
- `components/ui` comes from shadcn. It uses semantic tokens such as `bg-primary`, which point to the same neutral scale.

## Checklist for a new part

1. Is there a shared component for it already?
2. Does it need a background at all? If it does, is it a panel, a control or something floating?
3. Does every text have a role from the type table?
4. Is every color on the lists above, with the right hover step?
5. Is it clear what can be clicked without hovering?
6. Do loading, empty and error states exist, in the right place?
7. Is it free of outer margin and padding, and is the gap under the header and above the footer still 24px?
8. Does it fit at 320px without scrolling the page sideways?
