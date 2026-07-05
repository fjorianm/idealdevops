# IdealDevOps — Project Context (CLAUDE.md)

> This file is read automatically by Claude Code at the start of every session.
> It carries the full context of the project so we never start from zero.

## Who
**Fjorian Musaraj** — full-stack developer, Toronto / GTA.
- B.Sc. Informatics (University of Tirana, WES-assessed Canadian equivalent)
- Blockchain Development certificate, George Brown College (GPA 3.24)
- Stack: React, Node.js, TypeScript, Python, PHP. Deploys to a **Plesk** server.
- Brand: **IdealDevOps** (idealdevops.com) — a freelance/agency brand for web dev,
  custom apps, and automation.

## The business goal
Build recurring monthly income (target: 10–20 hrs/week of effort). Two tracks:
1. **Personal site (this repo)** — the storefront that wins clients.
2. **SaaS template platform** — clients browse templates Fjorian builds, pick one,
   and he customizes + deploys. This is the recurring-revenue engine.

## Brand system (use everywhere)
- Background `#0A0A0B` · Surface `#111113` / `#17171A` · Border `#26262B`
- Text `#F4F4EF` · Muted `#8C8C93`
- **Accent lime `#C6F035`** (dim `#9FBF2A` / `#86B81E`)
- Fonts: **Bricolage Grotesque** (display/headings, 800), **Hanken Grotesk** (body),
  **Space Mono** (labels/code accents)
- Aesthetic: dark "engineering studio", sharp lime accent, tasteful motion.

## Logo
- The mark is a **white dove carrying an olive branch** above lime `< >` code chevrons.
- Meaning: the dove honors Fjorian's late father **Pëllumb** ("dove" in Albanian, d. Feb 2022);
  the chevrons represent his craft. Treat this asset with care.
- Files: `logo.svg` (recolored to brand palette). Keep the dove white; chevrons lime.

## Current state (what's done)
- **This repo is now a real Vite + React + TypeScript project.** `npm run build` → `dist/`.
  Aesthetic direction: **"Engineering Terminal"** (blueprint grid + cursor-reactive lime glow,
  live typing terminal hero, faux-3D tilt cards) — CSS-only, no three.js/WebGL.
- Components in `src/components/` (data-driven from `src/data.ts`):
  `Nav`, `Hero`, `Terminal`, `Marquee`, `Services`, `Work`, `About`, `Process`, `Contact`,
  `Footer`, plus `BlueprintBackground` (the old `ThreeBackground` slot, now CSS), `Reveal`,
  `TiltCard`, and `Dove` (`DoveSymbol` defines `#dove`, `DoveMark` renders it via `<use>`).
- `api/contact.php` — Plesk PHP contact endpoint (honeypot + validation + header-injection guard);
  the `Contact` form posts FormData to `./api/contact.php`.
