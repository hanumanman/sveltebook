import { getChaptersList } from '$lib/server/db/queries/select'
import { makeEtag, matchesIfNoneMatch } from '$lib/server/http'
import { parsePositiveInt } from '$lib/utils'
import { json } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

const CACHE_CONTROL = 'public, max-age=0, must-revalidate'

export const GET: RequestHandler = async ({ params, request }) => {
  const novelId = parsePositiveInt(params.novelId)
  if (novelId === null) {
    return json({ error: 'Invalid novel ID' }, { status: 400 })
  }

  try {
    const chapters = await getChaptersList(novelId)
    const body = JSON.stringify(chapters)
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
    return json({ error: 'Failed to fetch chapters' }, { status: 500 })
  }
}
