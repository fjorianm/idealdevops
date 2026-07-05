import { useMemo, useRef, useState } from 'react'
import { DemoBar } from '../../components/DemoBar'
import './speedlead.css'

const BIZ = 'Apex Roofing'
const STATUS_ORDER = ['New', 'Contacted', 'Quoted', 'Won'] as const
type Status = (typeof STATUS_ORDER)[number]

type Lead = {
  id: number
  name: string
  phone: string
  service: string
  ts: number
  status: Status
  respSec: number | null
  fresh?: boolean
}

const now = Date.now()
const SEED: Lead[] = [
  { id: 1, name: 'Sarah M.', phone: '(416) 555-0922', service: 'Roof leak', ts: now - 11 * 60000, status: 'Contacted', respSec: 7 },
  { id: 2, name: 'Dave R.', phone: '(905) 555-0481', service: 'New roof quote', ts: now - 47 * 60000, status: 'Quoted', respSec: 9 },
  { id: 3, name: 'Tony L.', phone: '(647) 555-0310', service: 'Eaves repair', ts: now - 182 * 60000, status: 'Won', respSec: 6 },
]

const SERVICES = ['Roof replacement', 'Repair / leak', 'Free inspection', 'Eaves & gutters', 'Other']

function timeAgo(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  return `${h} hr${h > 1 ? 's' : ''} ago`
}

type Notif = { id: number; name: string; phone: string; service: string }

