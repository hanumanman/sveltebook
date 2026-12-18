import {
  restoreReadRange,
  setChapterRead,
  setCurrentChapter,
  setRangeRead
} from '$lib/server/db/queries/inserts'
import { json } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

function readInteger(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) ? value : null
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Could not save progress. Try again.'
}

function errorStatus(message: string) {
  if (message.includes('Sign in')) return 401
  if (message.includes('not found')) return 404
  if (message.includes('Invalid')) return 400
  return 500
}

export const POST: RequestHandler = async ({ params, locals, request }) => {
  const novelId = parseInt(params.novelId)
  if (isNaN(novelId)) {
    return json({ error: 'Invalid novel ID.' }, { status: 400 })
  }

  const userId = locals.user?.id
  if (!userId) {
    return json({ error: 'Sign in to save progress.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch (_error) {
    return json({ error: 'Invalid request.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || !('action' in body)) {
    return json({ error: 'Invalid request.' }, { status: 400 })
  }

  const payload = body as Record<string, unknown>
  const action = payload.action

  try {
    if (action === 'set-current') {
      const chapterNumber = readInteger(payload.chapterNumber)
      if (chapterNumber === null) {
        return json({ error: 'Invalid chapter number.' }, { status: 400 })
      }
      await setCurrentChapter(userId, novelId, chapterNumber)
      return json({ ok: true })
    }

    if (action === 'set-read') {
      const chapterNumber = readInteger(payload.chapterNumber)
      const isRead = payload.isRead
      if (chapterNumber === null || typeof isRead !== 'boolean') {
        return json({ error: 'Invalid read request.' }, { status: 400 })
      }
      await setChapterRead(userId, novelId, chapterNumber, isRead)
      return json({ ok: true })
    }

    if (action === 'set-range') {
      const from = readInteger(payload.from)
      const to = readInteger(payload.to)
      const isRead = payload.isRead
      if (from === null || to === null || typeof isRead !== 'boolean') {
        return json({ error: 'Invalid range request.' }, { status: 400 })
      }
      const previousReadNumbers = await setRangeRead(userId, novelId, from, to, isRead)
      return json({ previousReadNumbers })
    }

    if (action === 'restore-range') {
      const from = readInteger(payload.from)
      const to = readInteger(payload.to)
      const previousReadNumbers = payload.previousReadNumbers
      if (
        from === null ||
        to === null ||
        !Array.isArray(previousReadNumbers) ||
        !previousReadNumbers.every((value) => readInteger(value) !== null)
      ) {
        return json({ error: 'Invalid undo request.' }, { status: 400 })
      }
      await restoreReadRange(userId, novelId, from, to, previousReadNumbers as number[])
      return json({ ok: true })
    }

    return json({ error: 'Unknown progress action.' }, { status: 400 })
  } catch (error) {
    console.error(error)
    const message = errorMessage(error)
    return json({ error: message }, { status: errorStatus(message) })
  }
}
