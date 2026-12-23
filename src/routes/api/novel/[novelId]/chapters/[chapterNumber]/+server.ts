import { getChapter } from '$lib/server/db/queries/select'
import { makeEtag, matchesIfNoneMatch } from '$lib/server/http'
import { parsePositiveInt } from '$lib/utils'
import { json } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

const CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=300'

export const GET: RequestHandler = async ({ params, request }) => {
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    return json({ error: 'Invalid novel ID.' }, { status: 400 })
  }

  const chapterNumber = parsePositiveInt(params.chapterNumber)
  if (chapterNumber === null) {
    return json({ error: 'Invalid chapter number.' }, { status: 400 })
  }

  try {
    const chapter = await getChapter({ novelID: novelId, chapter_number: chapterNumber })
    if (!chapter) {
      return json({ error: 'Chapter not found.' }, { status: 404 })
    }

    const body = JSON.stringify({
      chapter_number: chapter.chapter_number,
      chapter_name: chapter.chapter_name,
      chapter_content: chapter.chapter_content
    })
    const etag = makeEtag(body)
    const headers = {
      'Cache-Control': CACHE_CONTROL,
      ETag: etag
    }

    if (matchesIfNoneMatch(request, etag)) {
      return new Response(null, { status: 304, headers })
    }

    return new Response(body, {
      status: 200,
      headers: {
        ...headers,
        'Content-Type': 'application/json'
      }
    })
  } catch (e) {
    console.error(e)
    return json({ error: 'Failed to fetch chapter.' }, { status: 500 })
  }
}
