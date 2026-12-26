export const SITE_NAME = 'Blackbook'

export function resolveAbsoluteUrl(
  origin: string,
  value: string | null | undefined
): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined

  try {
    const resolved = new URL(trimmed, `${origin.replace(/\/+$/, '')}/`)
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return undefined
    return resolved.href
  } catch {
    return undefined
  }
}

export function buildCanonicalUrl(origin: string, pathname: string): string {
  const base = `${origin.replace(/\/+$/, '')}/`
  const path = pathname.replace(/^\/+/, '')
  return new URL(path, base).href
}

export function serializeJsonLd(data: unknown): string {
  const json = JSON.stringify(data) ?? 'null'
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export interface WebsiteJsonLdInput {
  name: string
  url: string
  description: string
}

export function buildWebsiteJsonLd(input: WebsiteJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: input.name,
    url: input.url,
    description: input.description
  }
}

export interface BookJsonLdInput {
  name: string
  author: string
  description: string
  url: string
  genres?: string[]
  imageUrl?: string
  inLanguage?: string
}

export function buildBookJsonLd(input: BookJsonLdInput) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: input.name,
    author: { '@type': 'Person', name: input.author },
    description: input.description,
    url: input.url
  }

  if (input.genres && input.genres.length > 0) {
    data.genre = input.genres.length === 1 ? input.genres[0] : input.genres
  }
  if (input.imageUrl) data.image = input.imageUrl
  if (input.inLanguage) data.inLanguage = input.inLanguage

  return data
}

export interface ChapterJsonLdInput {
  name: string
  description?: string
  chapterNumber: number
  url: string
  novel: {
    name: string
    author: string
    url: string
    imageUrl?: string
  }
  author?: string
  imageUrl?: string
  inLanguage?: string
}

export function buildChapterJsonLd(input: ChapterJsonLdInput) {
  const novel: Record<string, unknown> = {
    '@type': 'Book',
    name: input.novel.name,
    author: { '@type': 'Person', name: input.novel.author },
    url: input.novel.url
  }
  if (input.novel.imageUrl) novel.image = input.novel.imageUrl

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Chapter',
    name: input.name,
    position: input.chapterNumber,
    url: input.url,
    isPartOf: novel
  }

  if (input.description) data.description = input.description
  if (input.author) data.author = { '@type': 'Person', name: input.author }
  if (input.imageUrl) data.image = input.imageUrl
  if (input.inLanguage) data.inLanguage = input.inLanguage

  return data
}
