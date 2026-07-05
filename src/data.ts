// ============================================================
// Content for the IdealDevOps site. Edit here — components are
// purely presentational and map over these arrays.
// ============================================================

export const CONTACT_EMAIL = 'quote@idealdevops.com'

// Section links scroll within the homepage (handled in Nav, not via #anchors —
// hash routing owns the URL hash).
export type NavLink = { label: string; id: string }
export const NAV_LINKS: NavLink[] = [
  { label: '~/services', id: 'services' },
  { label: '~/work', id: 'work' },
  { label: '~/pricing', id: 'pricing' },
  { label: '~/about', id: 'about' },
]

export type Stat = { n: string; l: string }
export const STATS: Stat[] = [
  { n: '5-day', l: 'Typical turnaround' },
  { n: 'Full-stack', l: 'React · Node · PHP' },
  { n: 'CS Degree', l: '+ Blockchain cert' },
]

export const MARQUEE = [
  'React', 'Node.js', 'TypeScript', 'Python', 'PHP', 'Tailwind',
  'SQLite', 'REST APIs', 'Automation', 'Blockchain',
]

// Terminal hero typewriter sequence.
export type TermLine = { t: 'cmd' | 'ok' | 'idle'; s: string }
export const TERMINAL_LINES: TermLine[] = [
  { t: 'cmd', s: 'idealdevops init --client "your business"' },
  { t: 'ok', s: '✓ project scaffolded' },
  { t: 'cmd', s: 'idealdevops build --stack react,node,php' },
  { t: 'ok', s: '✓ build passed · 0 errors' },
  { t: 'cmd', s: 'idealdevops deploy --target plesk' },
  { t: 'ok', s: '✓ shipped in 5 days → https://your-site.com' },
  { t: 'idle', s: 'ready for the next project ▌' },
]

export type Service = { id: string; icon: string; title: string; body: string; tags: string[] }
export const SERVICES: Service[] = [
  {
    id: '01', icon: '🌐', title: 'Business Websites',
    body: 'Fast, mobile-first websites for contractors, trades, and local businesses. Built to look credible and convert visitors into calls.',
    tags: ['Responsive', 'SEO-ready', 'Contact forms', 'Fast hosting'],
  },
  {
    id: '02', icon: '⚙️', title: 'Custom Web Apps',
    body: 'Dashboards, admin panels, booking systems, and internal tools tailored to how your business actually works.',
    tags: ['React', 'Node / PHP', 'Databases', 'Auth'],
  },
  {
    id: '03', icon: '🛒', title: 'E-Commerce & Delivery',
    body: 'Online storefronts with product management, order flow, and same-day delivery logic — built and deployed end to end.',
    tags: ['Cart & checkout', 'Admin dashboard', 'Order tracking'],
  },
  {
    id: '04', icon: '🤖', title: 'Automation & Tools',
    body: 'Trading dashboards, data tools, and process automation that save you hours every week and remove manual busywork.',
    tags: ['Python', 'APIs', 'Bots', 'Scheduling'],
  },
  {
    id: '05', icon: '🧠', title: 'AI Agents & Assistants',
    body: 'Custom AI chat assistants that answer customer questions, qualify leads, and book appointments 24/7 — trained on your business and wired to your site.',
    tags: ['Claude API', 'Chat widget', 'Lead capture', '24/7'],
  },
  {
    id: '06', icon: '⚡', title: 'Never-Miss-a-Lead System',
    body: 'Every enquiry gets an instant auto-reply, an SMS alert straight to your phone, and lands in a simple inbox — so you call back in seconds and win the job.',
    tags: ['Instant reply', 'SMS alerts', 'Lead inbox', 'Speed-to-lead'],
  },
]

export type Project = { cat: string; title: string; body: string; stack: string }
export const PROJECTS: Project[] = [
  { cat: 'Business Website', title: 'Crown Works Inc.', body: 'Multi-page marketing site for a GTA construction & restoration company, with a custom contact backend.', stack: 'React · TypeScript · Tailwind · PHP' },
  { cat: 'E-Commerce Platform', title: 'Same-Day Delivery Store', body: 'Full storefront with product catalog, cart, GTA delivery logic, and a functional admin dashboard.', stack: 'React · PHP · SQLite' },
  { cat: 'Web App', title: 'Trading Dashboard', body: 'Live mobile trading dashboard paired with an automated strategy engine and real-time data feeds.', stack: 'Python · React · REST APIs' },
  { cat: 'Business Website', title: 'Zeni Contracting', body: 'Self-contained single-file site for a finish-carpentry business — fast, clean, and easy to deploy.', stack: 'HTML · CSS · JS' },
  { cat: 'SaaS Tool', title: 'Sports Research Suite', body: 'Data dashboard with secure login and an AI integration layer for research and analysis workflows.', stack: 'JWT Auth · API · PHP Proxy' },
  { cat: 'Automation', title: 'Strategy Bot Engine', body: 'Algorithmic engine with position sizing, risk controls, and backtesting on historical market data.', stack: 'Python · MT5 · Backtesting' },
]

export type Cred = { yr: string; title: string; sub: string }
export const CREDS: Cred[] = [
  { yr: '2023', title: 'Blockchain Development', sub: 'George Brown College · Certificate · GPA 3.24' },
  { yr: '2017', title: 'B.Sc. Informatics', sub: 'University of Tirana · WES-assessed Canadian equivalent' },
  { yr: 'Now', title: 'Full-Stack Web Development', sub: 'React · Node · TypeScript · Python · PHP' },
]

