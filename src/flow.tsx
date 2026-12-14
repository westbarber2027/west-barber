import { useMemo, useState } from 'react'
import {
  calendarCells,
  formatLong,
  formatShort,
  icsFor,
  isClosedDay,
  isEmail,
  isPhone,
  minutesLabel,
  money,
  monthTitle,
  prettyPhone,
  serviceById,
  services,
  slotTaken,
  timeOptions,
  toISO,
  type User,
} from './data.ts'
import { Icon } from './icons.tsx'
import { useStore } from './store.tsx'
import { BrandButtons, GhostButton, Logo, MetalButton, Photo } from './ui.tsx'

export function Splash() {
  const { user, go, openAuth, startBooking } = useStore()
  return (
    <section className="screen fill splash">
      <div className="splash-bg">
        <img src={`${import.meta.env.BASE_URL}photos/splash.jpg`} alt="" />
      </div>
      <div className="splash-logo">
        <Logo size={250} />
      </div>
      <div className="splash-copy">
        <div>
          <h1>ברוכים הבאים</h1>
          <p>חוויית תספורת ברמה אחרת</p>
        </div>
        <MetalButton onClick={() => (user ? startBooking() : openAuth('booking'))}>
          <Icon name="calendar" size={18} />
          קביעת תור
        </MetalButton>
        <GhostButton onClick={() => (user ? go('home') : openAuth())}>התחברות / הרשמה</GhostButton>
        <BrandButtons onGoogle={() => openAuth(user ? 'home' : undefined)} onApple={() => openAuth(user ? 'home' : undefined)} />
      </div>
    </section>
  )
}

export function Auth() {
  const { user, signIn, back, intent } = useStore()
  const [mode, setMode] = useState<'login' | 'register'>(user ? 'login' : 'register')
  const [provider, setProvider] = useState<User['provider']>('phone')
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [error, setError] = useState('')

  function submit(nextProvider: User['provider'] = provider) {
    if (mode === 'login') {
      if (!user || phone.replace(/\D/g, '') !== user.phone.replace(/\D/g, '')) {
        setError(user ? 'מספר הטלפון לא תואם לחשבון.' : 'אין עדיין חשבון. עברו להרשמה.')
        setMode(user ? 'login' : 'register')
        return
      }
      signIn({ ...user, provider: nextProvider })
      return
    }
    if (name.trim().length < 2) return setError('הזינו שם מלא.')
    if (!isPhone(phone)) return setError('הזינו נייד ישראלי, לדוגמה 050-000-0000.')
    if (!isEmail(email)) return setError('הזינו כתובת דוא״ל תקינה.')
    signIn({ name: name.trim(), phone: prettyPhone(phone), email: email.trim(), provider: nextProvider })
  }

  function social(next: User['provider']) {
    setProvider(next)
    setMode('register')
    if (name.trim() && isPhone(phone) && isEmail(email)) submit(next)
    else setError('השלימו שם, טלפון ודוא״ל כדי להמשיך.')
  }

  return (
    <section className="screen pad" style={{ paddingTop: 12 }}>
      <header className="page-head">
        <button type="button" className="icon-btn" onClick={back} aria-label="חזרה"><Icon name="back" /></button>
        <Logo size={120} />
        <h1>{mode === 'login' ? 'התחברות' : 'הרשמה'}</h1>
      </header>
      <p className="muted">{intent === 'booking' ? 'כדי לקבוע תור צריך חשבון קצר.' : 'החשבון נשמר במכשיר הזה.'}</p>
      <form className="pad" style={{ padding: 0 }} onSubmit={(event) => { event.preventDefault(); submit() }}>
        {mode === 'register' && (
          <label>שם מלא
            <input className="field" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
          </label>
        )}
        <label>טלפון
          <input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" />
        </label>
        {mode === 'register' && (
          <label>דוא״ל
            <input className="field" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" autoComplete="email" />
          </label>
        )}
        {error && <div className="error" role="alert">{error}</div>}
        <MetalButton type="submit">{mode === 'login' ? 'כניסה' : 'יצירת חשבון'}</MetalButton>
      </form>
      <button type="button" className="linkish" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
        {mode === 'login' ? 'אין חשבון? הרשמה' : 'יש חשבון? התחברות'}
      </button>
      <BrandButtons onGoogle={() => social('google')} onApple={() => social('apple')} />
    </section>
  )
}

