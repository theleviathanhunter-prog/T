# Nocturne — a 3D, scroll-driven restaurant site

## Goal and users

A one-page site for **Nocturne**, a fictional seven-course tasting-menu restaurant in Lisboa.
It is for two readers: the guest who is deciding whether to book, and the owner who wants the
place to feel like the evening itself. "Working" means a guest can open the page, scroll through
a lit 3D plate that the scroll itself moves, read the menu and the room, and send a table request
that validates in the browser.

## Scope

In scope for Phase 1: the single landing page, the scroll-driven 3D hero, menu, chef, room and
booking request, with loading, empty, error and reduced-motion states.

Out of scope for Phase 1: a reservations backend, payments, deposit capture, multilingual copy,
a CMS, a private-dining page, email confirmations, analytics events.

## Architecture

- **Next.js 16 (App Router), TypeScript, Tailwind 4** — one page, server-rendered shell, dynamic routes for the API and admin.
- **three.js r1xx, no React wrapper** — the scene is built imperatively in `src/components/stage/scene.ts`
  and driven by scroll progress from `stage.tsx`; it keeps full control of disposal, the render loop
  and pause-when-offscreen behaviour.
- **Design tokens in `src/app/globals.css`** — one accent (brass `#d7a25f`), warm neutrals, Instrument
  Serif display + Inter text, 4/8 px spacing scale, two radii, two shadows, one reduced-motion block.
- **Content in `src/lib/content.ts`** — a single labelled fixtures file (courses, chapters, photos,
  booking copy). No CMS, no network calls, no invented API.
- **Photos in `public/stock/`** — Pixabay, credits in `CREDITS.md`.
- **Booking is real** — `POST /api/reservations` validates on the server (`src/lib/reserve/validate.ts`),
  checks space in a transaction and stores the cover in SQLite (`src/lib/reserve/store.ts`, Node's built-in
  `node:sqlite`, file at `.data/nocturne.sqlite`). Capacity lives in `src/lib/reserve/config.ts`:
  24 covers a night, two seatings (18:30 and 21:00, 12 each), dark Sunday–Wednesday, up to 120 days ahead.
- **Mail** — `src/lib/reserve/emails.ts` writes the guest confirmation and the pass notification;
  `mail.ts` sends them through Resend when `RESEND_API_KEY` is set, otherwise queues them in the
  `outbox` table and the UI says "queued", never "sent".
- **Admin** — `/admin` lists the week's covers per seating, behind a password (`ADMIN_PASSWORD`,
  demo default `nocturne-lisboa`) and an HMAC-signed cookie (`src/lib/reserve/auth.ts`).
- **Hosting**: a Node host (Vercel by default) — the app is no longer a static export; the API routes,
  SQLite file and cookie need a server runtime. Keep `.data` on a persistent volume.
- **Env** — see `.env.example`: `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`,
  `PASS_EMAIL`, `NOCTURNE_DATA_DIR`.

## Risks and assumptions

- WebGL absent or blocked → the hero swaps to a still photo (`stage-poster`) with the same alt text.
- Scroll-linked 3D can cost frames on low-end phones → the loop pauses off-screen, `devicePixelRatio`
  is capped, and reduced-motion stops the camera drift.
- The restaurant, prices and people are fictional; the booking screen reports exactly what happened (saved, mail sent or queued), never more.
- Assumed copy: €145 tasting menu, €85 wine pairing, €45 zero-proof pairing; seating Thu–Sat, 18:30–21:00.

## Phase 1: The page and its 3D hero

Goal: a guest can scroll a lit plate and reach a validated table request.

- [x] Unpack the closest starter and re-skin it to a restaurant (starter assets removed)
- [x] Design tokens and art direction: dark editorial, brass accent, serif display
- [x] Scroll-driven 3D scene in a sticky canvas: scallop plate, candle, wine glass, four camera beats
- [x] Sections with real copy: seven-course menu, chef, room, visit and booking
- [x] States: WebGL loader, poster fallback, form validation, submitting, success, reduced motion
- [x] Build, preview and browser check at phone, tablet and desktop widths

