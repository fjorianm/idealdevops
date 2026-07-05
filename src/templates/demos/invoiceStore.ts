// InvoiceFlow data layer.
// Unified async API used by the UI. Auto-detects a PHP backend (when deployed
// to Plesk) and otherwise runs fully in the browser via localStorage.

export type InvoiceType = 'invoice' | 'quote' | 'proforma'
export type Status = 'Draft' | 'Sent' | 'Partial' | 'Paid'
export type Recur = 'none' | 'weekly' | 'monthly' | 'yearly'
export type Item = { id: number; desc: string; qty: number; unit: string; rate: number }
export type Invoice = {
  id: string
  number: string
  type: InvoiceType
  status: Status
  recurring: Recur
  paidAmount: number
  currency: string
  date: string
  due: string
  bizName: string
  bizDetail: string
  logo: string
  clientName: string
  clientEmail: string
  clientDetail: string
  items: Item[]
  taxRate: number
  discount: number
  notes: string
  updatedAt: number
}
export type Product = {
  id: string
  name: string
  category: string
  kind: 'product' | 'service'
  unit: string
  rate: number
}
export type Client = { id: string; name: string; email: string; detail: string }
export type Settings = { bizName: string; bizDetail: string; logo: string; taxRate: number; currency: string }
export const DEFAULT_SETTINGS: Settings = { bizName: '', bizDetail: '', logo: '', taxRate: 13, currency: 'CAD' }
export type User = { email: string; name: string }
export type Result<T> = { ok: true; data: T } | { ok: false; error: string }

export const CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP', 'AUD'] as const
export const UNITS = [
  'unit', 'each', 'hour', 'hours', 'day', 'job', 'visit',
  'sq ft', 'square foot', 'sq m', 'square meter', 'sq yd', 'square yard',
  'linear ft', 'meter', 'metre', 'cm', 'inch', 'foot', 'yard',
  'kg', 'g', 'lb', 'ton',
  'litre', 'gallon',
  'box', 'pallet', 'roll', 'bag', 'sheet', '%',
]

export const TYPE_META: Record<InvoiceType, { label: string; title: string; prefix: string }> = {
  invoice: { label: 'Invoice', title: 'INVOICE', prefix: 'INV' },
  quote: { label: 'Quote', title: 'QUOTE', prefix: 'QUO' },
  proforma: { label: 'Proforma', title: 'PROFORMA INVOICE', prefix: 'PRO' },
}

// Default notes per document type — swapped automatically when you change the type,
// unless you've customized them.
export const DEFAULT_NOTES: Record<InvoiceType, string> = {
  invoice: 'Payment due within 14 days. Thank you for your business!',
  quote: 'This quote is valid for 20 days from the date above.',
  proforma: 'Proforma invoice — not a tax receipt. Please confirm to proceed and a final invoice will follow.',
}
export const isDefaultNote = (s: string) => Object.values(DEFAULT_NOTES).includes(s)

const id = (p: string) => p + Math.random().toString(36).slice(2, 10)

export function money(n: number, currency = 'CAD') {
  try {
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency }).format(n || 0)
  } catch {
    return '$' + (n || 0).toFixed(2)
  }
}

export function totals(inv: Pick<Invoice, 'items' | 'taxRate' | 'discount'>) {
  const subtotal = inv.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0)
  const discountAmt = subtotal * ((Number(inv.discount) || 0) / 100)
  const taxedBase = subtotal - discountAmt
  const tax = taxedBase * ((Number(inv.taxRate) || 0) / 100)
  return { subtotal, discountAmt, tax, total: taxedBase + tax }
}

