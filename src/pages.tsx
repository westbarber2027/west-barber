import { useEffect, useRef, useState } from 'react'
import {
  formatLong,
  formatShort,
  isEmail,
  isPhone,
  minutesLabel,
  money,
  prettyPhone,
  promos,
  serviceById,
  services,
  shop,
} from './data.ts'
import { Icon } from './icons.tsx'
import { useStore } from './store.tsx'
import { GhostButton, MetalButton, PageHeader, Photo, Stars } from './ui.tsx'

export function Appointments() {
  const { upcoming, history, cancelAppointment, startBooking } = useStore()
  const [tab, setTab] = useState<'next' | 'past'>('next')
  const [pending, setPending] = useState<string | null>(null)
  const list = tab === 'next' ? upcoming : history

  return (
    <section className="screen">
      <PageHeader title="התורים שלי" root />
      <div className="pad">
        <div className="seg">
          <button type="button" className={tab === 'next' ? 'on' : ''} onClick={() => setTab('next')}>עתידיים</button>
          <button type="button" className={tab === 'past' ? 'on' : ''} onClick={() => setTab('past')}>קודמים</button>
        </div>
        {list.length === 0 && <div className="empty">אין תורים להצגה.</div>}
        {list.map((item) => {
          const service = serviceById(item.serviceId)
          if (!service) return null
          return (
            <article key={item.id} className="appt">
              <Photo src="photos/barber.jpg" alt="" />
              <span>
                <strong>{service.name}</strong>
                <small>{formatLong(item.date)}</small>
                <small>{item.time} · {money(service.price)}{item.status === 'cancelled' ? ' · בוטל' : ''}</small>
                {tab === 'next' && (
                  <div className="actions">
                    <button type="button" onClick={() => startBooking({ serviceId: item.serviceId, appointmentId: item.id })}>שינוי מועד</button>
                    <button type="button" onClick={() => setPending(item.id)}>ביטול</button>
                  </div>
                )}
              </span>
            </article>
          )
        })}
      </div>
      {pending && (
        <div className="modal-back">
          <div className="modal">
            <h2>לבטל את התור?</h2>
            <p className="muted">השעה תתפנה, ואפשר לקבוע מועד חדש אחר כך.</p>
            <MetalButton onClick={() => { cancelAppointment(pending); setPending(null) }}>אישור ביטול</MetalButton>
            <GhostButton onClick={() => setPending(null)}>השארת התור</GhostButton>
          </div>
        </div>
      )}
    </section>
  )
}

export function Customers() {
  const { user, upcoming, history, go } = useStore()
  const visits = history.filter((item) => item.status !== 'cancelled').length
  const next = upcoming[0]
  const service = next ? serviceById(next.serviceId) : undefined
  return (
    <section className="screen">
      <PageHeader title="הלקוחות שלי" root />
      <div className="pad">
        <article className="client">
          <span className="muted">כרטיס לקוח</span>
          <b>{user?.name ?? 'אורח'}</b>
          <span>{user?.phone}</span>
          <span className="muted">{user?.email}</span>
          <strong>{visits} ביקורים ב-WEST BARBER</strong>
        </article>
        {next && service && (
          <article className="summary">
            <div><span>התור הבא</span><strong>{service.name}</strong></div>
            <div><span>מועד</span><strong>{formatShort(next.date)} · {next.time}</strong></div>
          </article>
        )}
        <MetalButton onClick={() => go('profile')}>עריכת פרטים</MetalButton>
      </div>
    </section>
  )
}

