import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { ROLES } from '../lib/utils'

// Menu structure exactly as the reference picture / brief.
export const MENU = [
  {
    section: 'CLINICAL',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: '▦' },
      { key: 'patients', label: 'Patients', icon: '☺' },
      { key: 'appointments', label: 'Appointments', icon: '▤' },
      { key: 'treatments', label: 'Treatments', icon: '✚' },
      { key: 'catalog', label: 'Procedure Catalog', icon: '☰' },
    ],
  },
  {
    section: 'FINANCE',
    items: [
      { key: 'billing', label: 'Billing', icon: '🧾' },
      { key: 'reports', label: 'Reports', icon: '📊' },
    ],
  },
  {
    section: 'ADMINISTRATION',
    items: [
      { key: 'doctors', label: 'Doctors', icon: '🩺' },
      { key: 'dispensers', label: 'Dispensers', icon: '💊' },
      { key: 'refdoctors', label: 'Reference Doctors', icon: '👨‍⚕️' },
      { key: 'wabookings', label: 'WA Bookings', icon: '💬' },
      { key: 'settings', label: 'Settings', icon: '⚙' },
      { key: 'audit', label: 'Audit Log', icon: '🕘' },
      { key: 'admin', label: 'Admin', icon: '🛡' },
    ],
  },
]

// Which roles may see each page.
export const ACCESS = {
  dashboard: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'dispenser'],
  patients: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'dispenser'],
  appointments: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'dispenser'],
  treatments: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'dispenser'],
  catalog: ['super_admin', 'hospital_admin', 'doctor', 'receptionist'],
  billing: ['super_admin', 'hospital_admin', 'receptionist'],
  reports: ['super_admin', 'hospital_admin', 'doctor'],
  doctors: ['super_admin', 'hospital_admin', 'receptionist'],
  dispensers: ['super_admin', 'hospital_admin', 'doctor', 'receptionist', 'dispenser'],
  refdoctors: ['super_admin', 'hospital_admin', 'receptionist'],
  wabookings: ['super_admin', 'hospital_admin', 'receptionist'],
  settings: ['super_admin', 'hospital_admin'],
  audit: ['super_admin', 'hospital_admin'],
  admin: ['super_admin', 'hospital_admin'],
}

export const canAccess = (role, key) => (ACCESS[key] || []).includes(role)

function LanternSvg() {
  return (
    <svg viewBox="0 0 60 96" width="46" height="74" aria-hidden="true">
      <defs>
        <radialGradient id="lt-glass" cx="50%" cy="58%" r="55%">
          <stop offset="0%" stopColor="#ffe9bd" />
          <stop offset="35%" stopColor="#ffc46b" />
          <stop offset="70%" stopColor="#e07f24" />
          <stop offset="100%" stopColor="#7a3f0e" />
        </radialGradient>
        <linearGradient id="lt-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3c4149" />
          <stop offset="50%" stopColor="#6b7280" />
          <stop offset="100%" stopColor="#2c3037" />
        </linearGradient>
        <radialGradient id="lt-flameG" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="45%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#f07f13" />
        </radialGradient>
      </defs>
      <line x1="30" y1="0" x2="30" y2="8" stroke="#565d68" strokeWidth="2.4" />
      <circle cx="30" cy="12" r="4.4" fill="none" stroke="url(#lt-metal)" strokeWidth="2.6" />
      <path d="M16 26 Q30 14 44 26 L44 30 L16 30 Z" fill="url(#lt-metal)" />
      <rect x="14" y="29" width="32" height="4" rx="2" fill="#22262d" />
      <path d="M18 33 L21 74" stroke="#3a3f47" strokeWidth="2.4" />
      <path d="M42 33 L39 74" stroke="#3a3f47" strokeWidth="2.4" />
      <path d="M30 33 L30 74" stroke="#454b54" strokeWidth="1.6" opacity=".65" />
      <path d="M20 34 Q30 30 40 34 L38.5 72 Q30 76 21.5 72 Z" fill="url(#lt-glass)" opacity=".96" />
      <g className="lt-flame-scale">
        <g className="lt-flame-core">
          <path d="M30 44 C34 52 35.5 57 30 66 C24.5 57 26 52 30 44 Z" fill="url(#lt-flameG)" />
          <ellipse cx="30" cy="61" rx="2.6" ry="3.6" fill="#fff3c4" />
        </g>
      </g>
      <rect x="17" y="74" width="26" height="5" rx="2.4" fill="url(#lt-metal)" />
      <path d="M21 79 L39 79 L36.5 86 Q30 89 23.5 86 Z" fill="#22262d" />
    </svg>
  )
}

