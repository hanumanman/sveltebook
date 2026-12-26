import type { INovel } from '$lib/server/db/queries/select'
import fuzzy from 'fuzzy'

/**
 * Normalizes a string by:
 * 1. Applying Unicode normalization (NFD)
 * 2. Removing all diacritical marks (accents)
 * 3. Replacing special characters Đ/đ with D/d
 *
 * This is useful for string comparisons where accented characters
 * should match their non-accented counterparts.
 *
 * @param str - The string to normalize
 * @returns The normalized string without diacritical marks
 */
export function getNormalizedString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Đ/g, 'D')
    .replace(/đ/g, 'd')
}

export interface HighlightSegment {
  text: string
  match: boolean
}

const HIGHLIGHT_PRE = '\u0000'
const HIGHLIGHT_POST = '\u0001'

const options = {
  pre: HIGHLIGHT_PRE,
  post: HIGHLIGHT_POST
}

/**
 * Reads the matched character positions from the rendered string created by fuzzy.
 *
 * Fuzzy wraps every matched character in the pre and post markers. Walking the
 * rendered string reproduces which positions of the normalized string matched.
 */
function getMatchedPositions(rendered: string, normalized: string): boolean[] {
  const matched = new Array<boolean>(normalized.length).fill(false)
  let renderedIndex = 0

  for (let i = 0; i < normalized.length; i++) {
    if (rendered[renderedIndex] === HIGHLIGHT_PRE) {
      matched[i] = true
      renderedIndex += 1
    }

    renderedIndex += 1

    if (matched[i]) {
      renderedIndex += 1
    }
  }

  return matched
}

/**
 * Splits a string into safe highlight segments.
 *
 * Fuzzy matches run on the normalized string, so match positions are mapped back to
 * the original code points before building segments. This keeps Vietnamese diacritics
 * and every other original character in the displayed text.
 *
 * @param original - The original text to display
 * @param rendered - The normalized text with fuzzy highlight markers
 * @returns Ordered text segments with a flag that marks matched text
 */
export function getHighlightSegments(original: string, rendered: string): HighlightSegment[] {
  const codePoints = Array.from(original)
  const normalizedCodePoints = codePoints.map((codePoint) => getNormalizedString(codePoint))
  const normalized = normalizedCodePoints.join('')
  const matchedPositions = getMatchedPositions(rendered, normalized)

  const segments: HighlightSegment[] = []
  let normalizedIndex = 0
  let previousMatch = false

  codePoints.forEach((codePoint, codePointIndex) => {
    const normalizedCodePoint = normalizedCodePoints[codePointIndex]
    let isMatch = false

    if (normalizedCodePoint.length === 0) {
      // Combining marks stay attached to the preceding base character.
      isMatch = previousMatch
    } else {
      for (let offset = 0; offset < normalizedCodePoint.length; offset++) {
        if (matchedPositions[normalizedIndex + offset]) {
          isMatch = true
          break
        }
      }
      normalizedIndex += normalizedCodePoint.length
    }

    previousMatch = isMatch

    const lastSegment = segments[segments.length - 1]
    if (lastSegment && lastSegment.match === isMatch) {
      lastSegment.text += codePoint
    } else {
      segments.push({ text: codePoint, match: isMatch })
    }
  })

  return segments
}

interface INovelResult extends INovel {
  segments: HighlightSegment[]
  highlightName: boolean
}

interface ISearchArgs {
  searchTerm: string
  novels: INovel[]
}

/**
 * Searches for novels based on a search term.
 *
 * @param {Object} params - The parameters for the search.
 * @param {string} params.searchTerm - The term to search for in novel names and author names.
 * @param {Array<Object>} params.novels - The collection of novels to search through.
 * @returns {INovelResult[]} An array of novel results that match the search term either by name or by author,
 *                           with duplicates removed. Each result includes the original novel object,
 *                           highlight segments for display, and a flag indicating whether the match was
 *                           found in the name (true) or author (false).
 */
export function searchHomepage({ searchTerm, novels }: ISearchArgs): INovelResult[] {
  const nameResult = fuzzy.filter(getNormalizedString(searchTerm), novels, {
    ...options,
    extract: function (el): string {
      return getNormalizedString(el.novel_name)
    }
  })
  const authorResult = fuzzy.filter(getNormalizedString(searchTerm), novels, {
    ...options,
    extract: function (el): string {
      return getNormalizedString(el.novel_author)
    }
  })

  // Add explicit type annotation here
  const nameResults: INovelResult[] = nameResult.map((result) => ({
    ...result.original,
    segments: getHighlightSegments(result.original.novel_name, result.string),
    highlightName: true
  }))

  // Add explicit type annotation here
  const authorResults: INovelResult[] = authorResult.map((result) => ({
    ...result.original,
    segments: getHighlightSegments(result.original.novel_author, result.string),
    highlightName: false
  }))

  const combinedResults: INovelResult[] = [...nameResults, ...authorResults]

  // Break down complex operations to help TypeScript
  const novelIds: number[] = Array.from(new Set<number>(combinedResults.map((novel) => novel.id)))
  const uniqueResults: INovelResult[] = novelIds
    .map((id) => {
      const found = combinedResults.find((novel) => novel.id === id)
      return found
    })
    .filter((novel): novel is INovelResult => Boolean(novel))

  return uniqueResults
}
