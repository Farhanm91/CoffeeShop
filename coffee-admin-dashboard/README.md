# Coffee Shop Admin Dashboard

Premium black and golden admin dashboard for the Coffee Shop app. The React Native app palette was reused from `coffe-shop/src/theme/theme.ts`: deep black `#0C0F14`, dark surfaces `#141921` / `#21262E`, and the warm coffee accent extended into gold `#D9A441`.

## Stack

- React + Vite + TypeScript
- React Router protected routes
- Firebase Auth, Firestore, Storage, and Cloud Messaging setup
- Recharts analytics
- Lucide React icons
- Tailwind CSS

## Run

```bash
cd coffee-admin-dashboard
npm install
npm run dev
```

Mock mode works immediately. To connect Firebase, copy `.env.example` to `.env.local` and fill in the Firebase web app values.

## Demo Login

When Firebase env values are empty, use:

- `admin@coffee.local` / `admin123`
- `staff@coffee.local` / `staff123`

With Firebase enabled, the login uses Firebase Authentication and checks the matching Firestore `users/{uid}` document for `admin`, `staff`, or `super_admin`.

To create your first real admin:

1. Create an email/password user in Firebase Authentication.
2. Copy that user's `uid`.
3. Create `users/{uid}` in Firestore:

```json
{
  "uid": "PASTE_AUTH_UID",
  "displayName": "Admin Barista",
  "email": "admin@example.com",
  "role": "admin",
  "status": "active",
  "registeredAt": "2026-05-19T00:00:00.000Z",
  "lastLoginAt": "2026-05-19T00:00:00.000Z",
  "totalOrders": 0,
  "totalSpent": 0
}
```

Mobile app customers are written with `role: "customer"` and cannot access the admin dashboard.

## Project Structure

```text
coffee-admin-dashboard/
  public/coffee-assets/       copied coffee imagery from the mobile app
  src/
    components/
      layout/                 sidebar and top header
      ui/                     buttons, cards, tables, modals, badges, forms
    config/firebase.ts        Firebase web SDK initialization
    contexts/                 auth, admin data, toast providers
    data/mockData.ts          Firebase-shaped fallback data
    pages/                    all dashboard screens
    routes/ProtectedRoute.tsx role-aware route guard
    services/                 Firestore, Storage, FCM helpers
    types/                    shared admin data types
    utils/                    formatting helpers
```

## Pages Included

- Admin Login and Forgot Password
- Dashboard Home
- Live Orders and Order Detail
- Menu Management
- Categories Management
- Payments
- Users
- Reports / Sales Analytics
- Coupons / Promotions
- Settings
- Notifications
- Audit Log

## Verification

```bash
npm run lint
npm run build
```

Both commands pass. Vite may warn about bundle size because Firebase, Recharts, and all pages are included in the initial bundle; lazy route imports can split that later.
