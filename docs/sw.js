const CACHE = 'west-barber-shell-24'

const alerts = new Map()
let pendingAlert = null

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request('./', { cache: 'reload' })).catch(() => {}))
      .then(() => self.skipWaiting()),
  )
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
  const tag = note.tag || 'booking'
  const customer = note.data?.audience === 'customer' || note.data?.screen === 'appointments' || note.data?.screen === 'notice'
  const options = {
    body: note.body || '',
    icon: note.icon || `${scope}logo.png`,
    badge: `${scope}logo.png`,
    lang: 'he',
    dir: 'rtl',
    tag,
    renotify: true,
    silent: false,
    vibrate: [180, 80, 180],
    data: { url: note.navigate || scope, booking: note.data || null },
  }
  event.waitUntil((async () => {
    if (note.data?.id) alerts.set(note.data.id, note.data)
    if (!customer) pendingAlert = note.data || null
    try {
      await self.registration.showNotification(title, options)
    } catch {
      await self.registration.showNotification(title, {
        body: options.body,
        icon: options.icon,
        tag,
        data: options.data,
      })
    }
    if (customer) return
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of clients) client.postMessage({ type: 'booking', booking: note.data || null })
  })())
})

function alertUrl(raw) {
  const url = new URL(raw || self.registration.scope, self.registration.scope)
  const from = url.searchParams.get('from')
  if (from === 'appointments' || from === 'notice') return url.href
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
      const notice = booking?.screen === 'notice' || url.includes('from=notice')
      const customer = booking?.audience === 'customer' || booking?.screen === 'appointments' || url.includes('from=appointments')
      const message = notice
        ? { type: 'open-screen', screen: 'notice', id: booking?.id || '', text: booking?.text || '' }
        : customer
          ? { type: 'open-screen', screen: 'appointments' }
          : { type: 'open-alert', booking }
      if (open) {
        open.postMessage(message)
        return open.focus()
      }
      const opened = await self.clients.openWindow(url)
      if (opened) opened.postMessage(message)
    }),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'pull-alert') return
  const booking = (event.data.id && alerts.get(event.data.id)) || pendingAlert
  event.source?.postMessage({ type: 'open-alert', booking: booking || null })
})

const STATIC = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|wav|mp3|js|css)$/i

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.endsWith('/sw.js')) return
  const opening = request.mode === 'navigate' || request.destination === 'document'
  if (opening || STATIC.test(url.pathname)) {
    event.respondWith(openFast(request))
    return
  }
  event.respondWith(networkFirst(request))
})

async function openFast(request) {
  const cache = await caches.open(CACHE)
  const opening = request.mode === 'navigate' || request.destination === 'document'
  const cached = opening ? await cache.match(request, { ignoreSearch: true }) : await cache.match(request)
  const refresh = fetch(request, { cache: 'no-store' })
    .then((fresh) => {
      if (fresh.ok && fresh.type === 'basic') cache.put(request, fresh.clone()).catch(() => {})
      return fresh
    })
    .catch(() => cached)
  if (cached) return cached
  const fresh = await refresh
  if (fresh) return fresh
  if (!opening) return new Response('', { status: 503 })
  return new Response('<!doctype html><meta name="color-scheme" content="dark"><body style="margin:0;background:#080808"></body>', {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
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