export function balanceOf(inv: Invoice) {
  return Math.max(0, totals(inv).total - (inv.paidAmount || 0))
}
export const RECUR_LABEL: Record<Recur, string> = { none: 'One-off', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' }
export const RECURS: Recur[] = ['none', 'weekly', 'monthly', 'yearly']
export function advanceDate(iso: string, recur: Recur): string {
  const d = new Date(iso + 'T00:00:00')
  if (recur === 'weekly') d.setDate(d.getDate() + 7)
  else if (recur === 'monthly') d.setMonth(d.getMonth() + 1)
  else if (recur === 'yearly') d.setFullYear(d.getFullYear() + 1)
  return d.toISOString().slice(0, 10)
}

export function blankInvoice(seq: number, biz?: Partial<Invoice>, type: InvoiceType = 'invoice'): Invoice {
  const today = new Date()
  const due = new Date(today.getTime() + 14 * 864e5)
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  return {
    id: id('inv_'),
    number: `${TYPE_META[type].prefix}-${String(seq).padStart(4, '0')}`,
    type,
    status: 'Draft',
    recurring: 'none',
    paidAmount: 0,
    currency: biz?.currency || 'CAD',
    date: iso(today),
    due: iso(due),
    bizName: biz?.bizName || '',
    bizDetail: biz?.bizDetail || '',
    logo: biz?.logo || '',
    clientName: '',
    clientEmail: '',
    clientDetail: '',
    items: [{ id: Date.now(), desc: '', qty: 1, unit: 'unit', rate: 0 }],
    taxRate: 13,
    discount: 0,
    notes: DEFAULT_NOTES[type],
    updatedAt: Date.now(),
  }
}

// ---------- backend detection ----------
const API =
  (typeof window !== 'undefined' && (window as unknown as { INVOICEFLOW_API?: string }).INVOICEFLOW_API) ||
  'api/invoice/'
let mode: 'backend' | 'local' | null = null

async function getMode(): Promise<'backend' | 'local'> {
  if (mode) return mode
  try {
    const r = await fetch(API + 'auth.php?action=ping', { credentials: 'include' })
    const ct = r.headers.get('content-type') || ''
    if (r.ok && ct.includes('application/json')) {
      const j = await r.json()
      mode = j && j.ok ? 'backend' : 'local'
    } else mode = 'local'
  } catch {
    mode = 'local'
  }
  return mode
}

async function call<T>(action: string, file: string, body?: unknown): Promise<Result<T>> {
  try {
    const r = await fetch(API + file + '?action=' + action, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    const j = await r.json()
    if (r.ok && j.ok) return { ok: true, data: j.data as T }
    return { ok: false, error: j.error || 'Request failed.' }
  } catch {
    return { ok: false, error: 'Network error.' }
  }
}

// ---------- localStorage backend (demo / offline) ----------
const LS = {
  users: 'invflow_users',
  session: 'invflow_session',
  inv: (e: string) => 'invflow_inv_' + e,
  prod: (e: string) => 'invflow_prod_' + e,
  cli: (e: string) => 'invflow_cli_' + e,
  settings: (e: string) => 'invflow_settings_' + e,
}
const read = <T>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k)
    return v ? (JSON.parse(v) as T) : d
  } catch {
    return d
  }
}
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* ignore */
  }
}
const hash = (s: string) => btoa(unescape(encodeURIComponent(s))).slice(0, 32)

type StoredUser = { email: string; name: string; pw: string }
const DEMO = 'demo@invoiceflow.app'