// Pricing — edit these numbers freely to match what you quote.
export type Pkg = {
  name: string
  price: string
  unit: string
  blurb: string
  features: string[]
  popular?: boolean
}
export const PACKAGES: Pkg[] = [
  {
    name: 'Starter Site',
    price: '$750',
    unit: 'one-time',
    blurb: 'A clean 1–3 page site to get a business online fast.',
    features: ['Up to 3 pages', 'Mobile-first design', 'Contact form', 'Live in ~5 days'],
  },
  {
    name: 'Business Site',
    price: '$1,800',
    unit: 'one-time',
    blurb: 'A custom multi-page site built to win and convert leads.',
    features: ['Custom design', 'Up to 8 pages', 'SEO setup', 'Copy guidance', 'Analytics'],
    popular: true,
  },
  {
    name: 'Custom App / Store',
    price: "Let's talk",
    unit: 'quoted',
    blurb: 'Dashboards, e-commerce, booking systems, and automation.',
    features: ['Scoped to your needs', 'Database & auth', 'Admin panel', 'Integrations'],
  },
]

export const CARE_PLAN = {
  price: '$200',
  unit: '/mo',
  text: 'Hosting, security updates, backups, and small edits — I keep your site fast and current so you never think about it.',
}

export const AI_PLAN = {
  price: '$500',
  unit: 'setup + $99/mo',
  text: 'A custom AI assistant trained on your business — answers questions, captures leads, and books appointments around the clock. Add it to any site.',
}

export const LEAD_PLAN = {
  price: '$400',
  unit: 'setup + $149/mo',
  text: 'Never miss a job again — instant auto-reply to every enquiry, an SMS alert to your phone, and a simple inbox that tracks each lead from new to won. One extra job pays for the year.',
}

// ---- Contractor Growth Plan (the bundled offer) ----
export type Pillar = { icon: string; title: string; desc: string; to?: string }
export const GROWTH_PILLARS: Pillar[] = [
  { icon: '🌐', title: 'A site that sells', desc: 'Fast, modern, mobile-first — built to turn visitors into phone calls.', to: '/templates' },
  { icon: '⚡', title: 'Never miss a lead', desc: 'Instant auto-reply + an SMS to your phone the moment someone enquires.', to: '/templates/speedlead' },
  { icon: '🤖', title: '24/7 AI assistant', desc: 'Answers questions and books jobs day and night, trained on your business.', to: '/templates/ai-agent' },
  { icon: '🛡️', title: 'Hosting & care', desc: 'Security, backups, updates, and edits — handled, so you never think about it.' },
]

export type GrowthStep = { n: string; t: string; d: string }
export const GROWTH_STEPS: GrowthStep[] = [
  { n: '01', t: 'Pick a plan', d: 'Choose Starter or Pro — or tell me exactly what you need.' },
  { n: '02', t: 'I set it up', d: 'Your site, assistant, and lead system go live in days, not months.' },
  { n: '03', t: 'Win more jobs', d: 'Every lead gets answered in seconds. You just close them.' },
]

export type GrowthPlan = {
  name: string
  price: string
  unit: string
  setup: string
  blurb: string
  features: string[]
  popular?: boolean
  cta: string
}
export const GROWTH_PLANS: GrowthPlan[] = [
  {
    name: 'Starter Growth', price: '$249', unit: '/mo', setup: '+ $300 one-time setup',
    blurb: 'A professional site that captures every lead.',
    features: ['Custom mobile-first website', 'Never-miss-a-lead alerts (instant reply + SMS)', 'Hosting, security & backups', 'Small edits whenever you need'],
    cta: 'Start with Starter',
  },
  {
    name: 'Pro Growth', price: '$399', unit: '/mo', setup: '+ $300 one-time setup',
    blurb: 'The full system to win more jobs, hands-off.',
    features: ['Everything in Starter', '24/7 AI assistant (answers + books)', 'Full lead inbox + status tracking', 'Google review automation', 'Priority support + monthly report'],
    popular: true,
    cta: 'Get Pro Growth',
  },
]

export type FaqItem = { q: string; a: string }
export const GROWTH_FAQ: FaqItem[] = [
  { q: 'Do I own my website?', a: 'Yes — the site is yours. The monthly plan covers hosting, the lead system, the AI assistant, and ongoing support and edits.' },
  { q: 'How fast can it go live?', a: 'Most setups are live within a week — simple sites in just a few days.' },
  { q: 'Is there a long contract?', a: 'No long lock-in. It’s month-to-month after the initial setup — most clients stay because it keeps paying for itself.' },
  { q: 'Do you work with my industry?', a: 'If you’re a local service business — roofing, trades, contracting, salons, restaurants — yes. Everything is tailored to your trade.' },
  { q: 'What does the AI assistant actually do?', a: 'It answers customer questions 24/7, captures their details, and helps them book — so you never lose an after-hours enquiry.' },
]

export type Step = { num: string; title: string; body: string }
export const STEPS: Step[] = [
  { num: '01', title: 'Talk', body: 'We discuss your business, goals, and what you need the site or tool to do.' },
  { num: '02', title: 'Preview', body: 'I build a free mockup so you see exactly what you’re getting before you commit.' },
  { num: '03', title: 'Build', body: 'I develop the full project — design, code, content, and testing.' },
  { num: '04', title: 'Launch', body: 'I deploy it live and handle hosting, updates, and any edits you need.' },
]
