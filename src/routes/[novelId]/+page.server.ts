import { getChaptersList } from '$lib/server/db/queries/select'
import { parsePositiveInt } from '$lib/utils'
import { error } from '@sveltejs/kit'

import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params }) => {
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    error(404, { message: 'Invalid novel id' })
  }

  return {
    chapters: getChaptersList(novelId, { limit: 20 }),
    oldestChapters: getChaptersList(novelId, { limit: 20, order: 'asc' })
  }
}