function seedDemo() {
  const users = read<StoredUser[]>(LS.users, [])
  if (users.find((u) => u.email === DEMO)) return
  users.push({ email: DEMO, name: 'Apex Roofing', pw: hash('demo1234') })
  write(LS.users, users)
  const biz = { bizName: 'Apex Roofing', bizDetail: 'Toronto, ON\n(416) 555-7663\nbilling@apexroofing.ca', currency: 'CAD' }
  const monthsAgo = (n: number) => { const d = new Date(); d.setMonth(d.getMonth() - n); return d.toISOString().slice(0, 10) }
  const mk = (seq: number, type: InvoiceType, status: Status, items: Item[], ago: number, paid: number | 'full', who: { n: string; e: string }, recur: Recur = 'none'): Invoice => {
    const inv = blankInvoice(seq, biz, type)
    inv.status = status; inv.items = items; inv.date = monthsAgo(ago); inv.due = monthsAgo(ago - 1)
    inv.clientName = who.n; inv.clientEmail = who.e; inv.recurring = recur
    inv.paidAmount = paid === 'full' ? totals(inv).total : paid
    return inv
  }
  const sarah = { n: 'Sarah Mitchell', e: 'sarah@example.com' }, dave = { n: 'Dave Romano', e: 'dave@example.com' }, crown = { n: 'Crown Works Inc.', e: 'accounts@crownworks.ca' }
  const a = mk(42, 'invoice', 'Sent', [
    { id: 1, desc: 'Full roof replacement — asphalt', qty: 1800, unit: 'sq ft', rate: 6.5 },
    { id: 2, desc: 'Eavestrough replacement', qty: 90, unit: 'linear ft', rate: 16 },
  ], 0, 0, sarah)
  a.number = 'INV-0042'; a.clientDetail = '120 Bay Street\nToronto, ON'
  const e = mk(41, 'invoice', 'Partial', [{ id: 1, desc: 'Drywall install & finish', qty: 1200, unit: 'sq ft', rate: 3.25 }], 0, 1500, dave)
  const b = blankInvoice(38, biz, 'quote'); b.number = 'QUO-0038'; b.clientName = dave.n; b.clientEmail = dave.e; b.status = 'Draft'
  b.items = [{ id: 1, desc: 'Roof repair — storm damage', qty: 1, unit: 'job', rate: 2200 }]
  const c = mk(40, 'invoice', 'Paid', [{ id: 1, desc: 'Maintenance plan', qty: 1, unit: 'job', rate: 450 }], 1, 'full', crown, 'monthly')
  const d = mk(39, 'invoice', 'Paid', [{ id: 1, desc: 'Metal roofing', qty: 900, unit: 'sq ft', rate: 12 }], 2, 'full', sarah)
  write(LS.inv(DEMO), [a, e, b, c, d])
  write(LS.prod(DEMO), [
    { id: id('p_'), name: 'Roof replacement — asphalt', category: 'Roofing', kind: 'service', unit: 'sq ft', rate: 6.5 },
    { id: id('p_'), name: 'Metal roofing', category: 'Roofing', kind: 'service', unit: 'sq ft', rate: 12 },
    { id: id('p_'), name: 'Eavestrough / gutters', category: 'Roofing', kind: 'service', unit: 'linear ft', rate: 16 },
    { id: id('p_'), name: 'Drywall install & finish', category: 'Interior', kind: 'service', unit: 'sq ft', rate: 3.25 },
    { id: id('p_'), name: 'Driveway concrete', category: 'Concrete', kind: 'service', unit: 'sq ft', rate: 14 },
    { id: id('p_'), name: 'Labour', category: 'Labour', kind: 'service', unit: 'hr', rate: 85 },
    { id: id('p_'), name: 'Roma tomatoes', category: 'Produce', kind: 'product', unit: 'kg', rate: 3.2 },
  ] as Product[])
  write(LS.cli(DEMO), [
    { id: id('c_'), name: 'Sarah Mitchell', email: 'sarah@example.com', detail: '120 Bay Street\nToronto, ON' },
    { id: id('c_'), name: 'Dave Romano', email: 'dave@example.com', detail: 'Vaughan, ON' },
    { id: id('c_'), name: 'Crown Works Inc.', email: 'accounts@crownworks.ca', detail: '88 King St W\nToronto, ON' },
  ] as Client[])
  write(LS.settings(DEMO), { bizName: 'Apex Roofing', bizDetail: 'Toronto, ON\n(416) 555-7663\nbilling@apexroofing.ca', logo: '', taxRate: 13, currency: 'CAD' } as Settings)
}

function curUser(): User | null {
  return read<User | null>(LS.session, null)
}
function localList<T>(key: (e: string) => string): T[] {
  const me = curUser()
  return me ? read<T[]>(key(me.email), []) : []
}
function localSave<T extends { id: string }>(key: (e: string) => string, item: T): T {
  const me = curUser()
  if (!me) return item
  const all = read<T[]>(key(me.email), [])
  const i = all.findIndex((x) => x.id === item.id)
  if (i >= 0) all[i] = item
  else all.unshift(item)
  write(key(me.email), all)
  return item
}
function localRemove(key: (e: string) => string, itemId: string) {
  const me = curUser()
  if (!me) return
  write(key(me.email), read<{ id: string }[]>(key(me.email), []).filter((x) => x.id !== itemId))
}

const local = {
  me: () => curUser(),
  register(email: string, name: string, password: string): Result<User> {
    email = email.trim().toLowerCase()
    if (!email || !password || !name) return { ok: false, error: 'All fields are required.' }
    const users = read<StoredUser[]>(LS.users, [])
    if (users.find((u) => u.email === email)) return { ok: false, error: 'That email is already registered.' }
    users.push({ email, name, pw: hash(password) })
    write(LS.users, users)
    const user = { email, name }
    write(LS.session, user)
    return { ok: true, data: user }
  },
  login(email: string, password: string): Result<User> {
    email = email.trim().toLowerCase()
    const users = read<StoredUser[]>(LS.users, [])
    const u = users.find((x) => x.email === email && x.pw === hash(password))
    if (!u) return { ok: false, error: 'Wrong email or password.' }
    const user = { email: u.email, name: u.name }
    write(LS.session, user)
    return { ok: true, data: user }
  },
  logout: () => localStorage.removeItem(LS.session),
}

