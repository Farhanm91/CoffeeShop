export type UserRole = 'super_admin' | 'admin' | 'staff' | 'customer';

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending' | 'Completed' | 'Failed' | 'Refunded';

export type DiscountType = 'percentage' | 'fixed';

export type AuditAction =
  | 'order_status_changed'
  | 'order_created'
  | 'order_deleted'
  | 'menu_item_saved'
  | 'menu_item_deleted'
  | 'category_saved'
  | 'category_deleted'
  | 'user_status_changed'
  | 'payment_verified'
  | 'coupon_saved'
  | 'coupon_deleted'
  | 'settings_changed'
  | 'notification_deleted';

export interface OrderItem {
  itemId: string;
  name: string;
  size: string;
  quantity: number;
  unitPrice: number;
  addOns?: string[];
}

export interface Order {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  paymentMethod: string;
  notes: string;
  isUrgent?: boolean;
}

export interface MenuItemSize {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  sizes: MenuItemSize[];
  addOns: string[];
  featured: boolean;
  available: boolean;
  stock: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  itemCount: number;
}

export interface UserProfile {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  registeredAt: string;
  lastLoginAt: string;
  status: 'active' | 'blocked';
  totalOrders: number;
  totalSpent: number;
}

export interface Payment {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  reference: string;
  method: string;
  status: PaymentStatus;
  amount: number;
  paidAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  discountType: DiscountType;
  discountValue: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
  usageCount: number;
  bannerTitle?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'customer' | 'stock' | 'promotion';
  createdAt: string;
  read: boolean;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: AuditAction;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface ShopSettings {
  id: string;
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

export interface SalesPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface CreateOrderInput {
  customerName: string;
  itemId: string;
  quantity: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  notes: string;
}
