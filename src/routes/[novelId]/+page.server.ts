import { getChaptersList } from '$lib/server/db/queries/select'
import { parsePositiveInt } from '$lib/utils'
import { error } from '@sveltejs/kit'

import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ parent, params }) => {
  const { novel, progress } = await parent()
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    error(404, { message: 'Invalid novel id' })
  }

  const [chapters, oldestChapters] = await Promise.all([
    getChaptersList(novelId, { limit: 20 }),
    getChaptersList(novelId, { limit: 20, order: 'asc' })
  ])

  return {
    novel,
    progress,
    chapters,
    oldestChapters
  }
}