export default function SpeedLeadDemo() {
  const [leads, setLeads] = useState<Lead[]>(SEED)
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: '', message: '' })
  const [notifs, setNotifs] = useState<Notif[]>([])
  const [custReply, setCustReply] = useState<string | null>(null)
  const idRef = useRef(100)

  const clock = useMemo(() => {
    const d = new Date()
    const hh = d.getHours() % 12 || 12
    const mm = d.getMinutes().toString().padStart(2, '0')
    return {
      time: `${hh}:${mm}`,
      date: d.toLocaleDateString('en-CA', { weekday: 'long', month: 'short', day: 'numeric' }),
    }
  }, [])

  const wonCount = leads.filter((l) => l.status === 'Won').length

  function set(field: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [field]: v }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const name = form.name.trim()
    const phone = form.phone.trim()
    if (!name || !phone) return
    const id = ++idRef.current
    const service = form.service || 'General enquiry'

    const lead: Lead = { id, name, phone, service, ts: Date.now(), status: 'New', respSec: null, fresh: true }
    setLeads((ls) => [lead, ...ls])

    // Fire the real backend (best-effort; the demo UI runs regardless).
    fetch('api/lead.php', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...form, name, phone, service }),
    }).catch(() => {})

    setCustReply(`Hi ${name}! Thanks for reaching out to ${BIZ} — we've got your request and will call you within 15 minutes. ⚡`)
    setNotifs((n) => [{ id, name, phone, service }, ...n].slice(0, 3))
    setForm({ name: '', phone: '', email: '', service: '', message: '' })

    // The auto-reply "responds" in a few seconds — show the speed badge.
    const secs = 6 + Math.floor(Math.random() * 7)
    setTimeout(() => {
      setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, respSec: secs, fresh: false } : l)))
    }, 1300)
  }

  function advance(id: number) {
    setLeads((ls) =>
      ls.map((l) => {
        if (l.id !== id) return l
        const i = STATUS_ORDER.indexOf(l.status)
        return { ...l, status: STATUS_ORDER[(i + 1) % STATUS_ORDER.length] }
      }),
    )
  }

  return (
    <div className="t-lead">
      <DemoBar name="SpeedLead" industry="Lead System" />

      <div className="lead-bar">
        <div className="lead-logo">
          <i>⚡</i> Speed<span>Lead</span>
        </div>
        <div className="lead-live">
          <span className="d" /> Live demo — submit the form and watch
        </div>
      </div>

      <div className="wrapl lead-hero">
        <h1>
          Never miss a lead <em>again.</em>
        </h1>
        <p>
          Every enquiry triggers an instant auto-reply to the customer, an SMS alert to the owner's
          phone, and a tidy inbox — so you call back in seconds, not hours. Fill the form on the
          left and watch all three happen.
        </p>
        <div className="lead-stats">
          <div className="lead-stat">
            <div className="n">9s</div>
            <div className="l">Your avg reply time</div>
          </div>
          <div className="lead-stat warn">
            <div className="n">3 hrs</div>
            <div className="l">Industry avg reply</div>
          </div>
          <div className="lead-stat">
            <div className="n">{leads.length}</div>
            <div className="l">Leads captured</div>
          </div>
          <div className="lead-stat">
            <div className="n">{wonCount}</div>
            <div className="l">Jobs won</div>
          </div>
        </div>
      </div>

      <div className="wrapl lead-main">
        {/* customer side */}
        <div className="lead-left">
          <div className="lead-site">
            <div className="urlbar">
              <span className="dot" /><span className="dot" /><span className="dot" />
              &nbsp;&nbsp;https://apexroofing.ca
            </div>
            <div className="body">
              <h3>Get a free roofing quote</h3>
              <div className="sub">We reply in minutes — not days.</div>
              <form className="lead-form" onSubmit={submit}>
                <div className="two">
                  <input placeholder="Your name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-label="Name" />
                  <input placeholder="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-label="Phone" />
                </div>
                <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => set('email', e.target.value)} aria-label="Email" />
                <select value={form.service} onChange={(e) => set('service', e.target.value)} aria-label="Service">
                  <option value="">What do you need?</option>
                  {SERVICES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <textarea placeholder="Tell us about the job…" rows={2} value={form.message} onChange={(e) => set('message', e.target.value)} aria-label="Message" />
                {/* honeypot */}
                <input style={{ position: 'absolute', left: '-9999px' }} tabIndex={-1} autoComplete="off" value="" onChange={() => {}} aria-hidden="true" />
                <button className="send" type="submit">Get my free quote →</button>
                <div className="lead-hint">Demo only — no real messages are sent here.</div>
              </form>
            </div>
          </div>

          {/* what the customer instantly gets */}
          <div className={`lead-cust ${custReply ? '' : 'empty'}`}>
            <div className="h">📩 Customer gets — instantly</div>
            <div className="bubble">
              {custReply || 'Submit the form and the auto-reply the customer receives shows up here.'}
            </div>
          </div>

          {/* owner's phone */}
          <div className="lead-phone" aria-hidden="true">
            <div className="scr">
              <div className="clock">{clock.time}</div>
              <div className="date">{clock.date}</div>
              {notifs.length === 0 ? (
                <div className="empty-note">Owner's phone — a new-lead alert lands here the moment someone submits.</div>
              ) : (
                notifs.map((n) => (
                  <div className="lead-notif" key={n.id}>
                    <div className="ic">⚡</div>
                    <div style={{ minWidth: 0 }}>
                      <div className="t">
                        SpeedLead <small>now</small>
                      </div>
                      <div className="b">
                        New lead: <b>{n.name}</b> · {n.phone}
                        {n.service ? ` · ${n.service}` : ''} — call them back!
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* owner dashboard */}
        <div className="lead-dash">
          <div className="lead-dash-head">
            <h3>⚡ Lead inbox</h3>
            <div className="count">{leads.length} leads · tap a status to advance it</div>
          </div>
          <div className="lead-inbox">
            {leads.map((l) => (
              <div className={`lead-row ${l.fresh ? 'fresh' : ''}`} key={l.id}>
                <div className="who">
                  <div className="nm">
                    {l.name}
                    <span className="svc">{l.service}</span>
                    {l.respSec != null ? (
                      <span className="lead-resp fast">⚡ replied {l.respSec}s</span>
                    ) : (
                      <span className="lead-resp pending">⏱ replying…</span>
                    )}
                  </div>
                  <div className="sub">{l.phone}</div>
                </div>
                <div className="lead-right">
                  <div className="lead-time">{timeAgo(l.ts)}</div>
                  <span className={`lead-pill ${l.status}`} onClick={() => advance(l.id)} title="Click to advance">
                    {l.status}
                    <span className="hintx">▸</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
