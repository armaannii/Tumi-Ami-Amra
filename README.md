# Tumi Ami Amra

**Find a cause. Show up. Make it count.**

Tumi Ami Amra ("You, Me, Us") is a community-service event platform for Bangladesh. It connects volunteers with social development events — clean-ups, tree plantings, blood drives, winter relief, health camps and more — and gives organisers a simple place to publish and manage those events.

This repository contains the **Next.js front end**: a marketing site, authentication, event discovery, event creation, joining, and an organiser dashboard. Event records are read from and written to a separate event API configured through `NEXT_PUBLIC_SERVER_URL`.

> **Heads up:** the event API is not included in this repository. To run the full application you need a compatible service (see [Event API contract](#event-api-contract)) or you will only be able to browse the static marketing pages.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Event API Contract](#event-api-contract)
- [Available Scripts](#available-scripts)
- [Deployment Information](#deployment-information)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Project Overview

Tumi Ami Amra is built around a simple idea: volunteering should be easy to discover and easy to organise. The app combines a public-facing landing page with a full event workflow:

- Visitors can browse every event, filter by cause, status and date, and read event details.
- Signed-in users can create events, join or leave them, and track the events they have joined.
- Organisers can edit and delete only the events they created.
- Authentication is handled by Better Auth with email/password plus Google and GitHub social login, using MongoDB as the data store and JWT-backed sessions for authenticated API calls.

The interface uses a distinctive neobrutalist design system — lime green, deep teal, hard offset shadows, uppercase Rubik headings and a light/dark theme toggle.

---

## Key Features

### Public experience

- **Landing page** with hero, stats, "how it works", feature highlights, recent events, gallery, testimonials, call-to-action and newsletter sections.
- **All events explorer** (`/pages/all-events`) with:
  - keyword search across title, location, category and description,
  - category chips generated dynamically from the loaded events,
  - status filter (open / upcoming),
  - sorting by soonest, latest, most volunteers, or title A–Z.
- **Upcoming events** (`/pages/upcomming-events`) showing future events sorted by date.
- **Event details** (`/pages/event-details/[eventId]`) with date, time, location, volunteer count, description and related events from the same category.
- **Responsive navigation**, mobile menu, dark/light mode toggle, and toast notifications.

### Accounts and authentication

- Email + password sign-up and login via Better Auth.
- Google and GitHub OAuth sign-in.
- JWT session/cookie caching (seven-day max age) and a JWT plugin for authenticated API requests.
- Shared auth page layout used by both login and sign-up.
- Protected routes enforced by `src/proxy.ts` (Next.js proxy/middleware convention) for `/pages/create-event`, `/pages/joined-events` and `/pages/manage-events`.

### Event management

- **Create event** form with inline validation, a category picker (including a custom "Other" type), start/end time fields, a future-date-only rule, thumbnail URL validation and a live card preview.
- **Join / leave an event** with immediate in-place state updates and toast feedback. Registration is blocked for closed events.
- **Joined events** page listing everything the signed-in user has joined, sorted by date.
- **Manage events** page showing only events created by the signed-in user.
- **Edit event** page prefilled with the existing event, with ownership checks on the server.
- **Delete event** with a confirmation prompt.
- The creator's email is stored with each event so ownership can be verified.

### Design and UX

- Neobrutalist visual language: thick borders, offset shadows, uppercase display type and bold colour blocks.
- Tailwind CSS v4 with design tokens defined in `src/app/globals.css`.
- HeroUI form components, shadcn/base-ui primitives and daisyUI available through the same CSS pipeline.
- Skeleton loading states and `Suspense` boundaries for event lists and detail pages.
- Accessible labels, error messages, `aria-*` attributes and keyboard-friendly controls in the main flows.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16.4.6](https://nextjs.org/) — App Router, Turbopack, React Compiler, Cache Components |
| Language | TypeScript 5 |
| UI runtime | React 19.3 |
| Styling | Tailwind CSS 4.3.3, CSS-first configuration, `tw-animate-css` |
| Component libraries | HeroUI 3.2.8, Base UI 1.9, shadcn 4.23 (`base-nova` style), daisyUI 5.8 |
| Icons | `lucide-react`, `lucide-brands` |
| Authentication | [Better Auth](https://www.better-auth.com/) 1.7.28 with the JWT plugin |
| Database | MongoDB via the Better Auth MongoDB adapter and the `mongodb` driver |
| Notifications | `react-hot-toast` |
| Email (installed, currently unused) | `resend` |
| Tooling | ESLint 9 with `eslint-config-next`, React Compiler Babel plugin |

> **No separate Tailwind or PostCSS config exists.** Tailwind v4 is configured entirely in `src/app/globals.css`, and CSS is compiled by Turbopack through the `@tailwindcss/turbopack` rule in `next.config.ts`.

---

## Project Structure

```text
tumi_ami_amra/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/[...all]/route.ts      # Better Auth catch-all handler
│   │   ├── pages/
│   │   │   ├── all-events/page.tsx         # Searchable/filterable event explorer
│   │   │   ├── create-event/page.tsx       # Create-event form + live preview
│   │   │   ├── event-details/[eventId]/
│   │   │   │   ├── page.tsx                # Event detail page
│   │   │   │   └── not-found.tsx
│   │   │   ├── joined-events/page.tsx      # Events the user has joined
│   │   │   ├── log-in/page.tsx             # Email/password + social login
│   │   │   ├── manage-events/
│   │   │   │   ├── page.tsx                # Events created by the user
│   │   │   │   └── [eventId]/update/page.tsx
│   │   │   ├── sign-up/page.tsx            # Registration
│   │   │   └── upcomming-events/page.tsx   # Future events (route spelling as-is)
│   │   ├── globals.css                     # Tailwind v4 + design tokens
│   │   ├── layout.tsx                      # Fonts, navbar, footer, toaster
│   │   └── page.tsx                        # Landing page
│   ├── components/
│   │   ├── auth/auth-shell.tsx             # Shared auth layout and field styles
│   │   ├── events/                         # Explorer, join/delete/edit components
│   │   ├── layout/                         # Navbar, footer, theme toggle
│   │   ├── sections/                       # Landing-page sections
│   │   └── ui/                             # EventCard, SectionHeading, Reveal, Button
│   ├── lib/
│   │   ├── auth.ts                         # Better Auth server config
│   │   ├── auth-client.ts                  # Better Auth React client
│   │   ├── getClientToken.ts               # JWT for browser requests
│   │   ├── getServerToken.ts               # JWT for server requests
│   │   ├── type.ts                         # Event type and status helpers
│   │   ├── ui.ts                           # Shared button style variants
│   │   └── utils.ts
│   └── proxy.ts                            # Route protection for authenticated pages
├── next.config.ts                          # Images, Turbopack CSS, compiler flags
├── eslint.config.mjs                       # Flat ESLint config
├── components.json                         # shadcn configuration
├── tsconfig.json
├── package.json
└── AGENTS.md                               # Notes for coding agents working in this repo
```

---

## Routes

| Route | Description | Auth required |
| --- | --- | --- |
| `/` | Landing page with marketing sections and recent events | No |
| `/pages/all-events` | Browse, search, filter and sort every event | No |
| `/pages/upcomming-events` | Future events sorted by date | No |
| `/pages/event-details/[eventId]` | Event details and related events | No |
| `/pages/log-in` | Login with email/password, Google or GitHub | No |
| `/pages/sign-up` | Create an account | No |
| `/pages/create-event` | Create a new event | Yes |
| `/pages/joined-events` | Events the user has joined | Yes |
| `/pages/manage-events` | Events created by the user | Yes |
| `/pages/manage-events/[eventId]/update` | Edit an owned event | Yes |
| `/api/auth/[...all]` | Better Auth API handler | — |

The route segment is intentionally spelled `upcomming-events` in the codebase; links use that exact path.

---

## Installation and Setup

### Prerequisites

- **Node.js 20.9 or newer** (required by Next.js 16)
- **npm** (a `package-lock.json` is committed)
- A **MongoDB** database — a local instance or a free MongoDB Atlas cluster
- A **compatible event API** reachable from the browser and server
- Optional: Google and GitHub OAuth apps if you want social login

### 1. Clone the repository

```bash
git clone https://github.com/armaannii/Tumi-Ami-Amra.git
cd Tumi-Ami-Amra
```

### 2. Install dependencies

```bash
npm install
```

For a reproducible install from the lockfile:

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env.local` file in the project root (or edit the existing gitignored `.env`) using the variables described in the next section.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

All variables are read through `process.env` in the codebase. `.env*` files are gitignored, so each developer must create their own.

```dotenv
# Public URL of the external event API (no trailing slash)
NEXT_PUBLIC_SERVER_URL=http://localhost:5000

# Better Auth server
BETTER_AUTH_SECRET=replace-with-a-long-random-string
BETTER_AUTH_URL=http://localhost:3000

# MongoDB connection string; the app uses the "TumiAmiAmra" database
MONGODB_URL=mongodb://localhost:27017

# Optional: Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional: GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Better Auth client base URL (see note below)
BSAE_URL=http://localhost:3000
```

| Variable | Required | Used by | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SERVER_URL` | Yes | Event pages, forms, join/delete buttons | Base URL of the external event API |
| `BETTER_AUTH_SECRET` | Yes | `src/lib/auth.ts` (Better Auth) | Secret used to sign sessions and tokens |
| `BETTER_AUTH_URL` | Yes | Better Auth server | Canonical URL of the app; also used for OAuth callbacks |
| `MONGODB_URL` | Yes | `src/lib/auth.ts` | MongoDB connection string; the adapter uses the `TumiAmiAmra` database |
| `GOOGLE_CLIENT_ID` | For Google login | `src/lib/auth.ts` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google login | `src/lib/auth.ts` | Google OAuth client secret |
| `GITHUB_CLIENT_ID` | For GitHub login | `src/lib/auth.ts` | GitHub OAuth client ID |
| `GITHUB_CLIENT_SECRET` | For GitHub login | `src/lib/auth.ts` | GitHub OAuth client secret |
| `BSAE_URL` | No | `src/lib/auth-client.ts` | Better Auth base URL for the client instance |

> **Note on `BSAE_URL`:** the name is misspelled in the source (likely intended as `BASE_URL`), and it is not prefixed with `NEXT_PUBLIC_`. In a browser bundle Next.js only exposes `NEXT_PUBLIC_*` variables, so this value resolves to `undefined` client-side and Better Auth falls back to the current origin. If your auth server lives on a different origin, fix the variable name in `src/lib/auth-client.ts` and expose it with the `NEXT_PUBLIC_` prefix.

### OAuth callback URLs

When configuring Google or GitHub, use:

```text
{BETTER_AUTH_URL}/api/auth/callback/google
{BETTER_AUTH_URL}/api/auth/callback/github
```

For local development this becomes `http://localhost:3000/api/auth/callback/google` and `http://localhost:3000/api/auth/callback/github`.

---

## Running Locally

Start the development server:

```bash
npm run dev
```

Then visit:

- Home: [http://localhost:3000](http://localhost:3000)
- All events: [http://localhost:3000/pages/all-events](http://localhost:3000/pages/all-events)
- Upcoming events: [http://localhost:3000/pages/upcomming-events](http://localhost:3000/pages/upcomming-events)
- Login: [http://localhost:3000/pages/log-in](http://localhost:3000/pages/log-in)

### What you can test without the event API

The landing page, static sections, auth pages and route protection work independently. Event lists and details require `NEXT_PUBLIC_SERVER_URL` to point at a running API; otherwise those pages will throw a "Could not load events" error.

### What you can test without OAuth credentials

Email/password registration and login work as long as MongoDB and Better Auth are configured. The Google and GitHub buttons will fail until their credentials are added.

### Production build locally

```bash
npm run build
npm run start
```

### Type checking and linting

There is no test suite or `typecheck` script in this repository. Before opening a pull request, run:

```bash
npx tsc --noEmit
npm run lint
```

`npm run build` also performs type checking.

---

## Event API Contract

The front end expects an external HTTP API at `NEXT_PUBLIC_SERVER_URL`. The endpoints below are the ones actually called in the code; the service itself is not part of this repository.

| Method | Endpoint | Used for | Auth |
| --- | --- | --- | --- |
| `GET` | `/event-info` | List all events | — |
| `GET` | `/event-info/:eventId` | Fetch a single event | — |
| `POST` | `/event-info` | Create an event | Bearer JWT |
| `PATCH` | `/event-info/:eventId` | Update an event | Bearer JWT |
| `DELETE` | `/event-info/:eventId` | Delete an event | Bearer JWT |
| `POST` | `/event-joins-user` | Join an event | Bearer JWT |
| `DELETE` | `/event-joins-user/:eventId` | Leave an event | Bearer JWT |
| `GET` | `/joined-events/:email` | List events joined by a user | — |

Authenticated requests send a JWT obtained from Better Auth:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

- Browser requests call `authClient.token()` through `src/lib/getClientToken.ts`.
- Server-side code can use `auth.api.getToken()` through `src/lib/getServerToken.ts`.
- The create request sends the raw form fields plus `createdBy` (the signed-in user's email) and `createdAt` (ISO timestamp).
- Join sends `{ eventId, name, email }`; leave sends `{ email }`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server with Turbopack |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint using the flat config |
| `npx tsc --noEmit` | Type-check without emitting files |
| `npx eslint <file>` | Lint a single file or directory |

---

## Deployment Information

There is no deployment configuration (Vercel project file, Dockerfile or CI workflow) committed to this repository, so deployment is platform-agnostic. The app is a standard Next.js application and deploys cleanly to [Vercel](https://vercel.com/).

### Deployment checklist

1. **Set every environment variable** from the [Environment Variables](#environment-variables) section in your hosting provider's dashboard. At minimum: `MONGODB_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URL`.
2. **Set `BETTER_AUTH_URL` to the public production URL** (for example `https://your-domain.com`). OAuth callbacks and cookie behaviour depend on it.
3. **Register production OAuth callbacks** for Google and GitHub using the production host.
4. **Allow network access** to MongoDB from your host (for MongoDB Atlas, add the deployment provider's IP ranges or use a suitable network configuration).
5. **Host the event API** separately and point `NEXT_PUBLIC_SERVER_URL` at its public HTTPS URL. Because event pages are server-rendered and some requests are made directly from the browser, the API must be reachable from both environments.
6. **Build and start** with `npm run build` followed by `npm run start`, or let Vercel run the default Next.js build.
7. **Verify protected routes** after deployment: signing out and visiting `/pages/create-event`, `/pages/joined-events` or `/pages/manage-events` should redirect to `/pages/log-in`.

### Build configuration notes

- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, `reactCompiler` and `experimental.agentFeedback`.
- Remote images are allowed only from `images.pexels.com` and `ui-avatars.com`. If you add event images from other hosts, update `images.remotePatterns` — although event cards currently use plain `<img>` tags, not `next/image`.
- The managed `nextjs-agent-rules` block in `AGENTS.md` is regenerated by `next dev`.

---

## Known Limitations

These reflect the current state of the code rather than the product vision on the landing page:

- **The event API is external.** There is no event route or MongoDB event model in this repository; only the Better Auth catch-all route exists here.
- **The newsletter form is simulated.** `src/components/sections/newsletter.tsx` validates the email and shows a success state after a timeout; no request is sent.
- **Marketing copy describes features that are not implemented yet**, including verified organiser ID checks, smart alerts, tracked volunteer hours/certificates and live capacity boards.
- **Some links point to routes that do not exist**, such as `/login`, `/register`, `/forgot-password` in the footer and the password-reset button on the login page.
- **Social login requires credentials.** Without Google/GitHub environment variables, those buttons will not complete authentication.
- **There is no automated test suite or CI pipeline.**
- **`BSAE_URL` is misspelled and not publicly exposed**, as noted in the environment-variable section.

---

## Future Improvements

- **Move the event API into this repository** (or add it as a shared package) so the full stack can be cloned and run in one step.
- **Replace the mock newsletter with a real endpoint**, likely using the already-installed Resend dependency.
- **Add password reset and email verification** flows to complete the Better Auth setup.
- **Build an image upload flow** (for example, object storage with presigned URLs) instead of requiring organisers to paste a thumbnail URL.
- **Implement the promised organiser verification and volunteer-hour certificates**, or adjust the landing-page copy to match what is available.
- **Add pagination or infinite scrolling** to the all-events explorer as the event count grows.
- **Introduce form and API tests** plus a CI workflow running `tsc --noEmit`, `eslint` and `next build`.
- **Fix route naming and dead links** — standardise the `upcomming-events` spelling and align footer links with real routes.
- **Unify the Better Auth client configuration** and correct the `BSAE_URL` environment variable.
- **Add structured error and empty states** for every data-fetching page, including the related-events section when the API is unavailable.

---

Built with Next.js, Better Auth and MongoDB. If you are extending the project, start with `src/lib/auth.ts`, `src/lib/type.ts` and the event components in `src/components/events/` — they define the authentication boundary and the data contract the rest of the app relies on.
