import { setCurrentChapter } from '$lib/server/db/queries/inserts'
import { getChapter } from '$lib/server/db/queries/select'
import { error, fail } from '@sveltejs/kit'

import type { Actions, PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, parent }) => {
  const chapterId = parseInt(params.chapterId)
  const novelId = parseInt(params.novelId)
  if (isNaN(chapterId) || isNaN(novelId)) {
    error(404, { message: 'Invalid chapter or novel id' })
  }
  const chapter = await getChapter({ chapter_number: chapterId, novelID: novelId })

  if (!chapter) {
    return error(500, { message: 'Chapter not found' })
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
    const chapterNumber = parseInt(formData.get('chapterNumber') as string)
    const novelId = parseInt(event.params.novelId)

    if (isNaN(novelId) || isNaN(chapterNumber)) {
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
