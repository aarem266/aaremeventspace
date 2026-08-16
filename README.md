# AAREM by Farm of Eden — Website

A premium, editorial event-management website built to the AAREM PRD:
static HTML5/CSS3/JS frontend, Node.js + MongoDB enquiry backend, deployed
on Vercel.

---

## ⚠️ About the photos and videos — read this first

This build was generated in an environment with **no internet access**, so
it was not possible to download real photographs or footage of Kerala
events into this package — and it would have been wrong to hotlink random
stock photos I couldn't verify the license or accuracy of and pass them off
as AAREM's work.

Instead, **every image/video slot on the site is a labeled placeholder**
rendered as custom SVG art in your exact brand palette — backwater ripples,
coconut-palm silhouettes, houseboats, brass oil lamps, banana-leaf motifs —
so the site never looks unfinished, and so the Kerala identity comes
through even before real photography is in place. This also matches your
own PRD (§34–35): *"Actual media will be provided later by the client... 
Placeholder content must not be presented as actual business information."*

### How to drop in real photos/videos

Every placeholder lives inside a `<div class="media-frame">`. To replace one:

```html
<!-- Before -->
<div class="media-frame" data-art="backwater">
  <span class="frame-tag">Replace: event setup, wide shot</span>
</div>

<!-- After -->
<div class="media-frame">
  <img src="assets/img/reception-setup.jpg" alt="AAREM reception setup at a Kerala backwater venue">
</div>
```

Just add a real `<img>` or `<video>` as the **first child** — the SVG art
system (`js/media-art.js`) automatically detects real media and skips
drawing artwork over it. No CSS changes needed.

For the hero and CTA background videos, uncomment the `<video>` markup left
in place as HTML comments directly above each placeholder in `index.html`,
`about.html`, `events.html`, `gallery.html`, and `contact.html`.

Recommended source: your own AAREM/Farm of Eden event photography and
footage. If you need stock imagery to fill gaps temporarily, use a licensed
provider (Shutterstock, Getty, Adobe Stock) rather than hotlinking — this
protects you legally once the site is public.

---

## Project structure

```
aarem/
├── public/                 # Static frontend (deployed as-is)
│   ├── index.html           Home
│   ├── about.html            About
│   ├── events.html           Events
│   ├── gallery.html          Gallery (filterable masonry + lightbox)
│   ├── contact.html          Contact / Enquiry form
│   ├── css/style.css        Design system (tokens, layout, components)
│   ├── js/main.js           Nav, scroll header, reveal animations
│   ├── js/media-art.js      Kerala-motif SVG placeholder system
│   ├── js/gallery.js        Filtering + lightbox
│   ├── js/form.js           Client-side validation + API submission
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── api/
│   └── enquiry.js           Vercel serverless function → POST /api/enquiry
├── server/
│   └── server.js            Local dev server (Express, serves public/ + API)
├── lib/                     Shared backend logic (used by both api/ and server/)
│   ├── db.js                 MongoDB connection (cached for serverless)
│   ├── Enquiry.js             Mongoose schema
│   ├── validateEnquiry.js     Server-side validation + sanitization
│   ├── rateLimit.js           Basic spam protection
│   ├── mailer.js              Email notification (SMTP via nodemailer)
│   └── enquiryHandler.js      Full request handler (validate → save → email)
├── package.json
├── vercel.json               Deployment config (static + serverless)
├── .env.example
└── .gitignore
```

---

## Running locally

```bash
npm install
cp .env.example .env      # then fill in MONGODB_URI, SMTP_*, EMAIL_TO
npm run dev
```

Visit `http://localhost:3000`. The enquiry form posts to `/api/enquiry`,
which validates the submission, stores it in MongoDB, and emails your
business inbox.

If `.env` is left unconfigured, form submissions still save to MongoDB (once
`MONGODB_URI` is set) — email sending is skipped gracefully with a console
warning rather than failing the request, since your email provider is
still "to be finalized" per the PRD.

---

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. Import the repo in Vercel.
3. Under **Project Settings → Environment Variables**, add every key from
   `.env.example` with real values.
4. Deploy. `vercel.json` routes `/api/enquiry` to the serverless function
   and everything else to the static site in `public/`.
5. Point your domain (via your Google Business/domain account, PRD §25) at
   the Vercel deployment.

---

## What's implemented against the PRD

- **All 5 pages** (Home, About, Events, Gallery, Contact) with the exact
  copy, section order, and CTAs specified in the PRD.
- **Enquiry form** with every field from §16, client + server validation,
  chip-style multi-select for services, success state matching §17's exact
  confirmation copy.
- **Email notification** formatted exactly per §18's structure.
- **MongoDB storage** with the exact field set from §21 — no payment data.
- **Spam protection**: honeypot field + IP rate limiting (§28). For
  production-grade protection, pair with Cloudflare Turnstile or hCaptcha —
  noted in `lib/rateLimit.js`.
- **SEO basics**: titles, meta descriptions, Open Graph tags, favicon,
  sitemap.xml, robots.txt, semantic heading hierarchy (§29).
- **Responsive design**: hamburger nav below 860px, fluid type scale,
  masonry gallery reflows to 1 column on mobile (§32).
- **Animation**: scroll reveals, hero Ken Burns zoom, hover states —
  respects `prefers-reduced-motion` (§33).
- **Scope note** on Events page exactly as specified (§12).

## What still needs AAREM's input before launch

- Real business phone, email, address, and social links (currently shown
  as `[ Business Phone ]` etc. — intentionally, per §35).
- Real event photography/video (see media section above).
- Final domain name and DNS handoff (§25).
- Chosen email provider's SMTP credentials (§26).
- A CAPTCHA key if you want stronger spam protection than the current
  honeypot + rate limit.
- Analytics snippet of choice (§30) — not included by default.
