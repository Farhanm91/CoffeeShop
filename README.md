# CoffeeShop

CoffeeShop contains two connected projects:

- `coffe-shop`: React Native customer app.
- `coffee-admin-dashboard`: React + Vite admin dashboard.

Both projects are set up to use the same Firebase project so orders placed in the mobile app can appear in the admin dashboard in real time.

## Mobile App

```bash
cd coffe-shop
npm install
npm run android
```

## Admin Dashboard

```bash
cd coffee-admin-dashboard
npm install
cp .env.example .env.local
npm run dev
```

Update `coffee-admin-dashboard/.env.local` with your Firebase web app values. The local file is ignored by Git so secrets and local settings are not uploaded.

## Firebase Collections

The integration uses these Firestore collections:

- `users`
- `orders`
- `payments`
- `notifications`
- `menu_items`
- `categories`
- `coupons`
- `audit_logs`
- `settings`

See `coffee-admin-dashboard/FIRESTORE_SCHEMA.md` for the dashboard schema details.
