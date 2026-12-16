# বেচাকেনা (BechaKena) — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS frontend for the BechaKena
platform: e-commerce + business accounting for neighbourhood businesses through large
markets. Backend lives in the separate `bechaKena_backend` repository (NestJS).

## চালু করা (Run locally)

```bash
git checkout rana
pnpm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL ঠিক করুন
pnpm run dev                  # http://localhost:3000
```

Other scripts: `pnpm run build`, `pnpm run start`, `pnpm run lint`,
`pnpm run typecheck`, `pnpm run format`.

### মোবাইলের browser-এ খুলুন (Open on your phone)

সাধারণত desktop-এই `pnpm dev` দিয়ে কাজ করুন
(`http://localhost:3000`)। মোবাইলে দেখতে চাইলে এক terminal-এ
`pnpm dev:host` চালান, তারপর:

1. মোবাইল আর PC একই Wi-Fi-তে রাখুন।
2. PC-র Wi-Fi IPv4 address বের করুন: Windows-এ `ipconfig` চালিয়ে
   "Wireless LAN adapter Wi-Fi" অংশের "IPv4 Address" লাইনটা দেখুন
   (সাধারণত `192.168.x.x` দিয়ে শুরু হয়, যেমন `192.168.0.105`)।
3. মোবাইলের browser-এ খুলুন: `http://<PC-Wi-Fi-IPv4>:3002`
   (যেমন `http://192.168.0.105:3002`)। তখন desktop-এও
   `http://localhost:3002` ব্যবহার করতে হবে, 3000 নয় — একই
   folder-এ দুইটা `next dev` server একসাথে চলতে পারে না
   (Next.js dev lock, port আলাদা হলেও আটকে দেয়)।
4. Windows Firewall Node.js-এর অনুমতি চাইলে Private network-এ
   Allow করুন, আর Wi-Fi network-এর profile যেন Private থাকে।

মনে রাখবেন: মোবাইলে `localhost` মানে মোবাইল নিজেই, PC নয় — তাই
PC-র IP address ব্যবহার করতে হবে। আর ইন্টারনেটের public IP
(যেমন `103.x.x.x`) দিয়েও হবে না, Wi-Fi-এর local IPv4-টাই লাগবে।
Code বদলালে মোবাইলেও নিজে থেকে update হবে (hot reload); মাঝে
মাঝে একবার manual refresh লাগতে পারে। বন্ধ করতে Ctrl+C।

## Auth check mode (temporary, frontend only)

Backend auth is not built yet, so register/login run in a temporary
frontend-only check mode: `NEXT_PUBLIC_AUTH_MODE=local` (the default
when unset; see `.env.example`). Accounts are stored only in the
browser's localStorage (password as a salted SHA-256 hash), OTP codes
are shown in a popup instead of SMS, and Google sign-in stays off
until the backend exists. Register or log in as ক্রেতা/ব্যবসায়ী and you
are redirected to `/dashboard`, which renders that role's own
separate dashboard (own sidebar, cards and chart); the same email/phone may
hold both a customer and a business-owner account. Admin has separate
pages at `/admin/login` and `/admin/register` (never linked from the
navbar/landing, not in the public role select) with the same check-mode
flow into the admin dashboard; in production the backend must protect
admin registration server-side (owner approval/invite/secret) — see
`src/types/auth.ts`.

When backend auth lands, set `NEXT_PUBLIC_AUTH_MODE=api` in
`.env.local` — the same UI then uses the real API contract
(`src/types/auth.ts`). **Production must use `api` mode; never ship
local mode.**

## কাঠামো (Structure)

```
src/
  app/
    page.tsx                 # home
    manifest.ts              # PWA manifest
    dashboard/               # /dashboard — each role's own dashboard + sidebar
    (customer)/customer/     # legacy path, redirects to /dashboard
    (shopkeeper)/shopkeeper/ # legacy path, redirects to /dashboard
    (admin)/admin/           # legacy path, redirects to /dashboard
    (auth)/admin/login|register/  # separate admin auth pages (/admin/login, /admin/register)
  components/
    ui/                      # global UI primitives (button, card, input, ...)
    layout/                  # dashboard shell/sidebar, headers
    dashboard/               # per-role dashboards, cards, chart, empty states
    providers/               # global providers (TanStack Query, ...)
  features/                  # one folder per feature (see src/features/README.md)
  hooks/                     # shared hooks
  lib/
    api/                     # single API client + endpoint map
    auth/                    # session types/helpers
    config/                  # env, site, section theme, per-role dashboard menus
    constants/               # roles, routes (single source of truth)
    utils/                   # formatting, cn, ...
  types/                     # shared types (API envelope, pagination)
public/
  icon.svg                   # PWA icon
```

## নিয়ম (Working rules)

- একই কোড দুইবার লেখা যাবে না — shared জিনিস global ফাইলে রাখুন
  (`components/ui`, `lib/*`, `types`, `hooks`), feature code `features/`-এ।
- Route path ও API endpoint কখনো component-এ hard-code করবেন না;
  `lib/constants/routes.ts` ও `lib/api/endpoints.ts` থেকে নিন।
- প্রতিটি role শুধু নিজের data দেখবে — আসল নিরাপত্তা backend-এ
  (role + ownership check প্রতিটি API-তে); frontend শুধু UI দেখায়/লুকায়।
- কোনো dummy/sample business data ব্যবহার করা যাবে না।

## Stack

Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, TanStack Query 5,
React Hook Form + Zod. PWA manifest included; offline sync and Play Store
(TWA) packaging come with the offline feature.
