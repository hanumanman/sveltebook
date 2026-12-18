export interface BulkUndo {
  from: number
  to: number
  isRead: boolean
  previousReadNumbers: number[]
}

export const SAVE_ERROR = 'Could not save progress. Try again.'

async function postProgress(novelId: number, payload: Record<string, unknown>) {
  let response: Response
  try {
    response = await fetch(`/api/novel/${novelId}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } catch (error) {
    console.error('Failed to save progress:', error)
    throw new Error(SAVE_ERROR)
  }

  let body: unknown = null
  try {
    body = await response.json()
  } catch (_error) {
    body = null
  }

  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : SAVE_ERROR
    throw new Error(message)
  }

  return body
}

export async function saveCurrentChapter(novelId: number, chapterNumber: number) {
  await postProgress(novelId, { action: 'set-current', chapterNumber })
}

export async function saveChapterRead(novelId: number, chapterNumber: number, isRead: boolean) {
  await postProgress(novelId, { action: 'set-read', chapterNumber, isRead })
}

export async function saveRangeRead(
  novelId: number,
  from: number,
  to: number,
  isRead: boolean
): Promise<number[]> {
  const body = await postProgress(novelId, { action: 'set-range', from, to, isRead })
  if (
    !body ||
    typeof body !== 'object' ||
    !('previousReadNumbers' in body) ||
    !Array.isArray(body.previousReadNumbers)
  ) {
    throw new Error(SAVE_ERROR)
  }
  return body.previousReadNumbers.filter(
    (number): number is number => typeof number === 'number' && Number.isInteger(number)
  )
}

export async function restoreReadRange(
  novelId: number,
  from: number,
  to: number,
  previousReadNumbers: number[]
) {
  await postProgress(novelId, {
    action: 'restore-range',
    from,
    to,
    previousReadNumbers
  })
}