const shortcuts = [
  { label: 'קביעת תור', icon: 'calendar' as const, action: 'book' as const, wide: true },
  { label: 'השירותים שלנו', icon: 'scissors' as const, action: 'services' as const, wide: false },
  { label: 'מבצעים והטבות', icon: 'gift' as const, action: 'promotions' as const, wide: false },
]

export function Home() {
  const { unread, go, startBooking, user, signOut } = useStore()
  const [menu, setMenu] = useState(false)
  const links = [
    ['אזור אישי', 'profile'],
    ['דירוג וחוות דעת', 'reviews'],
    ['הודעות', 'messages'],
    ['צור קשר', 'contact'],
  ] as const

  return (
    <section className="screen fill home">
      <div className="home-bg"><img src={`${import.meta.env.BASE_URL}photos/hero.jpg`} alt="" /></div>
      <header className="home-top">
        <button type="button" className="icon-btn" aria-label="תפריט" onClick={() => setMenu(true)}><Icon name="menu" /></button>
        <div className="home-logo"><Logo size={168} /></div>
        <button type="button" className="icon-btn bell" aria-label="התראות" onClick={() => go('notifications')}>
          <Icon name="bell" />
          {unread > 0 && <i className="dot" />}
        </button>
      </header>
      <div className="home-panel">
        <div className="grid-2">
          {shortcuts.map((item) => (
            <button
              key={item.label}
              type="button"
              className={item.wide ? 'shortcut wide' : 'shortcut'}
              onClick={() => (item.action === 'book' ? startBooking() : go(item.action))}
            >
              <Icon name={item.icon} size={item.wide ? 34 : 32} />
              <span>{item.label}<Icon name="back" size={16} className="flip" /></span>
            </button>
          ))}
        </div>
        <MetalButton onClick={() => go('contact')}>
          <Icon name="phone" size={18} />
          צור קשר
        </MetalButton>
      </div>
      {menu && (
        <div className="drawer-back" onClick={() => setMenu(false)}>
          <aside className="drawer" onClick={(event) => event.stopPropagation()}>
            <Logo size={120} />
            <strong>{user?.name}</strong>
            <p className="muted">{user?.phone}</p>
            {links.map(([label, target]) => (
              <button key={target} type="button" className="row-btn" onClick={() => go(target)}>
                <span>{label}</span>
                <Icon name="back" className="flip" />
              </button>
            ))}
            <button type="button" className="row-btn" onClick={signOut}><span>התנתקות</span></button>
          </aside>
        </div>
      )}
    </section>
  )
}