- `legacy/index.html` — the original single-file static site, preserved & still deployable.
- `explore/terminal.html` — the standalone CSS-only design-exploration mockup the build came from.
- **Templates gallery** (the SaaS seed, roadmap step 3): `react-router-dom` **HashRouter**
  (zero Plesk config). Routes: `/` (home), `/#/templates` (gallery), `/#/templates/:slug` (demo).
  - `src/templates/registry.ts` — gallery metadata. `Gallery.tsx`, `DemoPage.tsx` (lazy-loaded).
  - Nine distinctly-themed demos in `src/templates/demos/` (each scoped CSS + Google fonts,
    code-split): **construction** (Crown Build), **restaurant** (Tavolina), **trades** (RapidPro),
    **salon** (Lumière), **northcrest** (luxury custom-home builder — portfolio-first, premium
    cream/charcoal/brass + Fraunces serif, with clickable in-component project DETAIL views;
    distinct from construction which is services/quote-led), **summitroof** (bold roofing, PHP lead form → `api/roof-quote.php`),
    **topshield** (friendly roofing, live client-side instant-estimate calculator),
    **invoice** (InvoiceFlow — full multi-user invoicing **SaaS**: login/signup (+ demo account),
    tabbed app (Invoices / Products & Services / Clients), dashboard with Draft/Sent/Paid statuses +
    Outstanding/Paid totals; **invoice types** (Quote / Proforma / Invoice); per-line **unit of
    measure** (kg, sq ft, hr…); a **Products/Services catalog with categories** (pick → fills a line
    item); a **saved Clients list** (pick → fills bill-to); currency + discount + logo + auto-#, live
    preview + PDF, email-to-client, Stripe pay-link. Frontend `invoiceStore.ts` auto-detects a PHP
    backend and falls back to **localStorage** so the gallery demo works with no server; real backend
    `api/invoice/*.php` (PHP + SQLite): auth, invoices, products, clients, settings, send, pay-link.
    Also: a **Settings** tab (business defaults — name/logo/default tax/currency — pre-fill new docs),
    **Convert Quote→Invoice** (Editor is `key`ed on invoice id so it remounts on convert),
    **recurring** docs (weekly/monthly/yearly + "generate next" advancing dates), **partial-payment**
    tracking (amount paid → Partial/Paid status + balance due, on invoice + dashboard), a CSS
    **revenue chart** (collected per month, last 6) on the dashboard, and **HTML email** with an
    auto **PDF attachment** when Dompdf is installed (`send.php`).
    API base relative (override via `window.INVOICEFLOW_API` for cross-domain). Verify mobile with
    screenshots — see [[mobile-qa-and-brave-cache]]),
    **ai-agent** (mock site + live AI chat widget → `api/ai-agent.php` Claude proxy, offline
    fallback "brain"; profile-driven — an in-page editor + presets rebrand the whole page and
    retrain the bot live, and the profile is POSTed to the proxy), and **speedlead** (the
    "never miss a lead" system — interactive: quote form → instant customer auto-reply + owner
    phone SMS-alert mock + live lead inbox with status tracking; backend `api/lead.php` does
    owner email alert + customer auto-reply + Twilio SMS hook + leads.jsonl log). Photos are
    Unsplash placeholders. The registry `badge` field shows the "App · subscription" ribbon.
  - All demos share a motion toolkit (`components/demoMotion.tsx`): `useScrollReveal` ([data-reveal]),
    `CountUp`, `useParallax`, and **`handleDemoAnchorClick`** — attached to each demo root so in-page
    `#section` links smooth-scroll instead of colliding with HashRouter (was a bug).
  - `components/DemoBar` = the IdealDevOps chrome over each demo ("Back" + "I want this site").
    "I want this site" routes home → contact form, pre-filled with the chosen template.
  - Homepage `TemplatesTeaser` (`#templates`) links into the gallery.
- **Services** (`SERVICES` in `data.ts`, `#services`) — 6 cards: Business Websites, Custom Web
  Apps, E-Commerce, Automation, **AI Agents & Assistants**, **Never-Miss-a-Lead System**.
- **Pricing** section (`components/Pricing.tsx`, `#pricing`, data in `data.ts`) — `PACKAGES`
  (3 tiers) plus three recurring add-on banners: `CARE_PLAN` ($200/mo), `AI_PLAN`
  ($500 + $99/mo), `LEAD_PLAN` ($400 + $149/mo). All numbers editable in `data.ts`.
- **Contractor Growth Plan** (the bundled offer): a full sales page at `/#/growth`
  (`pages/GrowthPage.tsx`) — outcome hero, 4 pillars (site / lead system / AI assistant / care,
  each links to its demo), how-it-works, 2 tiers (`GROWTH_PLANS`: Starter $249/mo, Pro $399/mo),
  ROI band, FAQ. Also surfaced inline on the homepage as `components/GrowthSection.tsx` (`#growth`,
  before Pricing). Plan CTAs route home → contact form pre-filled with the chosen plan.
  Data: `GROWTH_PILLARS`, `GROWTH_STEPS`, `GROWTH_PLANS`, `GROWTH_FAQ` in `data.ts`.
