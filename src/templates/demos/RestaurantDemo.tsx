import { DemoBar } from '../../components/DemoBar'
import { DemoImg, unsplash } from '../../components/DemoImg'
import { useScrollReveal, handleDemoAnchorClick } from '../../components/demoMotion'
import './restaurant.css'

const MENU = {
  antipasti: [
    { nm: 'Bruschetta Pomodoro', ds: 'Heirloom tomato, basil, garlic, olive oil', pr: '$12' },
    { nm: 'Burrata & Prosciutto', ds: 'Creamy burrata, San Daniele, arugula', pr: '$18' },
    { nm: 'Calamari Fritti', ds: 'Lightly fried, lemon, spicy aioli', pr: '$16' },
  ],
  primi: [
    { nm: 'Tagliatelle al Ragù', ds: 'Slow-braised beef & pork, parmigiano', pr: '$24' },
    { nm: 'Risotto ai Funghi', ds: 'Wild mushroom, truffle, mascarpone', pr: '$26' },
    { nm: 'Gnocchi Sorrentina', ds: 'House gnocchi, tomato, fior di latte', pr: '$22' },
  ],
  dolci: [
    { nm: 'Tiramisù', ds: 'Espresso, mascarpone, cocoa', pr: '$11' },
    { nm: 'Panna Cotta', ds: 'Vanilla bean, berry coulis', pr: '$10' },
  ],
}

const GALLERY = [
  { id: '1551183053-bf91a1d81141', cap: 'Handmade pasta' },
  { id: '1481931098730-318b6f776db0', cap: 'Wood-fired' },
  { id: '1414235077428-338989a2e8c0', cap: 'Antipasti' },
  { id: '1473093295043-cdd812d0e601', cap: 'Cellar select' },
  { id: '1467003909585-2f8a72700288', cap: 'Espresso' },
  { id: '1498579150354-977475b7ea0b', cap: 'Dolci' },
]

const SPECIALS = ['Fresh burrata', 'Wood-fired branzino', 'Truffle risotto', 'House tiramisù', 'Barolo flight']

