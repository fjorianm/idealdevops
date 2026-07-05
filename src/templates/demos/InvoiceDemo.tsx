import { useEffect, useMemo, useRef, useState } from 'react'
import { DemoBar } from '../../components/DemoBar'
import {
  api, money, totals, balanceOf, blankInvoice, advanceDate, CURRENCIES, UNITS, TYPE_META,
  DEFAULT_NOTES, isDefaultNote, DEFAULT_SETTINGS, RECUR_LABEL, RECURS,
  type Invoice, type InvoiceType, type Status, type Recur, type User, type Product, type Client, type Settings,
} from './invoiceStore'
import './invoice.css'

/** Number input that allows clearing the field AND decimals (avoids the stuck "0"). */
function NumInput({ value, onChange, className, placeholder }: { value: number; onChange: (n: number) => void; className?: string; placeholder?: string }) {
  const [str, setStr] = useState(value ? String(value) : '')
  useEffect(() => {
    const parsed = parseFloat(str)
    if ((isNaN(parsed) ? 0 : parsed) !== value) setStr(value ? String(value) : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <input
      className={className}
      type="text"
      inputMode="decimal"
      placeholder={placeholder}
      value={str}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const v = e.target.value
        if (/^\d*\.?\d*$/.test(v)) {
          setStr(v)
          const n = parseFloat(v)
          onChange(isNaN(n) ? 0 : n)
        }
      }}
    />
  )
}

const STATUSES: Status[] = ['Draft', 'Sent', 'Partial', 'Paid']
const TYPES: InvoiceType[] = ['quote', 'proforma', 'invoice']
type View = 'list' | 'editor' | 'products' | 'clients' | 'settings'

