export type Screen =
  | 'splash'
  | 'auth'
  | 'home'
  | 'booking'
  | 'success'
  | 'appointments'
  | 'customers'
  | 'services'
  | 'promotions'
  | 'contact'
  | 'more'
  | 'profile'
  | 'reviews'
  | 'messages'
  | 'notifications'

export type Service = {
  id: string
  name: string
  price: number
  minutes: number
  image: string
  detail: string
}

export type Appointment = {
  id: string
  serviceId: string
  date: string
  time: string
  status: 'upcoming' | 'past' | 'cancelled'
  createdAt: string
}

export type User = {
  name: string
  phone: string
  email: string
  provider: 'phone' | 'google' | 'apple'
}

export type Review = {
  id: string
  name: string
  stars: number
  text: string
  date: string
}

export type Note = {
  id: string
  title: string
  body: string
  time: string
  read: boolean
}

export type Mail = {
  id: string
  title: string
  body: string
  time: string
}

export type Promo = {
  id: string
  title: string
  text: string
  until: string
  image: string
}

export const shop = {
  name: 'WEST BARBER',
  phone: '972507002020',
  phoneDisplay: '050-700-2020',
  mapsQuery: 'WEST BARBER',
}

export const services: Service[] = [
  {
    id: 'cut',
    name: 'תספורת גברים',
    price: 80,
    minutes: 30,
    image: 'photos/cut.jpg',
    detail: 'גזירה נקייה, קווי מתאר וסיום מדויק.',
  },
  {
    id: 'beard',
    name: 'עיצוב זקן',
    price: 50,
    minutes: 20,
    image: 'photos/beard.jpg',
    detail: 'קו זקן חד, סימטריה וגילוח עדין.',
  },
  {
    id: 'kids',
    name: 'תספורת ילדים',
    price: 60,
    minutes: 25,
    image: 'photos/barber.jpg',
    detail: 'תספורת קצרה ומסודרת, בקצב רגוע.',
  },
  {
    id: 'combo',
    name: 'תספורת ועיצוב זקן',
    price: 120,
    minutes: 50,
    image: 'photos/combo.jpg',
    detail: 'השילוב המלא: שיער, זקן וגימור.',
  },
  {
    id: 'face',
    name: 'טיפוח פנים',
    price: 70,
    minutes: 25,
    image: 'photos/tools.jpg',
    detail: 'ניקוי, מגבת חמה וטיפוח עור הפנים.',
  },
]

export const promos: Promo[] = [
  {
    id: 'combo-deal',
    title: 'תספורת וזקן ב-99 ₪',
    text: 'השילוב המלא במחיר אחד, באמצע השבוע.',
    until: 'עד סוף החודש',
    image: 'photos/promo.jpg',
  },
  {
    id: 'friend',
    title: 'חבר מביא חבר',
    text: 'תספורת שנייה במתנה כשמגיעים יחד.',
    until: 'בתוקף החודש',
    image: 'photos/splash.jpg',
  },
  {
    id: 'face-deal',
    title: 'טיפוח פנים בהטבה',
    text: 'טיפוח פנים בהנחה אחרי תספורת.',
    until: 'לימי ראשון עד חמישי',
    image: 'photos/hero.jpg',
  },
]

const weekday = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
const months = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

export function asset(file: string) {
  return `${import.meta.env.BASE_URL}${file}`
}

export function serviceById(id: string) {
  return services.find((item) => item.id === id)
}

export function money(price: number) {
  return `${price} ₪`
}

export function minutesLabel(minutes: number) {
  return `${minutes} דק׳`
}

