export interface ChapterListItem {
  id: number
  chapter_name: string
  chapter_number: number
}

const cache = new Map<number, Promise<ChapterListItem[]>>()

export function fetchChapterList(novelId: number): Promise<ChapterListItem[]> {
  const existing = cache.get(novelId)
  if (existing) return existing

  const promise = fetch(`/api/novel/${novelId}/chapters`)
    .then(async (response) => {
      if (!response.ok) throw new Error('Failed to load chapters')
      return (await response.json()) as ChapterListItem[]
    })
    .catch((error: unknown) => {
      cache.delete(novelId)
      throw error
    })

  cache.set(novelId, promise)
  return promise
}

export function prefetchChapterList(novelId: number): void {
  if (cache.has(novelId)) return
  void fetchChapterList(novelId).catch(() => {})
}

export function invalidateChapterList(novelId: number): void {
  cache.delete(novelId)
}
