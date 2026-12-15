const CACHE = 'west-barber-shell-1'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.endsWith('/sw.js')) return
  event.respondWith(networkFirst(request))
})

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const fresh = await fetch(request, { cache: 'no-store' })
    if (fresh.ok && fresh.type === 'basic') cache.put(request, fresh.clone()).catch(() => {})
    return fresh
  } catch {
    const cached = await cache.match(request)
    if (cached) return cached
    return new Response('', { status: 503 })
  }
}