// ---------- public API ----------
export const api = {
  async me(): Promise<User | null> {
    if ((await getMode()) === 'backend') {
      const r = await call<User | null>('me', 'auth.php')
      return r.ok ? r.data : null
    }
    seedDemo()
    return local.me()
  },
  async register(email: string, name: string, password: string): Promise<Result<User>> {
    if ((await getMode()) === 'backend') return call<User>('register', 'auth.php', { email, name, password })
    return local.register(email, name, password)
  },
  async login(email: string, password: string): Promise<Result<User>> {
    if ((await getMode()) === 'backend') return call<User>('login', 'auth.php', { email, password })
    return local.login(email, password)
  },
  async demoLogin(): Promise<Result<User>> {
    if ((await getMode()) === 'backend') return call<User>('demo', 'auth.php', {})
    seedDemo()
    return local.login(DEMO, 'demo1234')
  },
  async logout(): Promise<void> {
    if ((await getMode()) === 'backend') await call('logout', 'auth.php', {})
    else local.logout()
  },
  // invoices
  async list(): Promise<Invoice[]> {
    if ((await getMode()) === 'backend') {
      const r = await call<Invoice[]>('list', 'invoices.php')
      return r.ok ? r.data : []
    }
    return localList<Invoice>(LS.inv)
  },
  async save(inv: Invoice): Promise<Invoice> {
    if ((await getMode()) === 'backend') {
      const r = await call<Invoice>('save', 'invoices.php', inv)
      return r.ok ? r.data : inv
    }
    inv.updatedAt = Date.now()
    return localSave(LS.inv, inv)
  },
  async remove(invId: string): Promise<void> {
    if ((await getMode()) === 'backend') await call('delete', 'invoices.php', { id: invId })
    else localRemove(LS.inv, invId)
  },
  // products
  async listProducts(): Promise<Product[]> {
    if ((await getMode()) === 'backend') {
      const r = await call<Product[]>('list', 'products.php')
      return r.ok ? r.data : []
    }
    return localList<Product>(LS.prod)
  },
  async saveProduct(p: Product): Promise<Product> {
    if ((await getMode()) === 'backend') {
      const r = await call<Product>('save', 'products.php', p)
      return r.ok ? r.data : p
    }
    return localSave(LS.prod, p)
  },
  async removeProduct(pid: string): Promise<void> {
    if ((await getMode()) === 'backend') await call('delete', 'products.php', { id: pid })
    else localRemove(LS.prod, pid)
  },
  // clients
  async listClients(): Promise<Client[]> {
    if ((await getMode()) === 'backend') {
      const r = await call<Client[]>('list', 'clients.php')
      return r.ok ? r.data : []
    }
    return localList<Client>(LS.cli)
  },
  async saveClient(c: Client): Promise<Client> {
    if ((await getMode()) === 'backend') {
      const r = await call<Client>('save', 'clients.php', c)
      return r.ok ? r.data : c
    }
    return localSave(LS.cli, c)
  },
  async removeClient(cid: string): Promise<void> {
    if ((await getMode()) === 'backend') await call('delete', 'clients.php', { id: cid })
    else localRemove(LS.cli, cid)
  },
  // settings (business defaults)
  async getSettings(): Promise<Settings> {
    if ((await getMode()) === 'backend') {
      const r = await call<Settings>('get', 'settings.php')
      return r.ok ? { ...DEFAULT_SETTINGS, ...r.data } : DEFAULT_SETTINGS
    }
    const me = curUser()
    return me ? read<Settings>(LS.settings(me.email), DEFAULT_SETTINGS) : DEFAULT_SETTINGS
  },
  async saveSettings(s: Settings): Promise<Settings> {
    if ((await getMode()) === 'backend') {
      const r = await call<Settings>('save', 'settings.php', s)
      return r.ok ? r.data : s
    }
    const me = curUser()
    if (me) write(LS.settings(me.email), s)
    return s
  },
  async send(inv: Invoice): Promise<Result<string>> {
    if ((await getMode()) === 'backend') return call<string>('send', 'send.php', inv)
    if (!inv.clientEmail) return { ok: false, error: 'Add a client email first.' }
    return { ok: true, data: `(Demo) ${TYPE_META[inv.type].label} ${inv.number} “sent” to ${inv.clientEmail}.` }
  },
  async payLink(inv: Invoice): Promise<Result<string>> {
    if ((await getMode()) === 'backend') return call<string>('link', 'pay-link.php', inv)
    return { ok: true, data: 'https://checkout.stripe.com/demo/' + inv.id }
  },
  newId: (p: string) => id(p),
  async mode(): Promise<'backend' | 'local'> {
    return getMode()
  },
}
