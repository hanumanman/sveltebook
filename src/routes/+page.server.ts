import { getAllNovels, getChaptersList, getUserProgress } from '$lib/server/db/queries/select'

import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals }) => {
  const userId = locals.user?.id ?? null

  const content = (async () => {
    const novels = await getAllNovels()

    const [progress, latestChapters] = await Promise.all([
      userId ? getUserProgress(userId) : Promise.resolve([]),
      novels[0] ? getChaptersList(novels[0].id, { limit: 3 }) : Promise.resolve([])
    ])

    return { novels, progress, latestChapters }
  })()

  return { content }
}
