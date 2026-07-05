IdealDevOps — Plesk deployment
==============================

The zip's contents mirror what your domain's httpdocs/ should contain.

UPLOAD
1. In Plesk > Files, open httpdocs/ (your domain root).
2. Upload idealdevops-plesk.zip and Extract it there. You should end up with:
      httpdocs/index.html
      httpdocs/assets/...
      httpdocs/logo.svg
      httpdocs/api/contact.php
      httpdocs/api/roof-quote.php
   (You can delete this DEPLOY-README.txt from the server afterward.)

ROUTING
- The site uses hash routing (e.g. /#/templates), so NO rewrite rule is needed.
  Deep links and page refresh work out of the box on any static host.

PHP BACKENDS (need PHP enabled in Plesk)
- api/contact.php    -> main contact form  -> emails: quote@idealdevops.com
- api/roof-quote.php -> SummitRoof template -> emails: quote@idealdevops.com
  If you hand a roofing template to a specific client, edit TO_EMAIL at the top
  of roof-quote.php to that client's inbox first.
  (The two mail() endpoints need the domain's Mail enabled in Plesk.)
- api/ai-agent.php   -> AI Assistant demo  -> calls the Claude API
  To make the chat answer with real AI, set an environment variable
  ANTHROPIC_API_KEY (Plesk > PHP Settings, or hardcode API_KEY in the file for a
  quick test). Without a key the widget falls back to its built-in demo answers,
  so the demo still works. Default model is claude-opus-4-8; switch the MODEL
  constant to claude-haiku-4-5 for a much cheaper high-volume bot.
- api/lead.php       -> SpeedLead "never miss a lead" system
  Emails an instant lead alert to OWNER_EMAIL + an auto-reply to the customer.
  Edit BUSINESS_NAME / OWNER_EMAIL at the top per client. For real SMS alerts to
  the owner's phone, set TWILIO_SID / TWILIO_TOKEN / TWILIO_FROM env vars and the
  OWNER_SMS constant. Leads are logged to api/leads.jsonl.
- api/invoice/*.php  -> InvoiceFlow (multi-user invoicing SaaS): accounts + saved invoices,
  products/services catalog, clients, and business settings (PHP + SQLite). Files: _db.php,
  auth.php, invoices.php, products.php, clients.php, settings.php, send.php, pay-link.php.
  * The folder api/invoice/ must be WRITABLE by the web user (it creates data.sqlite).
  * Without these files the app still works fully in the browser (localStorage demo mode).
  * Demo login is auto-seeded: demo@invoiceflow.app / demo1234.
  * Stripe "pay link": set env STRIPE_SECRET (sk_live_/sk_test_) to enable.
  * Email send (send.php) sends a formatted HTML invoice via PHP mail(); install Dompdf
    (composer require dompdf/dompdf, in api/) and it auto-attaches a real PDF. Needs Mail in Plesk.

SUBDOMAIN / OTHER DOMAIN
- Everything uses RELATIVE API paths, so it runs on any domain, subdomain, or
  subfolder as long as you upload dist/ and api/ TOGETHER (e.g. invoices.yourdomain.com
  with its own api/ folder). Nothing to change.
- Only if you host the FRONTEND and BACKEND on DIFFERENT domains: set
  window.INVOICEFLOW_API = "https://api.otherdomain.com/invoice/" (e.g. in index.html),
  AND add CORS headers + SameSite=None;Secure cookies on the PHP side. Same-origin
  (one domain/subdomain) is simplest and needs none of that.

UPDATING LATER
- Run "npm run build" in the project, then re-upload the new dist/ contents
  (keep the api/ folder).
