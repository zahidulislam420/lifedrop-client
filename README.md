# LifeDrop — Client

Frontend for **LifeDrop**, a blood donation platform built for `Assignment-10_CAT_0002.pdf`. Users register as donors, post and respond to blood donation requests, and admins/volunteers manage users and requests. Public visitors can browse pending requests, search donors, and chat with a blood-donation assistant.

- **Repository**: https://github.com/zahidulislam420/lifedrop-client
- **Live URL**: _to be added after deployment_ (see `../docs/OPEN_QUESTIONS.md` Q-5)
- **API**: separate Express + MongoDB server in [`../server`](../server) (its own git repository)
- **This folder**: its own git repository (no root repo)

## Tech stack

| Package | Purpose |
|---|---|
| `next` 16.5 (App Router, `cacheComponents`) | Routing, SSR/static shell, `/api/*` rewrite proxy to the Express server |
| `react` 19.3 | UI runtime |
| `@heroui/react` + `@heroui/styles` v3 | Accessible component library (compound API, no Provider) |
| `tailwindcss` v4 (CSS-first) | Styling via tokens in `src/app/theme.css` |
| `typescript` (strict) | Types |
| `react-hook-form` + `@hookform/resolvers` + `zod` | Forms and client/server validation |
| `lucide-react` | Icons |
| `recharts` | Dashboard requests chart (daily / weekly / monthly) |
| `jspdf` | PDF export of donor search results |
| `babel-plugin-react-compiler` | React Compiler (enabled in `next.config.ts`) |

## Features

### Public site
- **Home `/`** — red/black hero banner with **Join as a donor** and **Search Donors**, featured pending requests, blood compatibility reference, Contact Us form (posts to `/api/v1/contact`), footer.
- **Donation Requests `/donation-requests`** — pending requests only, with View → details.
- **Request Details `/donation-requests/[id]`** — private; redirects to `/login?next=…` when signed out. **Donate** opens a confirmation modal and moves the request `pending → inprogress`.
- **Search Donors `/search`** — blood group + district + upazila filters, results table, PDF download.
- **AI Chatbot** — floating widget on public pages; calls `/api/v1/chat` (server uses AI provider or built-in knowledge base).
- **Login `/login`** and **Register `/register`** — register includes avatar upload (resized client-side; server stores via imgBB or data-URL fallback), blood group, district/upazila (from `src/data/bd-geo.json`).

### Dashboard (private, sidebar layout, no top navbar)
- **`/dashboard`** — role-aware home. Donors see a welcome, 3 most recent own requests and quick actions; admins/volunteers see stat cards (users, funding, requests) and a requests chart with daily/weekly/monthly tabs.
- **`/dashboard/profile`** — read-only view with Edit → Save toggle; email is never editable.
- **`/dashboard/my-donation-requests`** — own requests table with status filter and pagination.
- **`/dashboard/create-donation-request`**, **`/dashboard/edit-donation-request/[id]`** — request form (recipient, location, hospital, blood group, date, time, message).
- **`/dashboard/all-users`** (admin) — filters, pagination, block/unblock, make volunteer/admin.
- **`/dashboard/all-blood-donation-request`** (admin/volunteer) — all requests; admins get full actions, volunteers update status only.
- **`/dashboard/funding`** — total raised, contributions count, paginated funding history, **Give Fund** modal with preset/custom amount. Calls `/api/v1/fundings/checkout`: redirects to Stripe Checkout when configured, or records a demo payment when `STRIPE_SECRET_KEY` is empty. Handles `?session_id=` verification and `?canceled=1`.

Auth state comes from `AuthProvider` (`/api/v1/auth/me`); private pages render a loading shell while auth loads, then redirect if unauthenticated. Blocked users are rejected by the API (403).

## Getting started

Prerequisites: Node 24+, npm 11+, and the API server running (see `../server/README.md`).

```bash
cd client
cp .env.example .env.local     # API_PROXY_TARGET=http://localhost:5050 (macOS: 5000 is used by AirPlay)
npm install
npm run dev                    # http://localhost:3000
```

The browser calls `http://localhost:3000/api/v1/...`; Next rewrites `/api/:path*` to `API_PROXY_TARGET`, so the auth cookie stays same-origin.

Seed accounts (from the server seed script): admin `admin@lifedrop.app` / `Admin@12345`, volunteer `volunteer@lifedrop.app` / `Volunteer@12345`, donors `*@example.com` / `Donor@12345`.

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `API_PROXY_TARGET` | `http://localhost:5000` | Origin of the Express API that `/api/*` is rewritten to. Local dev on macOS uses `http://localhost:5050`. |

There are no secrets in the client — the server holds all credentials in its own `.env`.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js config) |
| `npx tsc --noEmit` | Type check |

### Deployment notes

- Host as a standard Next.js app (e.g. Vercel) and set `API_PROXY_TARGET` to the deployed API origin. Both must be HTTPS so the `secure` auth cookie works.
- Update the server's `CLIENT_ORIGIN` to the deployed client URL.
- `i.ibb.co` / `i.ibb.co.com` are allowed image hosts in `next.config.ts` for uploaded avatars.

## Project structure

```
client/
├── next.config.ts              # rewrites /api/* → API_PROXY_TARGET, image hosts, cacheComponents
├── src/
│   ├── app/
│   │   ├── theme.css           # red + black design tokens (dark default, light variant)
│   │   ├── layout.tsx          # fonts, metadata, Providers
│   │   ├── (public)/           # navbar + footer + chatbot: /, /donation-requests, /donation-requests/[id], /search
│   │   └── (dashboard)/        # sidebar shell: /dashboard/*
│   ├── components/
│   │   ├── auth/               # login/register forms, auth shell
│   │   ├── dashboard/          # shell, home, tables, request form, profile, funding, chart, stat cards
│   │   ├── donors/             # donor search + PDF export
│   │   ├── forms/              # react-hook-form wrappers around HeroUI fields
│   │   ├── home/               # hero, featured requests, compatibility, contact
│   │   ├── layout/             # site header, footer, chat widget
│   │   ├── providers/          # AuthProvider, ToastProvider
│   │   ├── requests/           # public list browser, request details + donate modal
│   │   └── ui/                 # logo, avatar, badges, states, confirm dialog, pagination, page header
│   ├── data/bd-geo.json        # 64 districts, 497 upazilas
│   └── lib/                    # api client, types, validators, format utils, auth context, avatar helper
```

## Conventions

- Theme: red accent on black; tokens from `src/app/theme.css` (`bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `bg-accent`, `text-brand`, `bg-brand-soft`, `text-success`, `text-warning`, `border-border`, …). No hardcoded hex in components.
- Every data view has loading, empty, error + retry states; mobile-first; labelled controls.
- Private pages set `export const instant = false` because auth is checked in the client shell.
- API contract: see `../docs/API.md`.
