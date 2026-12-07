import type { ReactNode } from 'react'

interface HighlightedTextProps {
  text: string
  search: string
}

function hasAccents(value: string) {
  return /\p{M}/u.test(value.normalize('NFD'))
}

// Compares like the search on the server: "orban" marks "Orbán", but typed accents are meant,
// so "orbán" does not mark "elsősorban".
function fold(value: string, ignoresAccents: boolean) {
  const letters = ignoresAccents ? value.normalize('NFD').replace(/\p{M}/gu, '') : value

  return letters.toLowerCase()
}

// The start and end of each match in the original text.
function findMatches(text: string, search: string): [number, number][] {
  const ignoresAccents = !hasAccents(search)
  const query = fold(search.trim(), ignoresAccents)

  if (!query) {
    return []
  }

  let folded = ''
  // Where each unit of the folded text comes from in the original one.
  const origins: number[] = []
  let index = 0

  for (const character of text) {
    const foldedCharacter = fold(character, ignoresAccents)

    folded += foldedCharacter
    origins.push(...Array<number>(foldedCharacter.length).fill(index))
    index += character.length
  }

  // A match ends where the next folded unit starts, so it keeps the combining accents of its last letter.
  origins.push(text.length)

  const matches: [number, number][] = []
  let start = folded.indexOf(query)

  while (start !== -1) {
    const end = start + query.length

    matches.push([origins[start], origins[end]])
    start = folded.indexOf(query, end)
  }

  return matches
}

export function HighlightedText({ text, search }: HighlightedTextProps) {
  const matches = findMatches(text, search)

  if (matches.length === 0) {
    return text
  }

  const parts: ReactNode[] = []
  let position = 0

  for (const [start, end] of matches) {
    parts.push(
      text.slice(position, start),
      <mark key={start} className="rounded-sm bg-amber-300 text-neutral-950">
        {text.slice(start, end)}
      </mark>,
    )
    position = end
  }

  parts.push(text.slice(position))

  return parts
}
