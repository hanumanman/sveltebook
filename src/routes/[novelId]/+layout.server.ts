import { getNovelFromId, getProgress, getReadChapterNumbers } from '$lib/server/db/queries/select'
import { parsePositiveInt } from '$lib/utils'
import { error } from '@sveltejs/kit'

import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = async ({ params, locals }) => {
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    error(404, { message: 'Invalid novel id' })
  }

  const novel = await getNovelFromId(novelId)
  if (!novel) {
    error(404, { message: 'Novel not found' })
  }

  const userId = locals.user?.id
  const progressPromise = userId ? getProgress(novelId, userId) : Promise.resolve(null)
  const readChapterNumbersPromise = userId
    ? getReadChapterNumbers(userId, novelId)
    : Promise.resolve<number[]>([])

  const [progress, readChapterNumbers] = await Promise.all([
    progressPromise,
    readChapterNumbersPromise
  ])

  return { novel, progress, readChapterNumbers }
}
