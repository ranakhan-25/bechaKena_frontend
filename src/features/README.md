# Features

Feature code will live here, one folder per feature, so the same code is
never written twice. Planned folders (created when each feature is built,
not before):

- `auth/` — phone OTP login/registration, session
- `businesses/` — business profile, market selection, approval status
- `markets/` — market/area browsing
- `categories/` — category management (admin)
- `products/` — products, variants (size/colour), wholesale/retail price, stock, stock-out list
- `orders/` — cart, checkout, order tracking, order chat
- `ledger/` — daily sale/expense, customer baki ledger, "আমার হিসাব", disputes
- `creditors/` — paonadar list, settlement date, reminders, PDF attachments
- `payments/` — bKash/Nagad payment, TrxID verification
- `notifications/` — realtime notifications, push
- `offline/` — IndexedDB cache + sync queue
- `coupons/` — coupons and offers
- `commission/` — commission/subscription (admin + business owner view)
- `staff/` — staff accounts and permissions
- `admin/` — business approval, user management, reports, settings

Shared code does NOT go in feature folders. It goes in:

- `src/components/ui/` — UI primitives (button, card, input, ...)
- `src/components/layout/` — shells, headers
- `src/components/providers/` — global providers
- `src/lib/config/` — env, site config
- `src/lib/constants/` — roles, routes
- `src/lib/api/` — the single API client + endpoint map
- `src/lib/auth/` — session types/helpers
- `src/lib/utils/` — formatting and other pure helpers
- `src/types/` — shared TypeScript types
- `src/hooks/` — shared React hooks
