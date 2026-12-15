# Persimon CMS

The admin side of Persimon: everything members see in the app, and every conversation behind it.

Built with Next.js 16 (App Router, static export), React 19, Tailwind CSS 4, Motion and Radix primitives. Same tokens as the app: tint `#89341C`, secondary `#E4572E`, gold `#9A7637`, Inter.

## What it manages

| Area | What the team does there | Roles |
|---|---|---|
| Overview | Who is waiting, past the reply promise, open requests, plan revenue | All |
| Inbox | Live chat with members: replies, internal notes, saved replies, quotes, sharing products and services | Admin, Concierge |
| Requests | Board from Requested → Quoted → Paid → Delivered (drag cards), assignment, timeline | Admin, Concierge |
| Members | Plans, renewals, concierge, preferences, notes, CSV export | Admin, Concierge |
| Orders | Payments, deposits, refunds | Admin (Concierge views) |
| Identity checks | Purchases over the limit (default € 10,000); verify or reject | Admin, Concierge |
| Products / Services | Catalog with photos, prices, plan access, “complimentary for” | Admin, Editor (Concierge views) |
| Cities | Each city's “Near you” list, in order, with a live phone preview | Admin, Editor |
| Home content | Discover sections: order, audience, items, preview as Gold or new member | Admin, Editor |
| Notifications | Push messages by plan and city, lock-screen preview | Admin, Editor |
| Plans | Gold $1,000, Platinum $3,000, Black $10,000 a year; the services on each card | Admin (Editor views) |
| Team / Settings | Roles, invites, identity-check limit, contact details, saved replies | Admin |

## Run it

```bash
cd cms
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in cms/out
```

Sign in with a demo account (`mehrad@persimon.co` admin, `elena@persimon.co` concierge, `leo@persimon.co` editor). The code fills in by itself.

## Data and the backend

There's no backend yet. The CMS runs on sample data from prototype v2.3, kept in the browser, so every screen works as a full preview. **Settings → Reset sample data** starts over.

- `src/lib/data/types.ts`: the data model shared with the Flutter app, shaped like AWS Amplify Gen 2 models.
- `src/lib/data/backend.ts`: where Amplify plugs in. The store calls it after every change; swap the mock for an Amplify Data client and feed its subscriptions back into the store.
- `src/lib/access.ts`: what each role can open and edit.

## Deploying

`scripts/vercel-build.sh` (repo root) builds the prototype at `/`, this CMS at `/cms/` and the Flutter web preview at `/app/` into one Vercel project. To deploy the CMS on its own, build without `NEXT_PUBLIC_BASE_PATH`.
