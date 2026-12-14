import type { ReactNode } from 'react'
import { asset, type Screen } from './data.ts'
import { AppleMark, GoogleMark, Icon, type IconName } from './icons.tsx'
import { useStore } from './store.tsx'

export function Logo({ size = 200 }: { size?: number }) {
  return <img className="logo" src={asset('logo.png')} alt="WEST BARBER" style={{ width: size }} />
}

export function Photo({ src, alt = '' }: { src: string; alt?: string }) {
  return <img src={asset(src)} alt={alt} />
}

const tabs: Array<{ id: Screen; label: string; icon: IconName }> = [
  { id: 'home', label: 'בית', icon: 'home' },
  { id: 'appointments', label: 'תורים', icon: 'calendar' },
  { id: 'customers', label: 'לקוחות', icon: 'user' },
  { id: 'promotions', label: 'מבצעים', icon: 'gift' },
  { id: 'more', label: 'עוד', icon: 'more' },
]

export function BottomNav() {
  const { screen, go } = useStore()
  return (
    <nav className="nav" aria-label="ניווט ראשי">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" className={screen === tab.id ? 'on' : ''} onClick={() => go(tab.id)} aria-current={screen === tab.id ? 'page' : undefined}>
          <Icon name={tab.icon} size={22} />
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}

export function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return <div className="toast" role="status">{toast}</div>
}

export function PageHeader({ title, root = false }: { title: string; root?: boolean }) {
  const { back } = useStore()
  return (
    <header className="page-head">
      {!root && (
        <button type="button" className="icon-btn" onClick={back} aria-label="חזרה">
          <Icon name="back" />
        </button>
      )}
      <Logo size={92} />
      <h1>{title}</h1>
    </header>
  )
}

export function MetalButton({ children, onClick, disabled, type = 'button' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  return (
    <button className="btn-metal" type={type} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export function GhostButton({ children, onClick, type = 'button' }: { children: ReactNode; onClick?: () => void; type?: 'button' | 'submit' }) {
  return (
    <button className="btn-ghost" type={type} onClick={onClick}>
      {children}
    </button>
  )
}

export function BrandButtons({ onGoogle, onApple }: { onGoogle: () => void; onApple: () => void }) {
  return (
    <div className="brand-row">
      <button type="button" className="brand" onClick={onGoogle}>
        <GoogleMark />
        Google
      </button>
      <button type="button" className="brand" onClick={onApple}>
        <AppleMark />
        Apple
      </button>
    </div>
  )
}

export function Stars({ value, onChange }: { value: number; onChange?: (value: number) => void }) {
  return (
    <div className="stars" role={onChange ? 'radiogroup' : undefined} aria-label="דירוג">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" className={star <= value ? 'on' : ''} onClick={() => onChange?.(star)} disabled={!onChange} aria-label={`${star} כוכבים`}>
          <Icon name="star" size={18} filled={star <= value} />
        </button>
      ))}
    </div>
  )
}
