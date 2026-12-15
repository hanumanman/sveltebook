import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Converts a plain text string into an array of paragraphs.
 *
 * This function splits the input text by double newlines ('\n\n'),
 * which is a common way to denote paragraph breaks in plain text.
 * Empty paragraphs are filtered out from the result.
 *
 * @param content - The plain text string to be split into paragraphs
 * @returns An array of non-empty paragraph strings
 *
 * @example
 * ```
 * const text = "First paragraph.\n\nSecond paragraph.\n\n\n\nThird paragraph.";
 * const paragraphs = plainContentToParagraphs(text);
 * // Returns: ["First paragraph.", "Second paragraph.", "Third paragraph."]
 * ```
 */
export function plainContentToParagraphs(content: string): string[] {
  return content.split('\n\n').filter(Boolean)
}

const MAX_UTTERANCE_LENGTH = 220

function splitLongSentence(sentence: string): string[] {
  if (sentence.length <= MAX_UTTERANCE_LENGTH) return [sentence]

  const pieces: string[] = []
  let current = ''

  for (const part of sentence.split(/(?<=[,;:])\s+/)) {
    if (part.length > MAX_UTTERANCE_LENGTH) {
      if (current) {
        pieces.push(current)
        current = ''
      }

      let chunk = ''
      for (const word of part.split(/\s+/)) {
        if (chunk && chunk.length + word.length + 1 > MAX_UTTERANCE_LENGTH) {
          pieces.push(chunk)
          chunk = word
        } else {
          chunk = chunk ? `${chunk} ${word}` : word
        }
      }
      if (chunk) pieces.push(chunk)
      continue
    }

    if (current && current.length + part.length + 1 > MAX_UTTERANCE_LENGTH) {
      pieces.push(current)
      current = part
    } else {
      current = current ? `${current} ${part}` : part
    }
  }

  if (current) pieces.push(current)
  return pieces
}

export function plainContentToSentences(content: string): string[] {
  const paragraphs = content
    .split(/\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  return paragraphs
    .flatMap((paragraph) => paragraph.split(/(?<=[.!?…])\s+/))
    .flatMap(splitLongSentence)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

export function readingPercent(value: number, max: number): number {
  if (max <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((value / max) * 100)))
}

export function scrollPage(pos: 'top' | 'bottom') {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: pos === 'top' ? 0 : document.body.scrollHeight,
    behavior: reduceMotion ? 'auto' : 'smooth'
  })
}

/**
 * Utility function to conditionally join CSS class names together.
 *
 * This function combines the functionality of `clsx` and `twMerge` to efficiently
 * merge multiple class value inputs. It first processes the inputs with `clsx`
 * to handle conditional classes, then applies `twMerge` to properly handle
 * Tailwind CSS class conflicts.
 *
 * @param inputs - An array of class values which can be strings, objects, arrays, etc.
 * @returns A string of merged class names with conflicts resolved
 *
 * @example
 * ```typescript
 * // Basic usage
 * cn('px-2', 'py-1', 'bg-red-500');  // 'px-2 py-1 bg-red-500'
 *
 * // With conditional classes
 * cn('btn', { 'btn-primary': isPrimary, 'btn-secondary': !isPrimary });
 *
 * // With conflicting Tailwind classes
 * cn('px-2', 'px-4');  // 'px-4' (the later class wins)
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
