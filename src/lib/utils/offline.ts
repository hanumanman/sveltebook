export const CHAPTER_CONTENT_CACHE = 'blackbook-content-v1'
export const MAX_OFFLINE_CHAPTERS = 20

export interface ChapterContent {
  chapter_number: number
  chapter_name: string
  chapter_content: string
}

export function chapterContentUrl(novelId: number, chapterNumber: number): string {
  return `/api/novel/${novelId}/chapters/${chapterNumber}`
}

export async function trimChapterContentCache(cache: Cache): Promise<void> {
  const keys = [...(await cache.keys())]
  while (keys.length > MAX_OFFLINE_CHAPTERS) {
    const oldest = keys.shift()
    if (!oldest) break
    await cache.delete(oldest)
  }
}

export async function cacheChapterContent(novelId: number, chapter: ChapterContent): Promise<void> {
  if (typeof caches === 'undefined') return
  try {
    const cache = await caches.open(CHAPTER_CONTENT_CACHE)
    const url = chapterContentUrl(novelId, chapter.chapter_number)
    await cache.put(
      url,
      new Response(JSON.stringify(chapter), {
        headers: { 'Content-Type': 'application/json' }
      })
    )
    await trimChapterContentCache(cache)
  } catch {
    // Offline cache writes are best effort.
  }
}
