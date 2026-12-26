import { getAllNovels, getChaptersList } from '$lib/server/db/queries/select'

import type { RequestHandler } from './$types'

const CACHE_CONTROL = 'public, max-age=3600'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildSitemap(urls: string[]): string {
  const entries = urls.map((loc) => `  <url><loc>${escapeXml(loc)}</loc></url>`)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>'
  ].join('\n')
}

export const GET: RequestHandler = async ({ url }) => {
  const origin = url.origin
  const urls = [`${origin}/`]

  try {
    const novels = await getAllNovels()
    const chapterLists = await Promise.all(
      novels.map((novel) => getChaptersList(novel.id, { order: 'asc' }))
    )
    novels.forEach((novel, index) => {
      urls.push(`${origin}/${novel.id}`)
      for (const chapter of chapterLists[index] ?? []) {
        urls.push(`${origin}/${novel.id}/${chapter.chapter_number}`)
      }
    })
  } catch (error) {
    console.error('Failed to build sitemap from database:', error)
  }

  return new Response(buildSitemap(urls), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': CACHE_CONTROL
    }
  })
}