export default function InvoiceDemo() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [view, setView] = useState<View>('list')
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [editing, setEditing] = useState<Invoice | null>(null)
  const [toast, setToast] = useState<{ k: 'ok' | 'err'; m: string } | null>(null)
  const [backend, setBackend] = useState(false)

  async function loadAll() {
    setInvoices(await api.list())
    setProducts(await api.listProducts())
    setClients(await api.listClients())
    setSettings(await api.getSettings())
  }
  useEffect(() => {
    ;(async () => {
      setBackend((await api.mode()) === 'backend')
      const me = await api.me()
      setUser(me)
      if (me) await loadAll()
      setReady(true)
    })()
  }, [])

  function flash(k: 'ok' | 'err', m: string) {
    setToast({ k, m })
    setTimeout(() => setToast(null), 4200)
  }

  if (!ready) {
    return (
      <div className="t-inv" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <span style={{ color: 'var(--i-mut)', fontFamily: 'Manrope' }}>loading…</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="t-inv">
        <DemoBar name="InvoiceFlow" industry="SaaS App" />
        <Auth onAuth={async (u) => { setUser(u); await loadAll() }} />
      </div>
    )
  }

  return (
    <div className="t-inv">
      <DemoBar name="InvoiceFlow" industry="SaaS App" />
      {view === 'editor' && editing ? (
        <Editor
          key={editing.id}
          invoice={editing}
          products={products}
          clients={clients}
          onClose={() => setView('list')}
          onSaved={async (inv) => { await api.save(inv); setInvoices(await api.list()); flash('ok', `${TYPE_META[inv.type].label} ${inv.number} saved.`) }}
          onDeleted={async (id) => { await api.remove(id); setInvoices(await api.list()); setView('list'); flash('ok', 'Deleted.') }}
          onSaveClient={async (c) => { await api.saveClient(c); setClients(await api.listClients()); flash('ok', 'Client saved.') }}
          onConvert={async (cur) => {
            const conv: Invoice = { ...cur, id: api.newId('inv_'), type: 'invoice', number: `${TYPE_META.invoice.prefix}-${String(nextSeq(invoices)).padStart(4, '0')}`, status: 'Draft', paidAmount: 0, notes: isDefaultNote(cur.notes) ? DEFAULT_NOTES.invoice : cur.notes, updatedAt: Date.now() }
            await api.save(conv); setInvoices(await api.list()); setEditing(conv); flash('ok', `Converted to invoice ${conv.number}.`)
          }}
          onGenerateNext={async (cur) => {
            const next: Invoice = { ...cur, id: api.newId('inv_'), number: `${TYPE_META[cur.type].prefix}-${String(nextSeq(invoices)).padStart(4, '0')}`, status: 'Draft', paidAmount: 0, date: advanceDate(cur.date, cur.recurring), due: advanceDate(cur.due, cur.recurring), updatedAt: Date.now() }
            await api.save(next); setInvoices(await api.list()); setEditing(next); flash('ok', `Next document created: ${next.number}.`)
          }}
          flash={flash}
        />
      ) : (
        <>
          <AppBar user={user} backend={backend} view={view} onNav={setView} onLogout={async () => { await api.logout(); setUser(null); setView('list') }} />
          {view === 'list' && (
            <Dashboard
              invoices={invoices}
              onNew={(type) => {
                const s = settings.bizName ? settings : { ...settings, ...lastBiz(invoices) }
                const inv = blankInvoice(nextSeq(invoices), { bizName: s.bizName, bizDetail: s.bizDetail, logo: s.logo, currency: s.currency }, type)
                inv.taxRate = s.taxRate
                setEditing(inv); setView('editor')
              }}
              onEdit={(inv) => { setEditing({ ...inv }); setView('editor') }}
              onDuplicate={async (inv) => {
                const copy = { ...inv, id: api.newId('inv_'), number: `${TYPE_META[inv.type].prefix}-${String(nextSeq(invoices)).padStart(4, '0')}`, status: 'Draft' as Status, updatedAt: Date.now() }
                await api.save(copy); setInvoices(await api.list()); flash('ok', `Duplicated as ${copy.number}.`)
              }}
              onStatus={async (inv, status) => { await api.save({ ...inv, status }); setInvoices(await api.list()) }}
              onDelete={async (id) => { await api.remove(id); setInvoices(await api.list()) }}
            />
          )}
          {view === 'products' && (
            <Products products={products} onSave={async (p) => { await api.saveProduct(p); setProducts(await api.listProducts()) }} onDelete={async (id) => { await api.removeProduct(id); setProducts(await api.listProducts()) }} />
          )}
          {view === 'clients' && (
            <Clients clients={clients} onSave={async (c) => { await api.saveClient(c); setClients(await api.listClients()) }} onDelete={async (id) => { await api.removeClient(id); setClients(await api.listClients()) }} />
          )}
          {view === 'settings' && (
            <SettingsView settings={settings} onSave={async (s) => { setSettings(await api.saveSettings(s)); flash('ok', 'Settings saved.') }} />
          )}
        </>
      )}
      {toast && <div className={`inv-toast ${toast.k}`}>{toast.m}</div>}
    </div>
  )
}

function nextSeq(list: Invoice[]) {
  const nums = list.map((i) => parseInt((i.number.match(/(\d+)/) || ['0', '0'])[1], 10)).filter((n) => !isNaN(n))
  return (nums.length ? Math.max(...nums) : 41) + 1
}
function lastBiz(list: Invoice[]): Partial<Invoice> | undefined {
  const l = list[0]
  return l ? { bizName: l.bizName, bizDetail: l.bizDetail, logo: l.logo, currency: l.currency } : undefined
}