export function Booking() {
  const { draft, setDraft, confirmBooking, back, appointments } = useStore()
  const [step, setStep] = useState(draft.serviceId ? 2 : 1)
  const [saving, setSaving] = useState(false)
  const today = new Date()
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const service = draft.serviceId ? serviceById(draft.serviceId) : undefined
  const blocked = appointments.filter((item) => item.status === 'upcoming' && item.id !== draft.editingId).map((item) => `${item.date}|${item.time}`)
  const cells = useMemo(() => calendarCells(cursor.y, cursor.m), [cursor])
  const slots = draft.date ? timeOptions(draft.date) : []

  function pickDate(day: number) {
    const iso = toISO(new Date(cursor.y, cursor.m, day))
    if (isClosedDay(iso) || iso < toISO(today)) return
    setDraft({ date: iso, time: null })
  }

  function confirm() {
    if (!draft.serviceId || !draft.date || !draft.time) return
    setSaving(true)
    window.setTimeout(() => {
      confirmBooking()
      setSaving(false)
    }, 420)
  }

  return (
    <section className="screen">
      <header className="page-head">
        <button type="button" className="icon-btn" aria-label="חזרה" onClick={() => (step > 1 ? setStep(step - 1) : back())}>
          <Icon name="back" />
        </button>
        <Logo size={108} />
      </header>
      <div className="stepper">
        {['שירות', 'תאריך', 'שעה'].map((label, index) => {
          const number = index + 1
          return (
            <button key={label} type="button" className={`step ${step === number ? 'on' : ''} ${step > number ? 'done' : ''}`} onClick={() => number < step && setStep(number)}>
              <i>{number}</i>
              {label}
            </button>
          )
        })}
      </div>
      <div className="pad" key={step}>
        {step === 1 && (
          <>
            <h1>בחר שירות</h1>
            {services.map((item) => (
              <button key={item.id} type="button" className={`service ${draft.serviceId === item.id ? 'on' : ''}`} onClick={() => setDraft({ serviceId: item.id })}>
                <Photo src={item.image} alt="" />
                <span>
                  <strong>{item.name}</strong>
                  <small>{money(item.price)} · {minutesLabel(item.minutes)}</small>
                </span>
                <i className="radio" />
              </button>
            ))}
            <MetalButton disabled={!draft.serviceId} onClick={() => setStep(2)}>המשך</MetalButton>
          </>
        )}
        {step === 2 && (
          <>
            <div className="cal-head">
              <button type="button" className="icon-btn" aria-label="חודש קודם" onClick={() => setCursor((prev) => prev.m === 0 ? { y: prev.y - 1, m: 11 } : { y: prev.y, m: prev.m - 1 })}><Icon name="back" /></button>
              <strong>{monthTitle(cursor.y, cursor.m)}</strong>
              <button type="button" className="icon-btn" aria-label="חודש הבא" onClick={() => setCursor((prev) => prev.m === 11 ? { y: prev.y + 1, m: 0 } : { y: prev.y, m: prev.m + 1 })}><Icon name="back" className="flip" /></button>
            </div>
            <div className="week">{['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map((day) => <span key={day}>{day}</span>)}</div>
            <div className="days">
              {cells.map((day, index) => {
                if (!day) return <span key={`e${index}`} />
                const iso = toISO(new Date(cursor.y, cursor.m, day))
                const disabled = isClosedDay(iso) || iso < toISO(today)
                return (
                  <button key={iso} type="button" className={`day ${draft.date === iso ? 'on' : ''} ${iso === toISO(today) ? 'today' : ''}`} disabled={disabled} onClick={() => pickDate(day)}>
                    {day}
                  </button>
                )
              })}
            </div>
            <MetalButton disabled={!draft.date} onClick={() => setStep(3)}>המשך</MetalButton>
          </>
        )}
        {step === 3 && service && draft.date && (
          <>
            <h1>בחר שעה</h1>
            <div className="times">
              {slots.map((time) => {
                const busy = slotTaken(draft.date!, time, blocked)
                return (
                  <button key={time} type="button" className={`time ${draft.time === time ? 'on' : ''}`} disabled={busy} onClick={() => setDraft({ time })}>
                    {time}
                  </button>
                )
              })}
            </div>
            <div className="summary">
              <div><span>שירות</span><strong>{service.name}</strong></div>
              <div><span>תאריך</span><strong>{formatLong(draft.date)}</strong></div>
              <div><span>שעה</span><strong>{draft.time ?? '—'}</strong></div>
              <div><span>מחיר</span><strong>{money(service.price)}</strong></div>
            </div>
            <MetalButton disabled={!draft.time || saving} onClick={confirm}>{saving ? 'קובע תור...' : 'אישור הזמנה'}</MetalButton>
          </>
        )}
      </div>
    </section>
  )
}

export function Success() {
  const { appointments, lastAppointmentId, home, flash } = useStore()
  const appointment = appointments.find((item) => item.id === lastAppointmentId) ?? appointments.find((item) => item.status === 'upcoming')
  const service = appointment ? serviceById(appointment.serviceId) : undefined

  function addToCalendar() {
    if (!appointment || !service) return
    const blob = new Blob([icsFor(`WEST BARBER · ${service.name}`, appointment.date, appointment.time, service.minutes)], { type: 'text/calendar' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'west-barber.ics'
    link.click()
    URL.revokeObjectURL(link.href)
    flash('קובץ היומן ירד למכשיר')
  }

  return (
    <section className="screen success">
      <div className="success-bg"><img src={`${import.meta.env.BASE_URL}photos/tools.jpg`} alt="" /></div>
      <div className="success-body">
        <svg className="success-mark" viewBox="0 0 88 88" aria-hidden>
          <circle cx="44" cy="44" r="40" />
          <path d="M28 46.5 39 57 61 33" />
        </svg>
        <h1>התור נקבע בהצלחה!</h1>
        <p className="muted">נתראה בזמן</p>
        {appointment && service && (
          <article className="appt">
            <img src={`${import.meta.env.BASE_URL}photos/barber.jpg`} alt="" />
            <span>
              <strong>{service.name}</strong>
              <small>{formatShort(appointment.date)} · {appointment.time}</small>
              <small>WEST BARBER</small>
            </span>
          </article>
        )}
        <MetalButton onClick={addToCalendar}>הוספה ליומן</MetalButton>
        <GhostButton onClick={home}>חזרה למסך הבית</GhostButton>
      </div>
    </section>
  )
}
