import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  seedState,
  serviceById,
  uid,
  type Appointment,
  type Mail,
  type Note,
  type Review,
  type SavedData,
  type Screen,
  type User,
} from './data.ts'

const KEY = 'west-barber-v1'

type Draft = {
  serviceId: string | null
  date: string | null
  time: string | null
  editingId: string | null
}

type Saved = SavedData

type Store = Saved & {
  screen: Screen
  draft: Draft
  intent: Screen | null
  toast: string | null
  lastAppointmentId: string | null
  go: (screen: Screen) => void
  back: () => void
  home: () => void
  openAuth: (intent?: Screen) => void
  signIn: (user: User) => void
  signOut: () => void
  updateUser: (user: User) => void
  startBooking: (options?: { serviceId?: string; appointmentId?: string }) => void
  setDraft: (patch: Partial<Draft>) => void
  confirmBooking: () => void
  cancelAppointment: (id: string) => void
  addReview: (stars: number, text: string) => void
  redeem: (id: string) => void
  markNotesRead: () => void
  flash: (message: string) => void
  upcoming: Appointment[]
  history: Appointment[]
  unread: number
}

const emptyDraft = (): Draft => ({ serviceId: null, date: null, time: null, editingId: null })
const tabs: Screen[] = ['home', 'appointments', 'customers', 'promotions', 'more']
const Ctx = createContext<Store | null>(null)

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedState()
    return JSON.parse(raw) as Saved
  } catch {
    return seedState()
  }
}

function isFuture(item: Appointment) {
  if (item.status === 'cancelled' || item.status === 'past') return false
  const [hh, mm] = item.time.split(':').map(Number)
  const when = new Date(`${item.date}T00:00:00`)
  when.setHours(hh, mm, 0, 0)
  return when.getTime() > Date.now()
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(load)
  const [stack, setStack] = useState<Screen[]>(['splash'])
  const [draft, setDraftState] = useState<Draft>(emptyDraft)
  const [intent, setIntent] = useState<Screen | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [lastAppointmentId, setLastAppointmentId] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved))
  }, [saved])

  const screen = stack[stack.length - 1] ?? 'splash'

  const api = useMemo<Store>(() => {
    const go = (next: Screen) => {
      setStack((prev) => {
        if (tabs.includes(next)) return [next]
        if (prev[prev.length - 1] === next) return prev
        return [...prev, next]
      })
    }
    const back = () => setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']))
    const home = () => setStack(['home'])
    const flash = (message: string) => {
      setToast(message)
      window.setTimeout(() => setToast(null), 2200)
    }
    const pushNote = (title: string, body: string) => {
      const note: Note = { id: uid(), title, body, time: 'עכשיו', read: false }
      setSaved((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
    }
    const pushMail = (title: string, body: string) => {
      const message: Mail = { id: uid(), title, body, time: 'עכשיו' }
      setSaved((prev) => ({ ...prev, mail: [message, ...prev.mail] }))
    }

    return {
      ...saved,
      screen,
      draft,
      intent,
      toast,
      lastAppointmentId,
      upcoming: saved.appointments.filter(isFuture),
      history: saved.appointments.filter((item) => !isFuture(item)),
      unread: saved.notes.filter((note) => !note.read).length,
      go,
      back,
      home,
      flash,
      openAuth: (next) => {
        setIntent(next ?? null)
        setStack(['splash', 'auth'])
      },
      signIn: (user) => {
        setSaved((prev) => ({ ...prev, user }))
        const next = intent
        setIntent(null)
        if (next === 'booking') {
          setDraftState(emptyDraft())
          setStack(['home', 'booking'])
          return
        }
        setStack(['home'])
      },
      signOut: () => {
        setSaved((prev) => ({ ...prev, user: null }))
        setStack(['splash'])
      },
      updateUser: (user) => {
        setSaved((prev) => ({ ...prev, user }))
        flash('הפרטים נשמרו')
        back()
      },
      startBooking: (options) => {
        setDraftState({
          serviceId: options?.serviceId ?? null,
          date: null,
          time: null,
          editingId: options?.appointmentId ?? null,
        })
        go('booking')
      },
      setDraft: (patch) => setDraftState((prev) => ({ ...prev, ...patch })),
      confirmBooking: () => {
        if (!draft.serviceId || !draft.date || !draft.time) return
        const service = serviceById(draft.serviceId)
        const id = draft.editingId ?? uid()
        const appointment: Appointment = {
          id,
          serviceId: draft.serviceId,
          date: draft.date,
          time: draft.time,
          status: 'upcoming',
          createdAt: new Date().toISOString(),
        }
        setSaved((prev) => ({
          ...prev,
          appointments: draft.editingId
            ? prev.appointments.map((item) => (item.id === id ? { ...item, ...appointment } : item))
            : [appointment, ...prev.appointments],
        }))
        setLastAppointmentId(id)
        pushNote(
          draft.editingId ? 'התור עודכן' : 'נקבע תור חדש',
          `${service?.name ?? ''} · ${draft.date} · ${draft.time}`,
        )
        pushMail('אישור תור', `${service?.name ?? 'תור'} נקבע ל-${draft.time}.`)
        setStack(['home', 'success'])
      },
      cancelAppointment: (id) => {
        setSaved((prev) => ({
          ...prev,
          appointments: prev.appointments.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)),
        }))
        pushNote('התור בוטל', 'השעה שוחררה.')
        flash('התור בוטל')
      },
      addReview: (stars, text) => {
        const review: Review = {
          id: uid(),
          name: saved.user?.name || 'לקוח',
          stars,
          text,
          date: new Date().toLocaleDateString('he-IL'),
        }
        setSaved((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }))
        flash('הביקורת נשמרה')
      },
      redeem: (id) => {
        if (saved.redeemed.includes(id)) return
        setSaved((prev) => ({ ...prev, redeemed: [...prev.redeemed, id] }))
        pushNote('המבצע נשמר', 'הציגו את המבצע בסניף.')
        flash('המבצע מומש')
      },
      markNotesRead: () => {
        setSaved((prev) => ({ ...prev, notes: prev.notes.map((note) => ({ ...note, read: true })) }))
      },
    }
  }, [saved, screen, draft, intent, toast, lastAppointmentId])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useStore() {
  const value = useContext(Ctx)
  if (!value) throw new Error('store')
  return value
}
