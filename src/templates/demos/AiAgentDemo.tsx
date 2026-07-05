import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { DemoBar } from '../../components/DemoBar'
import { useScrollReveal, handleDemoAnchorClick } from '../../components/demoMotion'
import './aiagent.css'

type Service = { name: string; desc: string }
type Profile = {
  key: string
  emoji: string
  accent: string
  accent2: string
  ink: string
  name: string
  tagline: string
  hours: string
  address: string
  phone: string
  services: Service[]
  extra: string
}

const PRESETS: Profile[] = [
  {
    key: 'Dental', emoji: '🦷', accent: '#0EA5A0', accent2: '#14b8a6', ink: '#0f2e2b',
    name: 'Northside Dental', tagline: 'Gentle, modern family dentistry in the heart of Toronto.',
    hours: 'Mon–Fri 8am–5pm · Sat 9am–1pm · Closed Sunday',
    address: '210 Bloor Street West, Toronto, ON', phone: '(416) 555-0164',
    services: [
      { name: 'Cleanings & Checkups', desc: 'Routine care to keep your smile healthy.' },
      { name: 'Teeth Whitening', desc: 'Safe, professional brightening.' },
      { name: 'Invisalign', desc: 'Clear, comfortable aligners.' },
      { name: 'Crowns & Fillings', desc: 'Natural-looking restorations.' },
      { name: "Kids' Dentistry", desc: 'Friendly care kids enjoy.' },
      { name: 'Emergency Care', desc: 'Same-day slots for pain.' },
    ],
    extra: 'We accept most major insurance plans and offer direct billing. New patients are welcome with a free first consult.',
  },
  {
    key: 'Roofing', emoji: '🏠', accent: '#E5603A', accent2: '#f97316', ink: '#2a1810',
    name: 'PeakLine Roofing', tagline: 'Premium roofs built to outlast the weather — across the GTA.',
    hours: 'Mon–Sat 7am–7pm · 24/7 emergency line',
    address: 'Serving Toronto & the GTA', phone: '(416) 555-7663',
    services: [
      { name: 'Roof Replacement', desc: 'Asphalt, metal, and flat roofs.' },
      { name: 'Repairs & Leaks', desc: 'Fast, lasting fixes.' },
      { name: 'Inspections', desc: 'Free written assessment.' },
      { name: 'Eaves & Gutters', desc: 'Seamless installs.' },
    ],
    extra: 'Free quotes and 25-year workmanship warranty. We handle insurance claims directly. Financing from $99/mo available.',
  },
  {
    key: 'Café', emoji: '☕', accent: '#B5742E', accent2: '#d98a3d', ink: '#2a1d10',
    name: 'Maple & Bean', tagline: 'Small-batch coffee and fresh-baked everything.',
    hours: 'Mon–Fri 7am–6pm · Sat–Sun 8am–5pm',
    address: '88 Ossington Avenue, Toronto, ON', phone: '(416) 555-2271',
    services: [
      { name: 'Espresso Bar', desc: 'House-roasted single origins.' },
      { name: 'Fresh Bakery', desc: 'Croissants, sourdough, cakes.' },
      { name: 'Brunch', desc: 'All-day weekend brunch.' },
      { name: 'Catering', desc: 'Office & event catering.' },
    ],
    extra: 'We have vegan and gluten-free options. Free wifi, dog-friendly patio. Order ahead by phone for pickup.',
  },
  {
    key: 'Salon', emoji: '💇', accent: '#C2557E', accent2: '#e07a9f', ink: '#2e1320',
    name: 'Lumière Studio', tagline: 'A calm, modern studio for hair, colour, and spa.',
    hours: 'Tue–Sat 9am–7pm · Closed Sun & Mon',
    address: '64 Ossington Avenue, Toronto, ON', phone: '(416) 555-0173',
    services: [
      { name: 'Cut & Style', desc: "Women's & men's." },
      { name: 'Colour & Balayage', desc: 'Hand-painted, lived-in.' },
      { name: 'Spa & Nails', desc: 'Mani, pedi, facials.' },
      { name: 'Bridal', desc: 'By consultation.' },
    ],
    extra: 'Book online or by phone. First-time guests get 15% off. We use sulfate-free, cruelty-free products.',
  },
]

// --- helpers to (de)serialize the services textarea ("Name — description" per line) ---
const servicesToText = (s: Service[]) => s.map((x) => (x.desc ? `${x.name} — ${x.desc}` : x.name)).join('\n')
const textToServices = (t: string): Service[] =>
  t.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const m = line.split(/\s+[—-]\s+/)
    return { name: m[0].trim(), desc: (m[1] || '').trim() }
  })

const greetingFor = (p: Profile) =>
  `👋 Hi! I'm the ${p.name} assistant. Ask me about hours, services, or how to get in touch.`

