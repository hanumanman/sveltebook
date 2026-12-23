export function makeEtag(body: string): string {
  let hash = 2166136261
  for (let index = 0; index < body.length; index += 1) {
    hash ^= body.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return `"${(hash >>> 0).toString(16)}-${body.length}"`
}

export function matchesIfNoneMatch(request: Request, etag: string): boolean {
  const header = request.headers.get('if-none-match')
  if (!header) return false

  return header.split(',').some((value) => {
    const token = value.trim()
    return token === '*' || token === etag || token === `W/${etag}`
  })
}