export function toISO(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISO(iso: string) {
  return new Date(`${iso}T12:00:00`)
}

export function formatShort(iso: string) {
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

export function formatLong(iso: string) {
  const date = parseISO(iso)
  return `יום ${weekday[date.getDay()]}, ${date.getDate()} ב${months[date.getMonth()]} ${date.getFullYear()}`
}

export function monthTitle(year: number, month: number) {
  return `${months[month]} ${year}`
}

export function normalizePhone(value: string) {
  return value.replace(/\D/g, '')
}

export function prettyPhone(value: string) {
  const digits = normalizePhone(value)
  if (digits.length !== 10) return value
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function isPhone(value: string) {
  return /^05\d{8}$/.test(normalizePhone(value))
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function isClosedDay(iso: string) {
  return parseISO(iso).getDay() === 6
}

export function timeOptions(iso: string) {
  const day = parseISO(iso).getDay()
  const end = day === 5 ? 14 * 60 : 20 * 60
  const slots: string[] = []
  for (let cursor = 9 * 60; cursor < end; cursor += 30) {
    const h = Math.floor(cursor / 60)
    const m = cursor % 60
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
  }
  return slots
}

export function slotTaken(iso: string, time: string, taken: string[]) {
  if (taken.includes(`${iso}|${time}`)) return true
  const [hh, mm] = time.split(':').map(Number)
  const when = parseISO(iso)
  when.setHours(hh, mm, 0, 0)
  if (when.getTime() <= Date.now()) return true
  const seed = `${iso}${time}`.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return seed % 5 === 0
}

export function shiftISO(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toISO(date)
}

export function nextOpenISO(start: number) {
  for (let offset = start; offset < start + 14; offset += 1) {
    const iso = shiftISO(offset)
    if (!isClosedDay(iso)) return iso
  }
  return shiftISO(start)
}

export function calendarCells(year: number, month: number) {
  const first = new Date(year, month, 1).getDay()
  const count = new Date(year, month + 1, 0).getDate()
  const cells: Array<number | null> = [...Array(first).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)]
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function uid() {
  return crypto.randomUUID()
}

export function icsFor(title: string, iso: string, time: string, length: number) {
  const [hh, mm] = time.split(':').map(Number)
  const start = parseISO(iso)
  start.setHours(hh, mm, 0, 0)
  const end = new Date(start.getTime() + length * 60000)
  const stamp = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    const h = String(date.getHours()).padStart(2, '0')
    const min = String(date.getMinutes()).padStart(2, '0')
    return `${y}${m}${d}T${h}${min}00`
  }
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//WEST BARBER//HE',
    'BEGIN:VEVENT',
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title}`,
    'LOCATION:WEST BARBER',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export type SavedData = {
  user: User | null
  appointments: Appointment[]
  reviews: Review[]
  notes: Note[]
  mail: Mail[]
  redeemed: string[]
}

export function seedState(): SavedData {
  const upcoming = nextOpenISO(2)
  const past = nextOpenISO(-10)
  const now = new Date().toISOString()
  return {
    user: null as User | null,
    appointments: [
      {
        id: uid(),
        serviceId: 'cut',
        date: upcoming,
        time: '11:00',
        status: 'upcoming' as const,
        createdAt: now,
      },
      {
        id: uid(),
        serviceId: 'beard',
        date: past,
        time: '18:30',
        status: 'past' as const,
        createdAt: now,
      },
    ],
    reviews: [
      { id: uid(), name: 'אור', stars: 5, text: 'דיוק, שקט ותספורת שנשארת במקום.', date: formatShort(shiftISO(-4)) },
      { id: uid(), name: 'נועם', stars: 5, text: 'עיצוב זקן נקי ואווירה של ממש.', date: formatShort(shiftISO(-12)) },
      { id: uid(), name: 'עידו', stars: 4, text: 'שירות חד, בלי לחץ ובלי המתנה מיותרת.', date: formatShort(shiftISO(-20)) },
    ],
    notes: [
      { id: uid(), title: 'התור הבא שמור', body: 'מחכים לך ב-WEST BARBER.', time: 'היום', read: false },
      { id: uid(), title: 'מבצע אמצע שבוע', body: 'תספורת וזקן ב-99 ₪.', time: 'אתמול', read: true },
    ],
    mail: [
      { id: uid(), title: 'ברוך הבא', body: 'התורים, המבצעים והעדכונים יופיעו כאן.', time: 'היום' },
    ],
    redeemed: [],
  }
}
