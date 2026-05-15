# Taplr MVP

A deployable MVP for Taplr: QR/NFC customer flow pages + live business dashboard.

## What is included

- Public landing page: `/`
- Customer QR page: `/b/the-local-spot`
- Business dashboard: `/dashboard/the-local-spot`
- Supabase Postgres schema
- Sample seed data
- Next.js API routes for queue, bookings, reviews, feedback, resources, and scan events
- Supabase Realtime dashboard updates
- Original static prototypes in `/public/prototype`

## Free deploy stack

- Vercel: frontend + Next.js server routes
- Supabase: Postgres database + Realtime
- SMS is mocked for now. Add Twilio later.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open:

```txt
http://localhost:3000
http://localhost:3000/b/the-local-spot
http://localhost:3000/dashboard/the-local-spot
```

## Supabase setup

1. Create a free Supabase project.
2. Go to SQL Editor.
3. Run `supabase/schema.sql`.
4. Run `supabase/seed.sql`.
5. Go to Project Settings → API.
6. Copy these into `.env.local` and Vercel env vars:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_DEMO_BUSINESS_SLUG=the-local-spot
```

## Demo flow to pitch clients

1. Open the dashboard on your laptop: `/dashboard/the-local-spot`
2. Open the customer page on your phone: `/b/the-local-spot`
3. Join the waitlist or book an appointment.
4. The dashboard updates automatically using Supabase Realtime.
5. Staff can mark a customer as ready, seated, or cancelled.

## Important security note

This is a demo MVP. Public read policies are enabled so the client demo works easily. Before real customers use it, add business owner authentication and restrict reads/writes by business membership.

## Suggested next upgrades

- Add Supabase Auth for business owners and staff.
- Add Twilio SMS notifications.
- Add Stripe subscriptions.
- Add per-business customization: logo, colors, services, hours, Google review URL.
- Add real analytics dashboards for peak hours, average wait time, and conversion rates.
