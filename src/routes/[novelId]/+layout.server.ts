import { getNovelFromId, getProgress, getReadChapterNumbers } from '$lib/server/db/queries/select'
import { parsePositiveInt } from '$lib/utils'
import { error } from '@sveltejs/kit'

import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = async ({ params, locals }) => {
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    error(404, { message: 'Invalid novel id' })
  }

  const userId = locals.user?.id

  return {
    novel: await getNovelFromId(novelId),
    progress: userId ? getProgress(novelId, userId) : Promise.resolve(null),
    readChapterNumbers: userId
      ? getReadChapterNumbers(userId, novelId)
      : Promise.resolve<number[]>([])
  }
}