export default function RestaurantDemo() {
  useScrollReveal()

  return (
    <div className="t-rest" onClick={handleDemoAnchorClick}>
      <DemoBar name="Tavolina" industry="Restaurant" />

      <nav className="rnav">
        <div className="rlogo">
          Tavo<span>lina</span>
        </div>
        <div className="rnav-links">
          <a href="#rmenu">Menu</a>
          <a href="#rgal">Gallery</a>
          <a href="#rhours">Hours</a>
          <a href="#rreserve" className="rbtn">Reserve</a>
        </div>
      </nav>

      {/* hero */}
      <header className="wrapr rhero">
        <div>
          <div className="reyebrow" data-reveal data-reveal-delay="0s">Cucina Italiana · Toronto</div>
          <h1 data-reveal data-reveal-delay="0.08s">Italian, the way nonna made it.</h1>
          <p data-reveal data-reveal-delay="0.2s">
            Hand-made pasta, wood-fired classics, and a cellar worth lingering over — in the heart of
            the city. Family-run since 1998.
          </p>
          <div className="rhero-cta" data-reveal data-reveal-delay="0.3s">
            <a href="#rreserve" className="rbtn">Reserve a table</a>
            <a href="#rmenu" className="rbtn rbtn-ghost">View the menu</a>
          </div>
        </div>
        <div className="rhero-photo" data-reveal data-reveal-kind="zoom" data-reveal-delay="0.15s">
          <DemoImg src={unsplash('1414235077428-338989a2e8c0', 900)} alt="Plated pasta dish" />
          <span className="rbadge">
            Family-run <b>· since 1998</b>
          </span>
        </div>
      </header>

      {/* specials ticker */}
      <div className="rticker" aria-hidden="true">
        <div className="rticker-track">
          {[...SPECIALS, ...SPECIALS].map((s, i) => (
            <span key={i}>
              <b>Tonight</b> {s} ✦
            </span>
          ))}
        </div>
      </div>

      {/* menu */}
      <section id="rmenu">
        <div className="wrapr rhead" data-reveal>
          <div className="rorn"><span>❧</span></div>
          <div className="k">Buon appetito</div>
          <h2>Our Menu</h2>
        </div>
        <div className="wrapr rmenu">
          <div>
            <div className="cat" data-reveal data-reveal-kind="left">
              <h3>Antipasti</h3>
              {MENU.antipasti.map((i) => (
                <div className="ritem" key={i.nm}>
                  <div>
                    <div className="nm">{i.nm}</div>
                    <div className="ds">{i.ds}</div>
                  </div>
                  <div className="pr">{i.pr}</div>
                </div>
              ))}
            </div>
            <div className="cat" style={{ marginTop: 34 }} data-reveal data-reveal-kind="left" data-reveal-delay="0.1s">
              <h3>Dolci</h3>
              {MENU.dolci.map((i) => (
                <div className="ritem" key={i.nm}>
                  <div>
                    <div className="nm">{i.nm}</div>
                    <div className="ds">{i.ds}</div>
                  </div>
                  <div className="pr">{i.pr}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="cat" data-reveal data-reveal-kind="right">
            <h3>Primi</h3>
            {MENU.primi.map((i) => (
              <div className="ritem" key={i.nm}>
                <div>
                  <div className="nm">{i.nm}</div>
                  <div className="ds">{i.ds}</div>
                </div>
                <div className="pr">{i.pr}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* gallery */}
      <section id="rgal" style={{ background: 'var(--r-bg2)' }}>
        <div className="wrapr rhead" data-reveal>
          <div className="k">From our kitchen</div>
          <h2>Gallery</h2>
        </div>
        <div className="wrapr rgal">
          {GALLERY.map((g, i) => (
            <figure className="tile" key={g.id} data-reveal data-reveal-kind="zoom" data-reveal-delay={`${(i % 3) * 0.08}s`}>
              <DemoImg src={unsplash(g.id, 600)} alt={g.cap} />
              <figcaption>{g.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* hours */}
      <section id="rhours" className="rhours">
        <div className="wrapr grid">
          <div data-reveal data-reveal-delay="0s">
            <h3>Hours</h3>
            <p>
              Tue – Thu · 5–10pm
              <br />
              Fri – Sat · 5–11pm
              <br />
              Sun · 4–9pm
            </p>
          </div>
          <div data-reveal data-reveal-delay="0.1s">
            <h3>Find Us</h3>
            <p>
              128 College Street
              <br />
              Toronto, ON
              <br />
              (416) 555-0188
            </p>
          </div>
          <div data-reveal data-reveal-delay="0.2s">
            <h3>Private Dining</h3>
            <p>
              Groups up to 40
              <br />
              Catering available
              <br />
              events@tavolina.ca
            </p>
          </div>
        </div>
      </section>

      {/* reserve */}
      <section id="rreserve" className="rreserve">
        <div className="wrapr">
          <div className="rhead" style={{ marginBottom: 6 }} data-reveal>
            <div className="rorn"><span>❧</span></div>
            <div className="k">See you soon</div>
            <h2>Reserve a Table</h2>
          </div>
          <form className="rform" onSubmit={(e) => e.preventDefault()} data-reveal data-reveal-delay="0.1s">
            <input className="span2" type="text" placeholder="Name" aria-label="Name" />
            <input type="date" aria-label="Date" />
            <select aria-label="Guests" defaultValue="2">
              <option value="2">2 guests</option>
              <option value="4">4 guests</option>
              <option value="6">6 guests</option>
              <option value="8">8+ guests</option>
            </select>
            <button type="submit" className="rbtn span2" style={{ width: '100%' }}>
              Request reservation
            </button>
          </form>
        </div>
      </section>

      <footer className="rfoot">
        <div className="wrapr">
          <div className="rlogo">
            Tavo<span style={{ color: 'var(--r-terra)' }}>lina</span>
          </div>
          © 2026 Tavolina · 128 College Street, Toronto · (416) 555-0188
        </div>
      </footer>
    </div>
  )
}