// Fallback "brain" — used when the Claude backend isn't reachable. Profile-aware.
function localReply(input: string, p: Profile): string {
  const t = input.toLowerCase()
  const svcList = p.services.map((s) => s.name).join(', ')
  if (/(hour|open|close|time|today)/.test(t)) return p.hours ? `Our hours are: ${p.hours}.` : `Please call us at ${p.phone} for our hours.`
  if (/(where|location|address|find|park|direction)/.test(t)) return p.address ? `You'll find us at ${p.address}.` : `Call us at ${p.phone} and we'll point you the right way.`
  if (/(phone|call|number|contact|reach|email)/.test(t)) return `The best way to reach us is ${p.phone}.`
  if (/(book|appoint|schedule|reserve|order|quote)/.test(t)) return `Happy to help! Tap the button at the top of the page or call ${p.phone} and we'll get you booked.`
  if (/(service|offer|do you|provide|treat|menu|sell)/.test(t)) return svcList ? `We offer ${svcList}. Which would you like to know more about?` : `Give us a call at ${p.phone} and we'll walk you through what we offer.`
  if (/(price|cost|how much|fee|expensive|rate)/.test(t)) return `Pricing depends on what you need — call ${p.phone} or book a visit and we'll give you a clear quote up front.`
  if (/(hello|hi|hey|good morning|good afternoon)/.test(t)) return `Hi there! 😊 How can I help — hours, services, or getting in touch?`
  if (/(thank|thanks|cheers|great|awesome)/.test(t)) return `You're welcome! Anything else I can help with?`
  // naive knowledge search over services + extra
  const corpus = `${p.extra} ${p.services.map((s) => `${s.name} ${s.desc}`).join('. ')}`
  const words = t.split(/\W+/).filter((w) => w.length > 3)
  const sentences = corpus.split(/(?<=[.!?])\s+/).filter(Boolean)
  const hit = sentences.find((s) => words.some((w) => s.toLowerCase().includes(w)))
  if (hit) return hit.trim()
  return `Great question! For the details I'd point you to ${p.phone}, or use the button at the top to get started. Anything else I can help with?`
}

type Msg = { from: 'bot' | 'user'; text: string }