/* ---------------- App bar + nav ---------------- */
function AppBar({ user, backend, view, onNav, onLogout }: { user: User; backend: boolean; view: View; onNav: (v: View) => void; onLogout: () => void }) {
  return (
    <div className="inv-appbar2">
      <div className="inv-appbar">
        <div className="inv-brand"><i>🧾</i> Invoice<span>Flow</span></div>
        <span className="inv-plan">{backend ? '🟢 Live server' : '🟡 Demo'} · {user.name}</span>
        <div className="inv-actions"><button className="ibtn ibtn-ghost" onClick={onLogout}>Sign out</button></div>
      </div>
      <div className="inv-tabs">
        {(['list', 'products', 'clients', 'settings'] as View[]).map((v) => (
          <button key={v} className={view === v ? 'on' : ''} onClick={() => onNav(v)}>
            {v === 'list' ? 'Invoices' : v === 'products' ? 'Products & Services' : v === 'clients' ? 'Clients' : 'Settings'}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Auth ---------------- */
function Auth({ onAuth }: { onAuth: (u: User) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const r = mode === 'login' ? await api.login(email, pw) : await api.register(email, name, pw)
    setBusy(false); r.ok ? onAuth(r.data) : setErr(r.error)
  }
  async function demo() { setBusy(true); const r = await api.demoLogin(); setBusy(false); if (r.ok) onAuth(r.data) }
  return (
    <div className="inv-auth">
      <div className="inv-auth-card">
        <div className="inv-brand" style={{ justifyContent: 'center', fontSize: 24 }}><i>🧾</i> Invoice<span>Flow</span></div>
        <p className="inv-auth-sub">{mode === 'login' ? 'Sign in to your invoices.' : 'Create your account.'}</p>
        <form onSubmit={submit} className="inv-auth-form">
          {mode === 'signup' && <input placeholder="Business name" value={name} onChange={(e) => setName(e.target.value)} />}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
          {err && <div className="inv-auth-err">{err}</div>}
          <button className="ibtn" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <button className="inv-auth-demo" onClick={demo} disabled={busy}>✨ Skip — explore the demo account</button>
        <div className="inv-auth-switch">{mode === 'login' ? 'No account yet?' : 'Already have an account?'}{' '}
          <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr('') }}>{mode === 'login' ? 'Sign up' : 'Sign in'}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ invoices, onNew, onEdit, onDuplicate, onStatus, onDelete }: {
  invoices: Invoice[]; onNew: (t: InvoiceType) => void; onEdit: (i: Invoice) => void
  onDuplicate: (i: Invoice) => void; onStatus: (i: Invoice, s: Status) => void; onDelete: (id: string) => void
}) {
  const stats = useMemo(() => {
    let outstanding = 0, paid = 0
    for (const inv of invoices) {
      paid += inv.paidAmount || 0
      if (inv.status !== 'Paid') outstanding += balanceOf(inv)
    }
    return { outstanding, paid, count: invoices.length }
  }, [invoices])
  const cur = invoices[0]?.currency || 'CAD'
  const chart = useMemo(() => {
    const now = new Date()
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      return { y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleDateString('en', { month: 'short' }), total: 0 }
    })
    for (const inv of invoices) {
      if (!inv.paidAmount) continue
      const d = new Date(inv.date + 'T00:00:00')
      const b = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth())
      if (b) b.total += inv.paidAmount
    }
    return { months, max: Math.max(1, ...months.map((x) => x.total)) }
  }, [invoices])
  return (
    <div className="inv-dash">
      <div className="inv-stats">
        <div className="inv-stat"><div className="l">Outstanding</div><div className="n amber">{money(stats.outstanding, cur)}</div></div>
        <div className="inv-stat"><div className="l">Collected</div><div className="n green">{money(stats.paid, cur)}</div></div>
        <div className="inv-stat"><div className="l">Documents</div><div className="n">{stats.count}</div></div>
      </div>
      {invoices.length > 0 && (
        <div className="inv-chart">
          <div className="inv-chart-h">Revenue collected · last 6 months</div>
          <div className="inv-chart-bars">
            {chart.months.map((mo, i) => (
              <div className="bar" key={i} title={money(mo.total, cur)}>
                <div className="track"><div className="fill" style={{ height: `${(mo.total / chart.max) * 100}%` }} /></div>
                <span className="lbl">{mo.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="inv-new-row">
        {TYPES.map((t) => <button key={t} className="ibtn ibtn-ghost sm" onClick={() => onNew(t)}>+ New {TYPE_META[t].label}</button>)}
      </div>
      {invoices.length === 0 ? (
        <div className="inv-empty"><div style={{ fontSize: 40 }}>🧾</div><h3>No documents yet</h3><p>Create your first quote or invoice — it’s saved automatically.</p></div>
      ) : (
        <div className="inv-list">
          {invoices.map((inv) => (
            <div className="inv-litem" key={inv.id}>
              <div className="who" onClick={() => onEdit(inv)}>
                <div className="num">{inv.number} {inv.type !== 'invoice' && <span className={`inv-type ${inv.type}`}>{TYPE_META[inv.type].label}</span>}</div>
                <div className="cli">{inv.clientName || 'No client'}</div>
              </div>
              <div className="amt" onClick={() => onEdit(inv)}>{money(totals(inv).total, inv.currency)}</div>
              <select className={`inv-pill ${inv.status}`} value={inv.status} onChange={(e) => onStatus(inv, e.target.value as Status)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="row-actions">
                <button title="Edit" onClick={() => onEdit(inv)}>✎</button>
                <button title="Duplicate" onClick={() => onDuplicate(inv)}>⧉</button>
                <button title="Delete" onClick={() => { if (confirm(`Delete ${inv.number}?`)) onDelete(inv.id) }}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------- Products & Services ---------------- */
const blankProduct = (): Product => ({ id: '', name: '', category: '', kind: 'service', unit: 'unit', rate: 0 })
function Products({ products, onSave, onDelete }: { products: Product[]; onSave: (p: Product) => void; onDelete: (id: string) => void }) {
  const [form, setForm] = useState<Product>(blankProduct())
  const set = (patch: Partial<Product>) => setForm((f) => ({ ...f, ...patch }))
  const cats = useMemo(() => Array.from(new Set(products.map((p) => p.category).filter(Boolean))), [products])
  const grouped = useMemo(() => {
    const g: Record<string, Product[]> = {}
    for (const p of products) (g[p.category || 'Uncategorized'] ||= []).push(p)
    return g
  }, [products])
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({ ...form, id: form.id || api.newId('p_') })
    setForm(blankProduct())
  }
  return (
    <div className="inv-mgr">
      <h2>Products &amp; Services</h2>
      <p className="inv-mgr-sub">Save the things you sell once — then add them to any invoice in a tap.</p>
      <form className="inv-card-form" onSubmit={submit}>
        <div className="seg">
          <button type="button" className={form.kind === 'service' ? 'on' : ''} onClick={() => set({ kind: 'service' })}>Service</button>
          <button type="button" className={form.kind === 'product' ? 'on' : ''} onClick={() => set({ kind: 'product' })}>Product</button>
        </div>
        <input placeholder="Name (e.g. Drywall install)" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        <div className="r3">
          <input placeholder="Category" list="iv-cats" value={form.category} onChange={(e) => set({ category: e.target.value })} />
          <input placeholder="Unit" list="iv-units" value={form.unit} onChange={(e) => set({ unit: e.target.value })} />
          <NumInput placeholder="Rate" value={form.rate} onChange={(n) => set({ rate: n })} />
        </div>
        <button className="ibtn" type="submit">{form.id ? 'Update' : '+ Add'} {form.kind}</button>
      </form>
      <datalist id="iv-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
      <datalist id="iv-units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>

      {Object.keys(grouped).length === 0 ? (
        <div className="inv-empty"><p>No products or services yet — add your first above.</p></div>
      ) : (
        Object.entries(grouped).map(([cat, items]) => (
          <div key={cat} className="inv-cat">
            <div className="inv-cat-h">{cat}</div>
            {items.map((p) => (
              <div className="inv-prow" key={p.id}>
                <div className="who"><div className="nm">{p.name} <span className="kind">{p.kind}</span></div><div className="sub">{money(p.rate)} / {p.unit}</div></div>
                <div className="row-actions">
                  <button title="Edit" onClick={() => setForm(p)}>✎</button>
                  <button title="Delete" onClick={() => onDelete(p.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  )
}

/* ---------------- Clients ---------------- */
const blankClient = (): Client => ({ id: '', name: '', email: '', detail: '' })
function Clients({ clients, onSave, onDelete }: { clients: Client[]; onSave: (c: Client) => void; onDelete: (id: string) => void }) {
  const [form, setForm] = useState<Client>(blankClient())
  const set = (patch: Partial<Client>) => setForm((f) => ({ ...f, ...patch }))
  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({ ...form, id: form.id || api.newId('c_') })
    setForm(blankClient())
  }
  return (
    <div className="inv-mgr">
      <h2>Clients</h2>
      <p className="inv-mgr-sub">Save clients once — then pick them when you make an invoice.</p>
      <form className="inv-card-form" onSubmit={submit}>
        <div className="r2"><input placeholder="Client name" value={form.name} onChange={(e) => set({ name: e.target.value })} /><input type="email" placeholder="Email" value={form.email} onChange={(e) => set({ email: e.target.value })} /></div>
        <textarea rows={2} placeholder="Address / details" value={form.detail} onChange={(e) => set({ detail: e.target.value })} />
        <button className="ibtn" type="submit">{form.id ? 'Update client' : '+ Add client'}</button>
      </form>
      {clients.length === 0 ? <div className="inv-empty"><p>No clients yet — add your first above.</p></div> : (
        <div className="inv-list">
          {clients.map((c) => (
            <div className="inv-prow" key={c.id}>
              <div className="who"><div className="nm">{c.name}</div><div className="sub">{c.email}</div></div>
              <div className="row-actions">
                <button title="Edit" onClick={() => setForm(c)}>✎</button>
                <button title="Delete" onClick={() => onDelete(c.id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------- Settings ---------------- */
function SettingsView({ settings, onSave }: { settings: Settings; onSave: (s: Settings) => void }) {
  const [form, setForm] = useState<Settings>(settings)
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<Settings>) => setForm((f) => ({ ...f, ...patch }))
  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const reader = new FileReader(); reader.onload = () => set({ logo: String(reader.result) }); reader.readAsDataURL(f)
  }
  return (
    <div className="inv-mgr">
      <h2>Settings</h2>
      <p className="inv-mgr-sub">Set your business details once — every new document starts pre-filled with them.</p>
      <form className="inv-card-form" onSubmit={(e) => { e.preventDefault(); onSave(form) }}>
        <button type="button" className="inv-logo-btn" onClick={() => fileRef.current?.click()}>{form.logo ? <img src={form.logo} alt="logo" /> : '＋ Add your logo'}</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onLogo} />
        <label>Business name</label>
        <input placeholder="Your business" value={form.bizName} onChange={(e) => set({ bizName: e.target.value })} />
        <label>Details (address · phone · email)</label>
        <textarea rows={3} value={form.bizDetail} onChange={(e) => set({ bizDetail: e.target.value })} />
        <div className="r2">
          <div><label>Default tax (%)</label><NumInput value={form.taxRate} onChange={(n) => set({ taxRate: n })} /></div>
          <div><label>Default currency</label><select value={form.currency} onChange={(e) => set({ currency: e.target.value })}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <button className="ibtn" type="submit">Save settings</button>
      </form>
    </div>
  )
}

/* ---------------- Editor ---------------- */
function Editor({ invoice, products, clients, onClose, onSaved, onDeleted, onSaveClient, onConvert, onGenerateNext, flash }: {
  invoice: Invoice; products: Product[]; clients: Client[]
  onClose: () => void; onSaved: (i: Invoice) => void; onDeleted: (id: string) => void
  onSaveClient: (c: Client) => void; onConvert: (i: Invoice) => void; onGenerateNext: (i: Invoice) => void; flash: (k: 'ok' | 'err', m: string) => void
}) {
  const [inv, setInv] = useState<Invoice>(invoice)
  const fileRef = useRef<HTMLInputElement>(null)
  const t = useMemo(() => totals(inv), [inv])
  const set = (patch: Partial<Invoice>) => setInv((v) => ({ ...v, ...patch }))
  function setPaid(n: number) {
    setInv((v) => {
      const total = totals(v).total
      const status: Status = n >= total && total > 0 ? 'Paid' : n > 0 ? 'Partial' : (v.status === 'Paid' || v.status === 'Partial' ? 'Sent' : v.status)
      return { ...v, paidAmount: n, status }
    })
  }
  const setItem = (id: number, patch: Partial<Invoice['items'][number]>) => setInv((v) => ({ ...v, items: v.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }))
  const addBlank = () => setInv((v) => ({ ...v, items: [...v.items, { id: Date.now(), desc: '', qty: 1, unit: 'unit', rate: 0 }] }))
  const delItem = (id: number) => setInv((v) => ({ ...v, items: v.items.filter((it) => it.id !== id) }))

  function setType(type: InvoiceType) {
    setInv((v) => ({
      ...v,
      type,
      number: v.number.replace(/^[A-Za-z]+/, TYPE_META[type].prefix),
      notes: isDefaultNote(v.notes) ? DEFAULT_NOTES[type] : v.notes,
    }))
  }
  function addFromCatalog(pid: string) {
    const p = products.find((x) => x.id === pid)
    if (!p) return
    setInv((v) => ({ ...v, items: [...v.items, { id: Date.now(), desc: p.name, qty: 1, unit: p.unit, rate: p.rate }] }))
  }
  function loadClient(cid: string) {
    const c = clients.find((x) => x.id === cid)
    if (c) set({ clientName: c.name, clientEmail: c.email, clientDetail: c.detail })
  }
  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const reader = new FileReader(); reader.onload = () => set({ logo: String(reader.result) }); reader.readAsDataURL(f)
  }
  async function send() {
    onSaved(inv)
    const r = await api.send(inv)
    if (r.ok) { set({ status: 'Sent' }); onSaved({ ...inv, status: 'Sent' }); flash('ok', r.data) } else flash('err', r.error)
  }
  async function pay() {
    const r = await api.payLink(inv)
    if (r.ok) { try { await navigator.clipboard.writeText(r.data) } catch { /* */ } flash('ok', 'Payment link copied: ' + r.data) } else flash('err', r.error)
  }
  const cats = useMemo(() => Array.from(new Set(products.map((p) => p.category).filter(Boolean))), [products])

  return (
    <>
      <div className="inv-appbar">
        <button className="ibtn ibtn-ghost" onClick={onClose}>← Back</button>
        <div className="inv-brand" style={{ fontSize: 16 }}>{inv.number}</div>
        <div className="inv-actions">
          <button className="ibtn ibtn-ghost" onClick={() => window.print()}>⬇ PDF</button>
          <button className="ibtn ibtn-ghost" onClick={send}>✉ Send</button>
          <button className="ibtn" onClick={() => onSaved(inv)}>Save</button>
        </div>
      </div>

      <datalist id="iv-units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
      <datalist id="iv-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>

      <div className="inv-wrap">
        <aside className="inv-side">
          <div className="inv-sec">Document type</div>
          <div className="inv-statusrow">
            {TYPES.map((tp) => <button key={tp} className={`inv-spill ${inv.type === tp ? 'on' : ''}`} onClick={() => setType(tp)}>{TYPE_META[tp].label}</button>)}
          </div>
          {inv.type !== 'invoice' && (
            <button className="ibtn inv-convert" onClick={() => onConvert(inv)}>→ Convert to Invoice</button>
          )}

          <div className="inv-sec">Status &amp; actions</div>
          <div className="inv-statusrow">
            {STATUSES.map((s) => <button key={s} className={`inv-spill ${s} ${inv.status === s ? 'on' : ''}`} onClick={() => set({ status: s })}>{s}</button>)}
          </div>
          <div className="inv-side-actions">
            <button className="ibtn ibtn-ghost sm" onClick={pay}>🔗 Payment link</button>
            <button className="ibtn ibtn-ghost sm danger" onClick={() => { if (confirm('Delete this document?')) onDeleted(inv.id) }}>🗑 Delete</button>
          </div>

          <div className="inv-sec">Your business</div>
          <button className="inv-logo-btn" onClick={() => fileRef.current?.click()}>{inv.logo ? <img src={inv.logo} alt="logo" /> : '＋ Add logo'}</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onLogo} />
          <label>Business name</label>
          <input value={inv.bizName} onChange={(e) => set({ bizName: e.target.value })} placeholder="Your business" />
          <label>Details</label>
          <textarea rows={3} value={inv.bizDetail} onChange={(e) => set({ bizDetail: e.target.value })} />

          <div className="inv-sec">Bill to</div>
          {clients.length > 0 && (
            <select className="inv-loadsel" value="" onChange={(e) => loadClient(e.target.value)}>
              <option value="">↳ Load a saved client…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          )}
          <label>Client name</label>
          <input value={inv.clientName} onChange={(e) => set({ clientName: e.target.value })} />
          <label>Client email</label>
          <input type="email" value={inv.clientEmail} onChange={(e) => set({ clientEmail: e.target.value })} placeholder="for sending" />
          <label>Details</label>
          <textarea rows={2} value={inv.clientDetail} onChange={(e) => set({ clientDetail: e.target.value })} />
          <button className="inv-link" onClick={() => { if (inv.clientName.trim()) onSaveClient({ id: api.newId('c_'), name: inv.clientName, email: inv.clientEmail, detail: inv.clientDetail }) }}>💾 Save as client</button>

          <div className="inv-sec">Details</div>
          <div className="row2">
            <div><label>Number</label><input value={inv.number} onChange={(e) => set({ number: e.target.value })} /></div>
            <div><label>Currency</label><select value={inv.currency} onChange={(e) => set({ currency: e.target.value })}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div className="row2">
            <div><label>Date</label><input type="date" value={inv.date} onChange={(e) => set({ date: e.target.value })} /></div>
            <div><label>Due</label><input type="date" value={inv.due} onChange={(e) => set({ due: e.target.value })} /></div>
          </div>
          <div className="row2">
            <div>
              <label>Recurring</label>
              <select value={inv.recurring} onChange={(e) => set({ recurring: e.target.value as Recur })}>
                {RECURS.map((r) => <option key={r} value={r}>{RECUR_LABEL[r]}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              {inv.recurring !== 'none' && <button type="button" className="inv-link" onClick={() => onGenerateNext(inv)}>↻ Generate next</button>}
            </div>
          </div>

          <div className="inv-sec">Line items</div>
          {products.length > 0 && (
            <select className="inv-catalog" value="" onChange={(e) => { addFromCatalog(e.target.value); e.target.value = '' }}>
              <option value="">+ Add from catalog…</option>
              {Object.entries(products.reduce((g, p) => { (g[p.category || 'Other'] ||= []).push(p); return g }, {} as Record<string, Product[]>)).map(([cat, items]) => (
                <optgroup key={cat} label={cat}>{items.map((p) => <option key={p.id} value={p.id}>{p.name} — {money(p.rate)}/{p.unit}</option>)}</optgroup>
              ))}
            </select>
          )}
          {inv.items.map((it) => (
            <div className="li-card" key={it.id}>
              <input className="li-desc" placeholder="Description" value={it.desc} onChange={(e) => setItem(it.id, { desc: e.target.value })} />
              <div className="li-row">
                <NumInput className="li-qty" placeholder="Qty" value={it.qty} onChange={(n) => setItem(it.id, { qty: n })} />
                <input className="li-unit" list="iv-units" placeholder="unit" value={it.unit} onChange={(e) => setItem(it.id, { unit: e.target.value })} />
                <span className="li-mul">×</span>
                <NumInput className="li-rate" placeholder="Rate" value={it.rate} onChange={(n) => setItem(it.id, { rate: n })} />
                <span className="li-amt">{money(it.qty * it.rate, inv.currency)}</span>
                <button className="del" onClick={() => delItem(it.id)} aria-label="Remove">×</button>
              </div>
            </div>
          ))}
          <button className="add" onClick={addBlank}>+ Add blank line</button>

          <div className="inv-sec">Payment</div>
          <div className="row2">
            <div><label>Amount paid</label><NumInput value={inv.paidAmount} onChange={(n) => setPaid(n)} /></div>
            <div><label>Balance due</label><input readOnly value={money(balanceOf(inv), inv.currency)} /></div>
          </div>
          <button type="button" className="inv-link" onClick={() => setPaid(t.total)}>✓ Mark fully paid</button>

          <div className="inv-sec">Tax, discount &amp; notes</div>
          <div className="row2">
            <div><label>Tax (%)</label><NumInput value={inv.taxRate} onChange={(n) => set({ taxRate: n })} /></div>
            <div><label>Discount (%)</label><NumInput value={inv.discount} onChange={(n) => set({ discount: n })} /></div>
          </div>
          <label>Notes</label>
          <textarea rows={3} value={inv.notes} onChange={(e) => set({ notes: e.target.value })} />
        </aside>

        {/* live preview */}
        <main className="inv-preview">
          <div className="inv-paper">
            <div className="ip-top">
              <div className="ip-biz">
                {inv.logo && <img className="ip-logo" src={inv.logo} alt="logo" />}
                <h2>{inv.bizName || 'Your Business'}</h2>
                <div className="m">{inv.bizDetail}</div>
              </div>
              <div className="ip-title">
                <div className="big">{TYPE_META[inv.type].title}</div>
                <div className="meta">{inv.number}<br />Issued {inv.date}<br />Due {inv.due}</div>
                <div className={`ip-stamp ${inv.status}`}>{inv.status.toUpperCase()}</div>
              </div>
            </div>
            <div className="ip-bill"><div><div className="lbl">Bill to</div><div className="v">{inv.clientName || 'Client name'}</div><div className="m">{inv.clientDetail}</div></div></div>
            <table>
              <thead><tr><th>Description</th><th className="r">Qty</th><th className="r">Rate</th><th className="r">Amount</th></tr></thead>
              <tbody>
                {inv.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.desc || '—'}</td>
                    <td className="r">{it.qty} {it.unit}</td>
                    <td className="r">{money(it.rate, inv.currency)}</td>
                    <td className="r">{money(it.qty * it.rate, inv.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="ip-tot">
              <div className="line"><span>Subtotal</span><span className="num">{money(t.subtotal, inv.currency)}</span></div>
              {inv.discount > 0 && <div className="line"><span>Discount ({inv.discount}%)</span><span className="num">−{money(t.discountAmt, inv.currency)}</span></div>}
              <div className="line"><span>Tax ({inv.taxRate}%)</span><span className="num">{money(t.tax, inv.currency)}</span></div>
              <div className="line grand"><span>Total</span><span className="num">{money(t.total, inv.currency)}</span></div>
              {inv.paidAmount > 0 && (
                <>
                  <div className="line"><span>Paid</span><span className="num">−{money(inv.paidAmount, inv.currency)}</span></div>
                  <div className="line grand"><span>Balance due</span><span className="num">{money(balanceOf(inv), inv.currency)}</span></div>
                </>
              )}
            </div>
            {inv.notes && <div className="ip-notes">{inv.notes}</div>}
            <div className="ip-thanks">Generated with InvoiceFlow · idealdevops.com</div>
          </div>
        </main>
      </div>
    </>
  )
}
