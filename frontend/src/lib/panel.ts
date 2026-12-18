// A part of a page on a slightly darker background, the color of the track of the segmented controls.
// It is mixed into the page background instead of laid over it, and set as the background token, so everything inside
// that blends into the background follows it: the fading edges, the rings of the dots and the date band of the chart.
// min-w-0 lets a panel shrink below its content, so wide content scrolls inside it and a drawn chart follows the width.
export const panelClassName = 'min-w-0 rounded-md bg-background p-4 [--background:color-mix(in_oklab,var(--color-neutral-900)_35%,var(--color-neutral-800))] sm:p-6'