export default function AiAgentDemo() {
  useScrollReveal()
  const [profile, setProfile] = useState<Profile>(PRESETS[0])
  const [configOpen, setConfigOpen] = useState(false)
  const [open, setOpen] = useState(true)
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: greetingFor(PRESETS[0]) }])
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, typing, open])

  function loadPreset(p: Profile) {
    setProfile(p)
    setMsgs([{ from: 'bot', text: greetingFor(p) }])
  }
  function patch(field: keyof Profile, value: string) {
    setProfile((p) => ({ ...p, [field]: field === 'services' ? (textToServices(value) as never) : value }))
  }
  const restartChat = () => setMsgs([{ from: 'bot', text: greetingFor(profile) }])

  async function send(text: string) {
    const clean = text.trim()
    if (!clean || typing) return
    const next = [...msgs, { from: 'user' as const, text: clean }]
    setMsgs(next)
    setInput('')
    setTyping(true)

    let reply = ''
    try {
      const res = await fetch('api/ai-agent.php', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.from === 'bot' ? 'assistant' : 'user', content: m.text })),
          business: {
            name: profile.name,
            tagline: profile.tagline,
            hours: profile.hours,
            address: profile.address,
            phone: profile.phone,
            services: profile.services.map((s) => (s.desc ? `${s.name} (${s.desc})` : s.name)).join('; '),
            extra: profile.extra,
          },
        }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; reply?: string }
      reply = res.ok && json.ok && json.reply ? json.reply : localReply(clean, profile)
    } catch {
      reply = localReply(clean, profile)
    }
    setTimeout(() => {
      setMsgs((m) => [...m, { from: 'bot', text: reply }])
      setTyping(false)
    }, 450)
  }

  const servicesText = useMemo(() => servicesToText(profile.services), [profile.services])
  const themeStyle = {
    ['--a-teal' as string]: profile.accent,
    ['--a-teal2' as string]: profile.accent,
    ['--a-mint' as string]: profile.accent2,
    ['--a-ink' as string]: profile.ink,
  } as CSSProperties

  return (
    <div className="t-ai" onClick={handleDemoAnchorClick} style={themeStyle}>
      <DemoBar name="AI Assistant" industry="SaaS App" />

      {/* IdealDevOps customizer (not part of the client site) */}
      <div className="ai-config">
        <div className="wrapa ai-config-top">
          <div className="lead">
            ⚡ This is a <b>live, configurable</b> assistant — edit the business and the page + bot update instantly.
          </div>
          <button className="ai-config-toggle" onClick={() => setConfigOpen((v) => !v)}>
            {configOpen ? 'Hide editor ▲' : '⚙️ Customize this assistant'}
          </button>
        </div>
        {configOpen && (
          <div className="wrapa ai-config-body">
            <div className="ai-presets">
              <span>Quick presets:</span>
              {PRESETS.map((p) => (
                <button key={p.key} className={p.key === profile.key ? 'on' : ''} onClick={() => loadPreset(p)}>
                  {p.emoji} {p.key}
                </button>
              ))}
            </div>
            <div className="ai-grid">
              <div className="ai-field">
                <label>Business name</label>
                <input value={profile.name} onChange={(e) => patch('name', e.target.value)} />
              </div>
              <div className="ai-field">
                <label>Phone</label>
                <input value={profile.phone} onChange={(e) => patch('phone', e.target.value)} />
              </div>
              <div className="ai-field full">
                <label>Tagline</label>
                <input value={profile.tagline} onChange={(e) => patch('tagline', e.target.value)} />
              </div>
              <div className="ai-field">
                <label>Hours</label>
                <input value={profile.hours} onChange={(e) => patch('hours', e.target.value)} />
              </div>
              <div className="ai-field">
                <label>Address</label>
                <input value={profile.address} onChange={(e) => patch('address', e.target.value)} />
              </div>
              <div className="ai-field full">
                <label>Services</label>
                <textarea
                  value={servicesText}
                  onChange={(e) => patch('services', e.target.value)}
                  rows={4}
                />
                <div className="hint">One per line · format: <code>Name — short description</code></div>
              </div>
              <div className="ai-field full">
                <label>Anything else the bot should know</label>
                <textarea
                  value={profile.extra}
                  onChange={(e) => patch('extra', e.target.value)}
                  rows={3}
                  placeholder="Insurance, policies, parking, promotions, FAQs…"
                />
                <div className="hint">Paste hours, pricing notes, FAQs — the assistant uses all of it.</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <nav className="anav">
        <div className="alogo">
          <i>{profile.emoji}</i> {profile.name}
        </div>
        <div className="anav-links">
          <a href="#aserv">Services</a>
          <a href="#ainfo">Visit</a>
          <a href="#ainfo" className="abtn">Book / Contact</a>
        </div>
      </nav>

      {/* hero */}
      <header className="wrapa ahero">
        <div>
          <div className="apill" data-reveal>✨ Now with a 24/7 AI assistant</div>
          <h1 data-reveal data-reveal-delay="0.08s">
            {profile.name}
          </h1>
          <p data-reveal data-reveal-delay="0.18s">{profile.tagline}</p>
          <div className="ahero-cta" data-reveal data-reveal-delay="0.26s">
            <a href="#ainfo" className="abtn">Book / Contact</a>
            <a href="#aserv" className="abtn abtn-ghost">Our services</a>
          </div>
        </div>
        <div className="ahero-card" data-reveal data-reveal-kind="zoom" data-reveal-delay="0.15s">
          <h3>Ask our assistant 👉</h3>
          <div className="li">💬 <b>Open the chat</b> bottom-right</div>
          <div className="li">⚡ Instant answers, 24/7</div>
          <div className="li">📅 Helps visitors book & contact</div>
          <div className="li">🧠 Trained on this business</div>
        </div>
      </header>

      {/* services */}
      <section id="aserv">
        <div className="wrapa ahead" data-reveal>
          <span>What we do</span>
          <h2>Our services</h2>
        </div>
        <div className="wrapa aserv">
          {profile.services.map((s, i) => (
            <div className="acard" key={s.name + i} data-reveal data-reveal-delay={`${(i % 3) * 0.08}s`}>
              <div className="ic">{profile.emoji}</div>
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* info band */}
      <section id="ainfo" className="ainfo">
        <div className="wrapa grid">
          <div data-reveal><h3>Hours</h3><p>{profile.hours}</p></div>
          <div data-reveal data-reveal-delay="0.1s"><h3>Find Us</h3><p>{profile.address}<br />{profile.phone}</p></div>
          <div data-reveal data-reveal-delay="0.2s"><h3>Good to know</h3><p>{profile.extra}</p></div>
        </div>
      </section>

      <footer className="afoot">© 2026 {profile.name} · {profile.address} · {profile.phone}</footer>

      {/* ===== AI chat widget ===== */}
      <div className="aw">
        {open && (
          <div className="aw-panel" role="dialog" aria-label="AI assistant chat">
            <div className="aw-head">
              <div className="av">🤖</div>
              <div>
                <div className="nm">{profile.name} Assistant</div>
                <div className="st"><span className="dot" /> Online · replies instantly</div>
              </div>
              <button className="restart" onClick={restartChat} title="New chat" aria-label="New chat">↻</button>
              <button className="x" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
            </div>
            <div className="aw-body" ref={bodyRef}>
              {msgs.map((m, i) => (
                <div key={i} className={`aw-msg ${m.from}`}>{m.text}</div>
              ))}
              {typing && (
                <div className="aw-typing" aria-label="Assistant is typing"><i /><i /><i /></div>
              )}
            </div>
            <div className="aw-quick">
              {['What are your hours?', 'What services do you offer?', 'How do I book?', 'Where are you?'].map((q) => (
                <button key={q} onClick={() => send(q)}>{q}</button>
              ))}
            </div>
            <form className="aw-input" onSubmit={(e) => { e.preventDefault(); send(input) }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" aria-label="Message" />
              <button type="submit" disabled={typing || !input.trim()} aria-label="Send">➤</button>
            </form>
            <div className="aw-note">Powered by Claude · demo answers work offline</div>
          </div>
        )}
        <button className="aw-bubble" onClick={() => setOpen((v) => !v)} aria-label="Toggle assistant" style={{ position: 'relative' }}>
          {open ? '×' : '💬'}
          {!open && <span className="ping" />}
        </button>
      </div>
    </div>
  )
}
