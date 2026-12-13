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

Desktop আর মোবাইলে একসাথে দেখতে দুইটা terminal লাগবে। একই
folder-এ দুইটা `next dev` server একসাথে চলতে পারে না (Next.js dev
lock, port আলাদা হলেও আটকে দেয়) — তাই desktop-এর server একটাই
চলবে, আর মোবাইলের port 3002 সেই server-এর দিকে proxy দিয়ে যাবে:

1. Terminal 1 (desktop): `pnpm dev`
   → desktop browser-এ খুলুন `http://localhost:3000`
2. Terminal 2 (মোবাইল): `pnpm dev:phone`
   → এটা port 3002 থেকে 3000-এ forward করে
   (`scripts/dev-phone-proxy.mjs`)।
3. মোবাইল আর PC একই Wi-Fi-তে রাখুন।
4. PC-র Wi-Fi IPv4 address বের করুন: Windows-এ `ipconfig` চালিয়ে
   "Wireless LAN adapter Wi-Fi" অংশের "IPv4 Address" লাইনটা দেখুন
   (সাধারণত `192.168.x.x` দিয়ে শুরু হয়, যেমন `192.168.0.105`)।
5. মোবাইলের browser-এ খুলুন: `http://<PC-Wi-Fi-IPv4>:3002`
   (যেমন `http://192.168.0.105:3002`)।
6. Windows Firewall Node.js-এর অনুমতি চাইলে Private network-এ
   Allow করুন।

মনে রাখবেন: মোবাইলে `localhost` মানে মোবাইল নিজেই, PC নয় — তাই
PC-র IP address ব্যবহার করতে হবে। আর ইন্টারনেটের public IP
(যেমন `103.x.x.x`) দিয়েও হবে না, Wi-Fi-এর local IPv4-টাই লাগবে।

Desktop আর মোবাইল একই server দেখে বলে code বদলালে দুটোতেই নিজে
থেকে update হবে (hot reload)। মাঝে মাঝে মোবাইলের browser-এ একবার
manual refresh লাগতে পারে। বন্ধ করতে দুই terminal-এই Ctrl+C।

শুধু মোবাইলে দেখতে চাইলে বিকল্প: এক terminal-এ `pnpm dev:host`
চালিয়ে মোবাইলে `http://<PC-Wi-Fi-IPv4>:3002` খুলুন (তখন desktop-এও
`http://localhost:3002` ব্যবহার করতে হবে, 3000 নয়)।

## Auth check mode (temporary, frontend only)

Backend auth is not built yet, so register/login run in a temporary
frontend-only check mode: `NEXT_PUBLIC_AUTH_MODE=local` (the default
when unset; see `.env.example`). Accounts are stored only in the
browser's localStorage (password as a salted SHA-256 hash), OTP codes
are shown in a popup instead of SMS, and Google sign-in stays off
until the backend exists. Register or log in as ক্রেতা/ব্যবসায়ী and you
are redirected to that role's dashboard; the same email/phone may
hold both a customer and a business-owner account.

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
    (customer)/customer/     # customer area (own layout)
    (shopkeeper)/shopkeeper/ # business owner + staff area (own layout)
    (admin)/admin/           # admin area (own layout)
  components/
    ui/                      # global UI primitives (button, card, input, ...)
    layout/                  # role shell, headers
    providers/               # global providers (TanStack Query, ...)
  features/                  # one folder per feature (see src/features/README.md)
  hooks/                     # shared hooks
  lib/
    api/                     # single API client + endpoint map
    auth/                    # session types/helpers
    config/                  # env validation, site config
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
