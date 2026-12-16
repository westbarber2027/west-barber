const CACHE = 'west-barber-shell-15'

const alerts = new Map()
let pendingAlert = null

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

self.addEventListener('push', (event) => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch {
    payload = {}
  }
  const note = payload.notification?.title ? payload.notification : payload
  const title = note.title || 'תור חדש'
  const scope = self.registration.scope
  event.waitUntil(
    self.registration.showNotification(title, {
      body: note.body || '',
      icon: note.icon || `${scope}logo.png`,
      badge: `${scope}logo.png`,
      lang: 'he',
      dir: 'rtl',
      tag: note.tag || 'booking',
      data: { url: note.navigate || scope, booking: note.data || null },
    }).then(() => {
      if (note.data?.id) alerts.set(note.data.id, note.data)
      pendingAlert = note.data || null
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        for (const client of clients) client.postMessage({ type: 'booking', booking: note.data || null })
      })
    }),
  )
})

function alertUrl(raw) {
  const url = new URL(raw || self.registration.scope, self.registration.scope)
  url.searchParams.set('from', 'alert')
  if (!url.searchParams.get('id') && pendingAlert?.id) url.searchParams.set('id', pendingAlert.id)
  return url.href
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const booking = event.notification.data?.booking || null
  if (booking?.id) alerts.set(booking.id, booking)
  pendingAlert = booking
  const url = alertUrl(event.notification.data?.url)
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clients) => {
      const open = clients.find((client) => 'focus' in client)
      if (open) {
        open.postMessage({ type: 'open-alert', booking })
        return open.focus()
      }
      const opened = await self.clients.openWindow(url)
      if (opened) opened.postMessage({ type: 'open-alert', booking })
    }),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'pull-alert') return
  const booking = (event.data.id && alerts.get(event.data.id)) || pendingAlert
  event.source?.postMessage({ type: 'open-alert', booking: booking || null })
})

const STATIC = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|wav|mp3)$/i

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.endsWith('/sw.js')) return
  if (STATIC.test(url.pathname)) {
    event.respondWith(fromCache(request))
    return
  }
  event.respondWith(networkFirst(request))
})

async function fromCache(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)
  const refresh = fetch(request)
    .then((fresh) => {
      if (fresh.ok && fresh.type === 'basic') cache.put(request, fresh.clone()).catch(() => {})
      return fresh
    })
    .catch(() => cached)
  return cached || refresh
}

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
