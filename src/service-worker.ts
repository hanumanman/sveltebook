import { build, files, version } from '$service-worker'

const sw = self as unknown as ServiceWorkerGlobalScope

const CACHE_PREFIX = 'blackbook-'
const CACHE_NAME = `${CACHE_PREFIX}${version}`
const OFFLINE_URL = '/offline.html'
// Apple startup images are only used by iOS during launch, before the service
// worker runs. Do not precache them.
const PRECACHE = new Set([...build, ...files].filter((path) => !path.startsWith('/apple-splash-')))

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

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll([...PRECACHE]))
      .then(() => sw.skipWaiting())
  )
})

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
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

  if (isNetworkOnly(url.pathname)) return

  if (PRECACHE.has(url.pathname)) {
    event.respondWith(cacheFirst(request, url.pathname))
  }
})
