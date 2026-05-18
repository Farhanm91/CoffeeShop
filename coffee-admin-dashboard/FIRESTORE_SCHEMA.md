# Firestore Schema

Use these top-level collections. The UI already reads and writes using these names.

## `users`

```ts
{
  uid: string;
  displayName: string;
  email: string;
  role: 'super_admin' | 'admin' | 'staff' | 'customer';
  registeredAt: string | Timestamp;
  lastLoginAt: string | Timestamp;
  status: 'active' | 'blocked';
  totalOrders: number;
  totalSpent: number;
}
```

## `orders`

```ts
{
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  items: Array<{
    itemId: string;
    name: string;
    size: string;
    quantity: number;
    unitPrice: number;
    addOns?: string[];
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'Pending' | 'Accepted' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
  paymentStatus: 'Paid' | 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  createdAt: string | Timestamp;
  updatedAt: string | Timestamp;
  paymentMethod: string;
  notes: string;
  isUrgent?: boolean;
}
```

## `menu_items`

```ts
{
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  sizes: Array<{ name: string; price: number }>;
  addOns: string[];
  featured: boolean;
  available: boolean;
  stock: number;
  createdAt: string | Timestamp;
}
```

## `categories`

```ts
{
  name: string;
  description: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  itemCount: number;
}
```

## `payments`

```ts
{
  orderId: string;
  orderNumber: string;
  customerName: string;
  reference: string;
  method: string;
  status: 'Paid' | 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  amount: number;
  paidAt: string | Timestamp;
}
```

## `coupons`

```ts
{
  code: string;
  title: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startsAt: string | Timestamp;
  endsAt: string | Timestamp;
  active: boolean;
  usageCount: number;
  bannerTitle?: string;
}
```

## `notifications`

```ts
{
  title: string;
  message: string;
  type: 'order' | 'payment' | 'customer' | 'stock' | 'promotion';
  createdAt: string | Timestamp;
  read: boolean;
}
```

## `audit_logs`

```ts
{
  actorName: string;
  actorRole: 'super_admin' | 'admin' | 'staff' | 'customer';
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string | Timestamp;
}
```

## `settings`

Use a document id of `global`.

```ts
{
  shopName: string;
  logoUrl: string;
  workingHours: string;
  preparationTime: number;
  taxPercentage: number;
  currency: string;
  notificationsEnabled: boolean;
  paymentGateway: string;
  themeMode: 'dark' | 'system';
  adminName: string;
  adminEmail: string;
}
```
