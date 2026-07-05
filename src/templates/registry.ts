// Lightweight metadata for the gallery + homepage teaser. The heavy demo
// components live in ./demos and are code-split separately (see DemoPage).

export type TemplateMeta = {
  slug: string
  name: string
  industry: string
  tagline: string
  accent: string // demo's signature colour (for badges/links)
  thumb: string // CSS background for the gallery thumbnail
  thumbText: string // readable text colour on the thumbnail
  emoji: string
  features: string[]
  badge?: string // optional ribbon, e.g. "App · subscription"
}

export const TEMPLATES: TemplateMeta[] = [
  {
    slug: 'construction',
    name: 'Crown Build',
    industry: 'Construction',
    tagline: 'Solid, industrial site for contractors & restoration crews.',
    accent: '#FF6A1A',
    thumb: 'linear-gradient(135deg,#1b1b1e 0%,#2a2a2e 55%,#332417 100%)',
    thumbText: '#FF6A1A',
    emoji: '🏗️',
    features: ['Project gallery', 'Quote request', 'Trust signals'],
  },
  {
    slug: 'restaurant',
    name: 'Tavolina',
    industry: 'Restaurant / Café',
    tagline: 'Warm, appetizing site with menu & reservations.',
    accent: '#C65D3B',
    thumb: 'linear-gradient(135deg,#f4ead9 0%,#efe0c8 50%,#e7cdb4 100%)',
    thumbText: '#7a3b22',
    emoji: '🍽️',
    features: ['Menu', 'Gallery', 'Reservations'],
  },
  {
    slug: 'trades',
    name: 'RapidPro',
    industry: 'Trades · HVAC · Electrical',
    tagline: 'Urgent, conversion-focused site with emergency call CTA.',
    accent: '#3DA9FC',
    thumb: 'linear-gradient(135deg,#071a30 0%,#0d3a6b 60%,#114e8f 100%)',
    thumbText: '#7fc4ff',
    emoji: '🔧',
    features: ['Emergency CTA', 'Service areas', 'Online booking'],
  },
  {
    slug: 'northcrest',
    name: 'Northcrest',
    industry: 'Custom Home Builder',
    tagline: 'Premium, portfolio-first site for custom home builders — with clickable project pages.',
    accent: '#9c7c4f',
    thumb: 'linear-gradient(135deg,#211e1a 0%,#4a4034 55%,#a8967c 100%)',
    thumbText: '#e6d5b8',
    emoji: '🏡',
    features: ['Project portfolio', 'Project detail pages', 'Consult booking'],
  },
  {
    slug: 'salon',
    name: 'Lumière',
    industry: 'Salon / Spa / Barber',
    tagline: 'Airy, refined site with services, pricing & booking.',
    accent: '#C8A24A',
    thumb: 'linear-gradient(135deg,#f8e9ec 0%,#f1ddd5 55%,#ecd6c2 100%)',
    thumbText: '#9b6b3a',
    emoji: '✂️',
    features: ['Service menu', 'Gallery', 'Book appointment'],
  },
  {
    slug: 'summitroof',
    name: 'SummitRoof',
    industry: 'Roofing',
    tagline: 'Bold, premium roofing brand with a PHP lead-capture quote form.',
    accent: '#E5484D',
    thumb: 'linear-gradient(135deg,#14171c 0%,#1d222b 55%,#3a1d1f 100%)',
    thumbText: '#ff8a8d',
    emoji: '🏠',
    features: ['Quote form (PHP)', 'Warranty', 'Financing'],
  },
  {
    slug: 'topshield',
    name: 'TopShield',
    industry: 'Roofing',
    tagline: 'Bright, friendly roofing site with a live instant-estimate calculator.',
    accent: '#1E88E5',
    thumb: 'linear-gradient(135deg,#e7f1fb 0%,#cfe6fb 55%,#bfe6cf 100%)',
    thumbText: '#1565C0',
    emoji: '🛡️',
    features: ['Instant estimator', 'Reviews', 'Online booking'],
  },
  {
    slug: 'speedlead',
    name: 'SpeedLead',
    industry: 'Lead System · SaaS',
    tagline: 'Never miss a lead — instant auto-reply, owner SMS alert, and a live lead inbox.',
    accent: '#22c55e',
    thumb: 'linear-gradient(135deg,#0b1410 0%,#0f3a24 55%,#16a34a 100%)',
    thumbText: '#86efac',
    emoji: '⚡',
    features: ['Instant auto-reply', 'Owner SMS alert', 'Lead inbox'],
    badge: 'App · sells on subscription',
  },
  {
    slug: 'ai-agent',
    name: 'AI Assistant',
    industry: 'AI · SaaS App',
    tagline: 'A 24/7 website chat assistant powered by Claude — try it live, sell it monthly.',
    accent: '#14b8a6',
    thumb: 'linear-gradient(135deg,#0f2e2b 0%,#0b8f8a 55%,#14b8a6 100%)',
    thumbText: '#9ff0ea',
    emoji: '🤖',
    features: ['Live chat (Claude)', 'Lead capture', 'Works offline'],
    badge: 'App · AI · subscription',
  },
  {
    slug: 'invoice',
    name: 'InvoiceFlow',
    industry: 'SaaS App · Invoicing',
    tagline: 'A working invoice generator you can resell to clients on subscription.',
    accent: '#818cf8',
    thumb: 'linear-gradient(135deg,#13152033 0%,#1c2030 50%,#312e6b 100%),linear-gradient(135deg,#15161d,#1c2030)',
    thumbText: '#c7d2fe',
    emoji: '🧾',
    features: ['Live builder', 'PDF export', 'Recurring revenue'],
    badge: 'App · sells on subscription',
  },
]

export const getTemplate = (slug: string | undefined) =>
  TEMPLATES.find((t) => t.slug === slug)