export function Services() {
  const { startBooking } = useStore()
  return (
    <section className="screen">
      <PageHeader title="השירותים שלנו" />
      <div className="pad">
        {services.map((item) => (
          <article key={item.id} className="service" style={{ gridTemplateColumns: '92px 1fr' }}>
            <Photo src={item.image} alt="" />
            <span>
              <strong>{item.name}</strong>
              <small>{item.detail}</small>
              <small>{money(item.price)} · {minutesLabel(item.minutes)}</small>
              <MetalButton onClick={() => startBooking({ serviceId: item.id })}>קביעת תור</MetalButton>
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Promotions() {
  const { redeemed, redeem } = useStore()
  return (
    <section className="screen">
      <PageHeader title="המבצעים שלנו" root />
      <div className="pad">
        {promos.map((promo) => {
          const used = redeemed.includes(promo.id)
          return (
            <article key={promo.id} className="promo">
              <Photo src={promo.image} alt="" />
              <div>
                <strong>{promo.title}</strong>
                <p className="muted">{promo.text}</p>
                <small>{promo.until}</small>
                <MetalButton disabled={used} onClick={() => redeem(promo.id)}>{used ? 'המבצע מומש' : 'מימוש'}</MetalButton>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function Contact() {
  const wa = `https://wa.me/${shop.phone}?text=${encodeURIComponent('שלום, אני פונה מ-WEST BARBER')}`
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.mapsQuery)}`
  return (
    <section className="screen">
      <PageHeader title="צור קשר" />
      <div className="pad">
        <a className="linkish" href={`tel:+${shop.phone}`}><span><Icon name="phone" /> {shop.phoneDisplay}</span></a>
        <a className="linkish" href={wa} target="_blank" rel="noreferrer"><span><Icon name="whatsapp" /> WhatsApp</span></a>
        <a className="linkish" href={maps} target="_blank" rel="noreferrer"><span><Icon name="pin" /> ניווט למספרה</span></a>
        <div className="card hours" style={{ padding: 16 }}>
          <strong>שעות פעילות</strong>
          <div><span>ראשון–חמישי</span><span>09:00–20:00</span></div>
          <div><span>שישי</span><span>09:00–14:00</span></div>
          <div><span>שבת</span><span>סגור</span></div>
        </div>
      </div>
    </section>
  )
}

export function More() {
  const { go, signOut, user } = useStore()
  const links = [
    ['אזור אישי', 'profile'],
    ['השירותים', 'services'],
    ['דירוג וחוות דעת', 'reviews'],
    ['הודעות', 'messages'],
    ['צור קשר', 'contact'],
    ['התראות', 'notifications'],
  ] as const
  return (
    <section className="screen">
      <PageHeader title="עוד" root />
      <div className="pad">
        <article className="client">
          <b>{user?.name}</b>
          <span className="muted">{user?.phone}</span>
        </article>
        {links.map(([label, target]) => (
          <button key={target} type="button" className="row-btn" onClick={() => go(target)}>
            <span>{label}</span>
            <Icon name="back" className="flip" />
          </button>
        ))}
        <GhostButton onClick={signOut}>התנתקות</GhostButton>
      </div>
    </section>
  )
}

export function Profile() {
  const { user, updateUser, openAuth } = useStore()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [error, setError] = useState('')
  if (!user) {
    return (
      <section className="screen pad">
        <PageHeader title="אזור אישי" />
        <MetalButton onClick={() => openAuth()}>התחברות</MetalButton>
      </section>
    )
  }
  return (
    <section className="screen">
      <PageHeader title="אזור אישי" />
      <form className="pad" onSubmit={(event) => {
        event.preventDefault()
        if (name.trim().length < 2) return setError('הזינו שם מלא.')
        if (!isPhone(phone)) return setError('הזינו נייד תקין.')
        if (!isEmail(email)) return setError('הזינו דוא״ל תקין.')
        updateUser({ ...user, name: name.trim(), phone: prettyPhone(phone), email: email.trim() })
      }}>
        <label>שם<input className="field" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>טלפון<input className="field" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" /></label>
        <label>דוא״ל<input className="field" value={email} onChange={(event) => setEmail(event.target.value)} inputMode="email" /></label>
        {error && <div className="error" role="alert">{error}</div>}
        <MetalButton type="submit">שמירת פרטים</MetalButton>
      </form>
    </section>
  )
}

export function Reviews() {
  const { reviews, addReview } = useStore()
  const [stars, setStars] = useState(5)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.stars, 0) / reviews.length : 0
  return (
    <section className="screen">
      <PageHeader title="דירוג וחוות דעת" />
      <div className="pad">
        <article className="summary">
          <div><span>ממוצע</span><strong>{average.toFixed(1)}</strong></div>
          <Stars value={Math.round(average)} />
        </article>
        <form className="card" style={{ padding: 14, display: 'grid', gap: 10 }} onSubmit={(event) => {
          event.preventDefault()
          if (text.trim().length < 4) return setError('כתבו כמה מילים על הביקור.')
          addReview(stars, text.trim())
          setText('')
          setError('')
        }}>
          <Stars value={stars} onChange={setStars} />
          <textarea className="area" value={text} onChange={(event) => setText(event.target.value)} placeholder="איך היה אצלנו?" />
          {error && <div className="error" role="alert">{error}</div>}
          <MetalButton type="submit">שליחת ביקורת</MetalButton>
        </form>
        {reviews.map((review) => (
          <article key={review.id} className="card" style={{ padding: 14 }}>
            <strong>{review.name}</strong>
            <Stars value={review.stars} />
            <p>{review.text}</p>
            <small className="meta">{review.date}</small>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Messages() {
  const { mail } = useStore()
  return (
    <section className="screen">
      <PageHeader title="הודעות" />
      <div className="pad">
        {mail.map((item) => (
          <article key={item.id} className="card" style={{ padding: 14 }}>
            <strong>{item.title}</strong>
            <p className="muted">{item.body}</p>
            <small className="meta">{item.time}</small>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Notifications() {
  const { notes, markNotesRead } = useStore()
  const marked = useRef(false)
  useEffect(() => {
    if (marked.current) return
    marked.current = true
    markNotesRead()
  }, [markNotesRead])
  return (
    <section className="screen">
      <PageHeader title="התראות" />
      <div className="pad">
        {notes.map((note) => (
          <article key={note.id} className="card" style={{ padding: 14 }}>
            <strong>{note.title}</strong>
            <p className="muted">{note.body}</p>
            <small className="meta">{note.time}</small>
          </article>
        ))}
      </div>
    </section>
  )
}
