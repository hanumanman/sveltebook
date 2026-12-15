import { getAllNovels, getChaptersList, getUserProgress } from '$lib/server/db/queries/select'

import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals }) => {
  const novels = await getAllNovels()

  const [progress, latestChapters] = await Promise.all([
    locals.user ? getUserProgress(locals.user.id) : Promise.resolve([]),
    novels[0] ? getChaptersList(novels[0].id).then((chapters) => chapters.slice(0, 3)) : []
  ])

  return { novels, progress, latestChapters }
}
