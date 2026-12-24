import { build, files, version } from '$service-worker'

const sw = self as unknown as ServiceWorkerGlobalScope

const CACHE_PREFIX = 'blackbook-'
const CACHE_NAME = `${CACHE_PREFIX}${version}`
const CONTENT_CACHE_NAME = 'blackbook-content-v1'
const MAX_CONTENT_CACHE_ENTRIES = 20
const OFFLINE_URL = '/offline.html'
// Apple startup images are only used by iOS during launch, before the service
// worker runs. Do not precache them.
const PRECACHE = new Set(
  [...build, ...files, OFFLINE_URL].filter((path) => !path.startsWith('/apple-splash-'))
)

const CHAPTER_CONTENT_PATH = /^\/api\/novel\/(\d+)\/chapters\/(\d+)$/
const NETWORK_ONLY_PREFIXES = ['/api/', '/login', '/logout']

function isNetworkOnly(pathname: string): boolean {
  return NETWORK_ONLY_PREFIXES.some(
    (prefix) =>
      pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`)
  )
}

async function handleNavigation(request: Request): Promise<Response> {
  try {
    return await fetch(request)
  } catch {
    const cache = await caches.open(CACHE_NAME)
    return (await cache.match(OFFLINE_URL)) ?? Response.error()
  }
}

async function cacheFirst(request: Request, pathname: string): Promise<Response> {
  const cache = await caches.open(CACHE_NAME)
  const cached = await cache.match(pathname)
  if (cached) return cached

  const response = await fetch(request)
  if (response.ok && response.type === 'basic') {
    await cache.put(pathname, response.clone())
  }
  return response
}

function offlineJsonResponse(status: number, message: string): Response {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

async function trimContentCache(cache: Cache): Promise<void> {
  const keys = await cache.keys()
  while (keys.length > MAX_CONTENT_CACHE_ENTRIES) {
    const oldest = keys.shift()
    if (!oldest) break
    await cache.delete(oldest)
  }
}

async function matchCachedChapter(pathname: string): Promise<Response | undefined> {
  try {
    const cache = await caches.open(CONTENT_CACHE_NAME)
    return await cache.match(new URL(pathname, sw.location.origin).href)
  } catch {
    return undefined
  }
}

async function handleChapterContent(request: Request, pathname: string): Promise<Response> {
  let response: Response
  try {
    response = await fetch(request)
  } catch {
    const cached = await matchCachedChapter(pathname)
    if (cached) return cached
    return offlineJsonResponse(503, 'Chapter content is not available offline.')
  }

  if (response.ok && response.type === 'basic') {
    try {
      const cache = await caches.open(CONTENT_CACHE_NAME)
      const url = new URL(pathname, sw.location.origin).href
      await cache.delete(url)
      await cache.put(url, response.clone())
      await trimContentCache(cache)
    } catch {
      // Cache writes are best effort. Return the network response.
    }
  }

  return response
}

sw.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([...PRECACHE])))
})

sw.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data && typeof event.data === 'object' && event.data.type === 'SKIP_WAITING') {
    event.waitUntil(sw.skipWaiting())
  }
})

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME && key !== CONTENT_CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => sw.clients.claim())
  )
})

sw.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== sw.location.origin) return

  // SSR pages depend on the session cookie. Read them from the network and
  // never cache private HTML. Serve the offline shell only when the network fails.
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }

  if (CHAPTER_CONTENT_PATH.test(url.pathname)) {
    event.respondWith(handleChapterContent(request, url.pathname))
    return
  }

  if (isNetworkOnly(url.pathname)) return

  if (PRECACHE.has(url.pathname)) {
    event.respondWith(cacheFirst(request, url.pathname))
  }
})