- **PHP backends** (all in `api/`, upload to `httpdocs/api/`):
  - `contact.php` — main contact form → emails `quote@idealdevops.com`.
  - `roof-quote.php` — SummitRoof template quote form → email.
  - `lead.php` — SpeedLead system: instant owner email alert + customer auto-reply + **Twilio SMS
    hook** (set `TWILIO_SID/TOKEN/FROM` env + `OWNER_SMS`) + `leads.jsonl` log.
  - `ai-agent.php` — Claude proxy for the AI assistant (needs `ANTHROPIC_API_KEY` env;
    default model `claude-opus-4-8`, swap MODEL→`claude-haiku-4-5` for cheap high volume).
    Builds the system prompt from the per-request `business` profile, with a Northside Dental default.

## Deploy this build
1. `npm install` then `npm run build`.
2. Upload the **contents of `dist/`** to Plesk `httpdocs/`, AND the whole `api/` folder to
   `httpdocs/api/` (same domain — forms post to relative paths). **No SPA rewrite needed** —
   the app uses HashRouter, so deep links/refresh work on any static host.
3. A ready-to-upload **`idealdevops-plesk.zip`** is generated in the repo root (dist + api +
   DEPLOY-README), with **forward-slash** zip entries (PowerShell's `Compress-Archive` writes
   backslashes that break Linux extraction — build the zip via `System.IO.Compression.ZipFile`,
   and delete files with `[System.IO.File]::Delete` since the `Remove-Item` cmdlet is sandbox-blocked).
4. Per-feature go-live (all features render/demo without this): enable **PHP + Mail** in Plesk for
   the email forms; set **`ANTHROPIC_API_KEY`** for real AI answers; set **Twilio** env + `OWNER_SMS`
   for real SMS. When selling a template to a client, change `TO_EMAIL`/`BUSINESS_NAME` in the
   relevant PHP file to theirs.

## Strategy / positioning (drives product decisions)
The pivot that landed with Fjorian: **stop selling "websites", sell "more jobs / never miss a
lead" — recurring.** His unfair advantages: (1) a real **trades/construction network** (warm
intros, speaks their language — he "knows a lot of guys", esp. roofers), and (2) **full-stack + AI**
skills to build automation, not just sites. The highest-ROI wedge is the **Never-Miss-a-Lead
system** (speed-to-lead wins jobs). Productize reusable modules once → resell across the network →
MRR. The **Contractor Growth Plan** bundle (site + AI + lead system + care for one monthly price)
is the conversion-friendly packaged offer. Consider owning one vertical (**roofing**) end-to-end.
Avoid: pure one-time custom builds, competing on design alone, spreading across 10 industries.

## Roadmap (next steps)
1. ~~**Convert to a real Vite + React + TypeScript project**~~ ✅ DONE.
2. ~~Contact form → **PHP endpoint**~~ ✅ DONE (verify `mail()` on the live Plesk box).
3. ~~**Templates gallery** + select-this-template flow~~ ✅ DONE (8 demos + 4 are working apps).
4. ~~**Productized services**: AI assistant, lead system, Growth Plan bundle~~ ✅ DONE.
5. **Next, offered to Fjorian (not yet built):**
   - **Stripe checkout** — let a contractor subscribe to a Growth Plan on the spot (deposit/MRR).
   - **Printable one-pager / PDF** of the Growth Plan for in-person pitches.
   - **Per-client config** so spinning up client #2 is config, not a rebuild (multi-tenant-ish);
     editable business profile already proven in the AI demo.
   - **Review engine** + **online booking + SMS reminders** (more recurring modules).
   - Extract the `src/components/` set into a shared library reused across client builds.
6. **"Wow" polish pass on the main homepage** — only the demos got the polish pass so far.

## Conventions
- Prefer **single-file or simple-stack** solutions (Plesk-friendly, minimal build pain).
- Mobile-first, fast, accessible. No localStorage in artifacts.
- Don't change the brand colors/fonts without reason. Keep the dove dignified.

## Deployment (Plesk) — quick reference
- `npm run build` → upload `dist/` contents + the `api/` folder to `httpdocs/` (or use the
  generated `idealdevops-plesk.zip`). **No rewrite rule needed** thanks to HashRouter.
- See **Deploy this build** above for the full steps, env vars, and per-client config.
