# FixMate — Client (Next.js 16)

Customer, technician and admin web app for the FixMate repair booking platform. Uses the Express API in `../server` for all business data and BetterAuth + MongoDB for authentication.

- **Live URL:** `https://fixmate-client.vercel.app` *(placeholder — replace after deploying to Vercel)*

## Quick start

```bash
npm install
# copy .env.example to .env.local and fill in values
npm run dev        # http://localhost:3000 (API expected at http://localhost:5000)
```

Demo accounts (seeded by `server/npm run seed`):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@fixmate.com` | `Admin@1234` |
| Technician | `tanvir@fixmate.com` | `Tech@1234` |
| Technician | `sadia@fixmate.com` | `Tech@1234` |
| Customer | `nusrat@fixmate.com` | `Customer@123` |
| Customer | `arif@fixmate.com` | `Customer@123` |

## Environment variables (`.env.local`)

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_SECRET` | Long random secret for BetterAuth |
| `BETTER_AUTH_URL` | Client public URL (`http://localhost:3000`) |
| `MONGODB_URI` | MongoDB connection string (same cluster as server) |
| `DB_NAME` | `fixmate` (must match server) |
| `JWT_SECRET` | Must equal the server's `JWT_SECRET` |
| `NEXT_PUBLIC_API_URL` | Express API base URL (`http://localhost:5000`) |
| `NEXT_PUBLIC_APP_URL` | Client base URL (`http://localhost:3000`) |
| `TRUSTED_ORIGINS` | Optional comma-separated extra origins for BetterAuth |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB key for service and avatar image uploads |

## Features

- **Public:** home with category cards → `/services?category=...`; `/services` with server-side search, category/mode filters, sorting and pagination synced to the URL (persists on reload); service detail + Request Repair dialog; about; custom 404, error and loading pages.
- **Auth:** `/sign-in`, `/sign-up` (customer or technician; role sanitised server-side), `GET /api/auth/token` issues the HS256 JWT for the API, `lib/api.ts` caches it and retries once on 401.
- **Customer dashboard:** overview with charts, My Bookings (status tabs, job timeline, cancel confirmation, Stripe Checkout pay button), Payment History, Update Profile.
- **Technician dashboard:** overview, Add a Service, My Services (edit, delete, availability switch), Requests (accept / reject, start job, complete with final amount).
- **Admin dashboard:** overview with donut + bar charts, Manage Users (role changes), Service Approval (approve / reject), All Bookings (tabs, search, detail dialog with timeline), Transactions.
- **UX:** sticky navbar with avatar dropdown, mobile menu and active links; footer with X logo; dark mode toggle (`d` hotkey); Sonner toasts; confirmation modals; empty states; skeletons; consistent status badge colours.

### Optional features (picked 3)
1. **Job timeline** — `components/shared/booking-timeline.tsx` renders the server's `statusHistory` and payment step.
2. **Server-side pagination** — `/services` paginates through `GET /api/services?page=&limit=` and syncs `page` in the URL.
3. **Dark mode toggle** — `next-themes` + navbar toggle, persisted.

## npm packages (why)

- `next` 16.5.3 / `react` 19.3.1 — App Router framework.
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb` — authentication and sessions in the `fixmate` DB.
- `jose` — signs the API JWT in `app/api/auth/token/route.ts`.
- `recharts` — dashboard donut (`donut-chart.tsx`) and bar (`bar-chart.tsx`) charts.
- `sonner` — toast notifications.
- `next-themes` — light/dark theme.
- `lucide-react` and the shadcn `base-nova` primitives (`@base-ui/react`, `cn`, `class-variance-authority`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `shiki`, `tw-animate-css`) — UI components.
- `tailwindcss` v4 — styling; `typescript`, `eslint`, `prettier` — tooling.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Deploying to Vercel

1. Import this `client/` directory as the project root.
2. Set the environment variables above; use the deployed API URL for `NEXT_PUBLIC_API_URL` and the Vercel URL for `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL` and `TRUSTED_ORIGINS`.
3. On the API server set `CLIENT_URL` (and optionally `ALLOWED_ORIGINS`) to the Vercel origin so CORS and Stripe redirects work.
