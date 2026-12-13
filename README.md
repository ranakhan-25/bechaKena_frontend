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
