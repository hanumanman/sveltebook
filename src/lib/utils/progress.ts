export interface BulkUndo {
  from: number
  to: number
  isRead: boolean
  previousReadNumbers: number[]
}

export const SAVE_ERROR = 'Could not save progress. Try again.'

interface ChapterReadQueueOptions<T> {
  save: (chapterNumber: number, isRead: boolean) => Promise<void>
  onPendingChange: (pending: boolean) => void
  onRollback: (chapterNumber: number, isRead: boolean) => void
  onSaved?: (context: T) => void
  onError?: (context: T) => void
}

interface ChapterReadQueueState<T> {
  saved: boolean
  desired: boolean
  running: boolean
  context: T | undefined
}

export function createChapterReadQueue<T = undefined>({
  save,
  onPendingChange,
  onRollback,
  onSaved,
  onError
}: ChapterReadQueueOptions<T>) {
  const states = new Map<number, ChapterReadQueueState<T>>()
  let idleWaiters: Array<() => void> = []

  function resolveIdle() {
    if (states.size > 0) return
    for (const resolve of idleWaiters) resolve()
    idleWaiters = []
  }

  function toggle(chapterNumber: number, isRead: boolean, currentIsRead: boolean, context?: T) {
    if (isRead === currentIsRead) return

    let state = states.get(chapterNumber)
    if (!state) {
      state = { saved: currentIsRead, desired: isRead, running: false, context }
      states.set(chapterNumber, state)
      onPendingChange(true)
    } else {
      state.desired = isRead
      state.context = context
    }

    if (state.running) return
    state.running = true

    void (async () => {
      try {
        while (state.desired !== state.saved) {
          const target = state.desired
          try {
            await save(chapterNumber, target)
            state.saved = target
            onSaved?.(state.context as T)
          } catch (error) {
            console.error('Failed to save chapter progress:', error)
            if (state.desired === target) {
              onRollback(chapterNumber, state.saved)
              onError?.(state.context as T)
              break
            }
          }
        }
      } finally {
        state.running = false
        states.delete(chapterNumber)
        if (states.size === 0) onPendingChange(false)
        resolveIdle()
      }
    })()
  }

  function whenIdle() {
    if (states.size === 0) return Promise.resolve()
    return new Promise<void>((resolve) => {
      idleWaiters.push(resolve)
    })
  }

  return { toggle, whenIdle }
}

async function postProgress(novelId: number, payload: Record<string, unknown>) {
  let response: Response
  try {
    response = await fetch(`/api/novel/${novelId}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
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
