const CACHE = 'west-barber-shell-49'
const NOTICE_CACHE = 'west-barber-notice'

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
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== NOTICE_CACHE).map((key) => caches.delete(key))))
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
  if (from === 'appointments' || from === 'notice' || from === 'waiting') return url.href
  url.searchParams.set('from', 'alert')
  if (!url.searchParams.get('id') && pendingAlert?.id) url.searchParams.set('id', pendingAlert.id)
  return url.href
}

function noticeRequest() {
  return new Request(new URL('notice-pending.json', self.registration.scope).href)
}

async function savePendingNotice(notice) {
  const cache = await caches.open(NOTICE_CACHE)
  await cache.put(noticeRequest(), new Response(JSON.stringify(notice), { headers: { 'content-type': 'application/json' } }))
}

async function takePendingNotice() {
  const cache = await caches.open(NOTICE_CACHE)
  const cached = await cache.match(noticeRequest())
  if (!cached) return null
  await cache.delete(noticeRequest())
  try {
    return await cached.json()
  } catch {
    return null
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const booking = event.notification.data?.booking || null
  if (booking?.id) alerts.set(booking.id, booking)
  const url = alertUrl(event.notification.data?.url)
  const text = String(booking?.text || event.notification.body || '').trim()
  const notice = booking?.screen === 'notice' || url.includes('from=notice') || event.notification.title === 'הודעה מ-WEST BARBER'
  if (notice) {
    const message = { type: 'open-screen', screen: 'notice', id: booking?.id || '', text }
    const target = new URL(self.registration.scope)
    target.searchParams.set('from', 'notice')
    if (booking?.id) target.searchParams.set('id', booking.id)
    event.waitUntil((async () => {
      if (text) await savePendingNotice({ id: message.id, text })
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const open = clients.find((client) => 'focus' in client)
      if (open) {
        open.postMessage(message)
        return open.focus()
      }
      const opened = await self.clients.openWindow(target.href)
      if (opened) opened.postMessage(message)
    })())
    return
  }
  pendingAlert = booking
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clients) => {
      const open = clients.find((client) => 'focus' in client)
      const waiting = booking?.screen === 'waiting' || url.includes('from=waiting')
      const customer = booking?.audience === 'customer' || booking?.screen === 'appointments' || url.includes('from=appointments')
      const message = waiting ? { type: 'open-screen', screen: 'waiting' } : customer ? { type: 'open-screen', screen: 'appointments' } : { type: 'open-alert', booking }
      const target = waiting ? (() => { const next = new URL(self.registration.scope); next.searchParams.set('from', 'waiting'); return next.href })() : url
      if (open) {
        open.postMessage(message)
        return open.focus()
      }
      const opened = await self.clients.openWindow(target)
      if (opened) opened.postMessage(message)
    }),
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'notice-seen') {
    event.waitUntil(caches.open(NOTICE_CACHE).then((cache) => cache.delete(noticeRequest())))
    return
  }
  if (event.data?.type === 'pull-notice') {
    event.waitUntil((async () => {
      const notice = await takePendingNotice()
      if (!notice?.text) return
      event.source?.postMessage({ type: 'open-screen', screen: 'notice', id: notice.id || '', text: notice.text })
    })())
    return
  }
  if (event.data?.type !== 'pull-alert') return
  const booking = (event.data.id && alerts.get(event.data.id)) || pendingAlert
  event.source?.postMessage({ type: 'open-alert', booking: booking || null })
})

const STATIC = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|wav|mp3|mp4|js|css|frames)$/i

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.endsWith('/sw.js')) return
  if (request.headers.has('range') || /\.(?:mp4|webm|mov)$/i.test(url.pathname)) return
  const opening = request.mode === 'navigate' || request.destination === 'document'
  if (opening) {
    event.respondWith(networkFirst(request))
    return
  }
  if (STATIC.test(url.pathname)) {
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
  const opening = request.mode === 'navigate' || request.destination === 'document'
  try {
    const fresh = await fetch(request, { cache: 'no-store' })
    if (fresh.ok && fresh.type === 'basic') {
      cache.put(request, fresh.clone()).catch(() => {})
      if (opening) cache.put('./', fresh.clone()).catch(() => {})
    }
    return fresh
  } catch {
    const cached = opening
      ? (await cache.match(request, { ignoreSearch: true })) || (await cache.match('./'))
      : await cache.match(request)
    if (cached) return cached
    return new Response('', { status: 503 })
  }
}