export default function Sidebar({ page, setPage }) {
  const { profile, settings, signOut } = useApp()
  const role = profile?.role

  const navRef = useRef(null)
  const lanternRef = useRef(null)
  const spillRef = useRef(null)
  const swingRef = useRef(null)
  const itemRefs = useRef(new Map())
  const anim = useRef({ curY: 0, targetY: 0, hovering: false, dragging: false, ready: false })
  const pageRef = useRef(page)
  pageRef.current = page
  const [litKey, setLitKey] = useState(page)
  const litRef = useRef(page)
  litRef.current = litKey

  const visibleKeys = MENU.flatMap((g) => g.items.filter((i) => canAccess(role, i.key)).map((i) => i.key))

  // Y of an item's centre, in the nav's scroll-content coordinates.
  const centerOf = (key) => {
    const nav = navRef.current
    const el = itemRefs.current.get(key)
    if (!nav || !el) return null
    const nr = nav.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return r.top - nr.top + nav.scrollTop + r.height / 2
  }
  const bounds = () => {
    const cs = visibleKeys.map(centerOf).filter((v) => v !== null)
    if (!cs.length) return null
    return { min: Math.min(...cs), max: Math.max(...cs), cs }
  }
  const nearestKey = (y) => {
    let best = null
    let bd = Infinity
    for (const k of visibleKeys) {
      const c = centerOf(k)
      if (c === null) continue
      const d = Math.abs(c - y)
      if (d < bd) { bd = d; best = k }
    }
    return best
  }
  const pointerY = (e) => {
    const nav = navRef.current
    const nr = nav.getBoundingClientRect()
    const b = bounds()
    const y = e.clientY - nr.top + nav.scrollTop
    if (!b) return y
    return Math.max(b.min - 6, Math.min(b.max + 6, y))
  }
  const lightNearest = (y) => {
    const k = nearestKey(y)
    if (k && k !== litRef.current) setLitKey(k)
  }
  const restOnActive = () => {
    const c = centerOf(pageRef.current)
    if (c !== null) anim.current.targetY = c
    setLitKey(pageRef.current)
  }

  // Glide / swing / flame loop.
  useEffect(() => {
    let raf
    const tick = () => {
      const a = anim.current
      const dy = a.targetY - a.curY
      a.curY += dy * 0.16
      if (Math.abs(dy) < 0.05) a.curY = a.targetY
      const v = Math.min(1, Math.abs(dy) / 60)
      if (lanternRef.current) {
        lanternRef.current.style.top = `${a.curY}px`
        lanternRef.current.style.transform = `translate(-50%,-50%) rotate(${(-dy * 0.05).toFixed(2)}deg)`
      }
      if (spillRef.current) {
        spillRef.current.style.top = `${a.curY}px`
        spillRef.current.style.opacity = String(0.8 + v * 0.2)
      }
      const flame = lanternRef.current?.querySelector('.lt-flame-scale')
      if (flame) {
        flame.style.transform = `scale(${1 + v * 0.1}, ${1 + v * 0.34})`
        flame.style.filter = `brightness(${1 + v * 0.4})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Start (and re-start, when the visible menu changes) resting on the active item.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const c = centerOf(pageRef.current)
      if (c !== null) {
        if (!anim.current.ready) { anim.current.curY = c; anim.current.ready = true }
        if (!anim.current.hovering && !anim.current.dragging) anim.current.targetY = c
        setLitKey(pageRef.current)
      }
    })
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, role])

  const onNavPointerMove = (e) => {
    if (anim.current.dragging) return
    anim.current.hovering = true
    const y = pointerY(e)
    anim.current.targetY = y
    lightNearest(y)
  }
  const onNavPointerLeave = () => {
    anim.current.hovering = false
    if (!anim.current.dragging) restOnActive()
  }
  const onLanternDown = (e) => {
    anim.current.dragging = true
    anim.current.hovering = true
    e.currentTarget.setPointerCapture(e.pointerId)
    anim.current.targetY = pointerY(e)
    e.preventDefault()
  }
  const onLanternMove = (e) => {
    if (!anim.current.dragging) return
    const y = pointerY(e)
    anim.current.targetY = y
    lightNearest(y)
  }
  const onLanternUp = () => {
    anim.current.dragging = false
    const k = nearestKey(anim.current.targetY)
    if (k) {
      const c = centerOf(k)
      if (c !== null) anim.current.targetY = c
      setLitKey(k)
      setPage(k)
    }
  }

  return (
    <aside className="w-64 shrink-0 text-slate-300 flex flex-col min-h-screen sticky top-0" style={{ background: 'linear-gradient(180deg,#171b23,#10131a)' }}>
      {/* Clinic brand */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center gap-3 relative z-10">
        {settings?.logo_url ? (
          <img src={settings.logo_url} alt="Clinic logo" className="w-10 h-10 rounded-lg object-contain bg-white" />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center text-white text-lg font-bold">
            {(settings?.clinic_name || 'C').charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <div className="text-white font-semibold truncate">{settings?.clinic_name || 'Clinic'}</div>
          <div className="text-xs text-slate-400">Management System</div>
        </div>
      </div>

      {/* Menu — Lantern navigation: the lantern follows the mouse and lights the item it rests on */}
      <nav
        ref={navRef}
        className="flex-1 overflow-y-auto py-3 relative"
        onPointerMove={onNavPointerMove}
        onPointerLeave={onNavPointerLeave}
        onScroll={() => { if (!anim.current.hovering && !anim.current.dragging) restOnActive() }}
      >
        <div ref={spillRef} className="lt-spill" aria-hidden="true" />
        <div
          ref={lanternRef}
          className="lt-lantern"
          aria-hidden="true"
          onPointerDown={onLanternDown}
          onPointerMove={onLanternMove}
          onPointerUp={onLanternUp}
        >
          <div className="lt-hang" aria-hidden="true" />
          <div ref={swingRef}>
            <LanternSvg />
          </div>
        </div>

        {MENU.map((group) => {
          const items = group.items.filter((i) => canAccess(role, i.key))
          if (items.length === 0) return null
          return (
            <div key={group.section} className="mb-2 relative z-10">
              <div className="pl-[74px] pr-5 pt-3 pb-1 text-[11px] font-semibold tracking-widest text-slate-500">
                {group.section}
              </div>
              {items.map((item) => {
                const lit = litKey === item.key
                return (
                  <button
                    key={item.key}
                    ref={(el) => { if (el) itemRefs.current.set(item.key, el); else itemRefs.current.delete(item.key) }}
                    onClick={() => {
                      setPage(item.key)
                      const c = centerOf(item.key)
                      if (c !== null) anim.current.targetY = c
                      setLitKey(item.key)
                    }}
                    className={`lt-link w-full flex items-center gap-3 pl-[74px] pr-4 py-2.5 text-sm transition-colors ${lit ? 'lt-lit' : 'hover:bg-slate-800/60 hover:text-white'}`}
                  >
                    <span className="lt-icon w-5 text-center">{item.icon}</span>
                    <span className="lt-label">{item.label}</span>
                    <span className="lt-pip" />
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-800 px-5 py-4 relative z-10">
        <div className="text-sm text-white font-medium truncate">{profile?.full_name}</div>
        <div className="text-xs text-slate-400">{ROLES[profile?.role] || profile?.role}</div>
        <button
          onClick={signOut}
          className="mt-3 w-full px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
        >
          Sign Out
        </button>
      </div>
    </aside>
  )
}
