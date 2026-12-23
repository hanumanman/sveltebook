import { setCurrentChapter } from '$lib/server/db/queries/inserts'
import { getChapter } from '$lib/server/db/queries/select'
import { parsePositiveInt } from '$lib/utils'
import { error, fail } from '@sveltejs/kit'

import type { Actions, PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, parent }) => {
  const chapterId = parsePositiveInt(params.chapterId)
  const novelId = parsePositiveInt(params.novelId)
  if (chapterId === null || novelId === null) {
    error(404, { message: 'Invalid chapter or novel id' })
  }
  const chapter = await getChapter({ chapter_number: chapterId, novelID: novelId })

  if (!chapter) {
    error(404, { message: 'Chapter not found' })
  }

  const {
    novel: { chapter_count },
    progress
  } = await parent()

  return {
    chapter,
    chapter_count,
    progress
  }
}

export const actions: Actions = {
  progress: async (event) => {
    const userId = event.locals.user?.id
    if (!userId) {
      return fail(401, { message: 'Sign in to save progress.' })
    }

    const formData = await event.request.formData()
    const chapterNumberValue = formData.get('chapterNumber')
    const chapterNumber =
      typeof chapterNumberValue === 'string' ? parsePositiveInt(chapterNumberValue) : null
    const novelId = parsePositiveInt(event.params.novelId)

    if (novelId === null || chapterNumber === null) {
      return fail(400, { message: 'Invalid chapter.' })
    }

    try {
      await setCurrentChapter(userId, novelId, chapterNumber)
      return { success: true }
    } catch (saveError) {
      console.error(saveError)
      const notFound = saveError instanceof Error && saveError.message.includes('not found')
      return fail(notFound ? 404 : 500, {
        message: notFound ? 'Chapter not found.' : 'Could not save progress. Try again.'
      })
    }
  }
}
