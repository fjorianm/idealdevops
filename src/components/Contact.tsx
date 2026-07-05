import { useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Reveal } from './Reveal'
import { CONTACT_EMAIL } from '../data'

type Status = { kind: 'idle' | 'sending' | 'ok' | 'err'; msg: string }

// Posts to the Plesk PHP endpoint at ./api/contact.php (relative — works when the
// built site + api/ folder are uploaded together to httpdocs/).
const ENDPOINT = 'api/contact.php'

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: 'idle', msg: '' })

  // If the client arrived from a template demo, pre-fill the brief.
  const loc = useLocation()
  const template = (loc.state as { template?: string } | null)?.template
  const seededMessage = template
    ? `Hi Fjorian — I'm interested in the "${template}" template. Here's a bit about my business:\n\n`
    : ''

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    // Honeypot — bots fill hidden fields; humans don't.
    if ((data.get('company') as string)?.length) return

    setStatus({ kind: 'sending', msg: '$ sending…' })
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: data })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (res.ok && json.ok) {
        setStatus({ kind: 'ok', msg: '✓ Sent — I’ll get back to you within a day.' })
        form.reset()
      } else {
        setStatus({ kind: 'err', msg: json.error || 'Something went wrong. Email me directly?' })
      }
    } catch {
      setStatus({ kind: 'err', msg: 'Network error. Email me directly below.' })
    }
  }

  return (
    <section id="contact">
      <div className="wrap">
        <Reveal className="cta">
          <div className="cta-bar">
            <span className="dot d1" style={{ background: '#3a3a40' }} />
            <span className="dot d2" style={{ background: 'var(--accent-deep)' }} />
            <span className="dot d3" style={{ background: 'var(--accent)' }} />
            &nbsp;&nbsp;new-project --init
          </div>
          <div className="cta-body">
            <div className="cta-grid">
              <div className="cta-copy">
                <div className="prompt">
                  $ idealdevops contact{template ? ` --template ${template.toLowerCase()}` : ' --free-preview'}
                </div>
                <h2>Let's build something that works.</h2>
                <p>
                  {template
                    ? `Great choice — the ${template} template. Tell me about your business and I'll send back a free, customized preview.`
                    : "Tell me about your project and I'll send back a free preview — no cost, no obligation."}
                </p>
                <div className="alt">
                  or email me at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </div>
              </div>

              <form className="form" onSubmit={onSubmit}>
                <div className="row">
                  <div className="field">
                    <label htmlFor="name">Name</label>
                    <input id="name" name="name" type="text" required autoComplete="name" />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" required autoComplete="email" />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="message">Project details</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    placeholder="What do you want to build?"
                    defaultValue={seededMessage}
                    key={template ?? 'none'}
                  />
                </div>
                {/* honeypot */}
                <input className="hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <button className="btn" type="submit" disabled={status.kind === 'sending'}>
                  {status.kind === 'sending' ? 'Sending…' : 'Send project brief →'}
                </button>
                <div
                  className={`form-status ${status.kind === 'ok' ? 'ok' : status.kind === 'err' ? 'err' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  {status.msg}
                </div>
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