Acceptance: opening `/` shows the plate under one warm lamp; scrolling moves the camera from a low
three-quarter shot to a macro and pulls back to the candlelit table while four chapters fade through;
"Book a table" reaches a form that rejects non-Thursday–Saturday dates and confirms a reference.

## Phase 2: Real reservations

Goal: a request reaches the restaurant and the guest gets a confirmation.

- [x] Reservation API route with server-side validation and a storage layer (SQLite via `node:sqlite`)
- [x] Confirmation email to the guest and a notification to the pass (composed; sent through Resend when a key is set, otherwise queued in the outbox)
- [x] Availability check: 24 covers a night, two seatings, closed Sun–Wed (enforced in the store transaction and shown live in the form)
- [x] Admin list of the week's covers, gated behind a sign-in (`/admin`, password + signed cookie)

Acceptance: a submitted request appears in the restaurant's inbox and the guest receives an email
with the same reference the screen showed. Checked end to end in the browser at 390 and 1280 px:
the booking is stored, both messages sit in the outbox addressed to guest and pass with the same
reference, and `/admin` shows the cover under its seating. Live email delivery still needs a
Resend key and a verified sending domain.

## Phase 3: The private room and events

Goal: enquiries for the chef's table and full buy-outs have their own page.

- [x] Private dining page with capacity, minimum spend and its own enquiry form (`/private-dining`; the room rules live in `src/lib/content.ts` and `src/lib/reserve/enquiry.ts`)
- [x] Second 3D moment: the chef's table seen from above (`src/components/private/table-scene.ts`, scroll drift, pointer parallax, reduced-motion and photo fallback)
- [x] Press and guide quotes with sources (sample attributions to invented outlets in `content.ts`; no outbound links until real ones exist)

Acceptance: `/private-dining` explains the room, its price and its rules, and sends an enquiry.
Checked end to end at 390, 768 and 1440 px and by API: a valid enquiry returns a 201 with a
reference, is stored in the `enquiries` table, and both messages (guest confirmation, events desk)
sit in the outbox with the same reference; bad email, past date, closed day and an out-of-range
party are each rejected with a 400 and a field message. Live email delivery still needs a Resend
key and a verified sending domain, as in Phase 2.

## Phase 4: Content and language

Goal: the restaurant can change the menu without a developer.

- [x] Menu, prices and copy moved to a CMS with preview (`/admin/content`, behind the pass; content is bilingual JSON in `.data/content.json`, seeded from `src/lib/cms/defaults.ts`, saved through `POST /api/admin/content`; the editor has language tabs, a course list and a live preview pane, and Publish updates the live pages without a rebuild)
- [x] Portuguese and English routes with a language switch (`/` English, `/pt` Portuguese; strings in `src/lib/i18n.ts`, `<html lang>` set per request in `src/proxy.ts`; the header carries `Português` / `English`)
- [x] Structured data, Open Graph images and a sitemap (Restaurant JSON-LD per language in `src/components/site/schema.tsx`, 1200×630 `opengraph-image` routes, `sitemap.xml` with `hreflang` alternates; base URL from `NEXT_PUBLIC_SITE_URL`, default `https://nocturne.pt`)

Acceptance: editing a course in the CMS changes the live page; `/pt` reads in Portuguese.
Checked: signing in at `/admin/login`, renaming course one to "Ostra de prova" and publishing showed
the new name on `/` after a reload; the edit was reverted and republished, then the store file removed
so the site reads its defaults. `/pt` renders Portuguese copy and `<html lang="pt">`; the language
switch works both ways at 390 and 1440 px. `/sitemap.xml`, `/opengraph-image` and
`/pt/opengraph-image` return 200, and the production build resolves the OG image to
`https://nocturne.pt/...` (in dev it shows localhost, a Next dev-only fallback).

Open: `/pt/private-dining` does not exist yet; the private dining page and the enquiries it sends stay
in English, and the footer hides that link on `/pt`. The CMS is file-backed on the server, not a
hosted service, and publishing needs the admin password (`ADMIN_PASSWORD`, demo `nocturne-lisboa`).
