/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  mockAuditLogs,
  mockCategories,
  mockCoupons,
  mockMenuItems,
  mockNotifications,
  mockOrders,
  mockPayments,
  mockSettings,
  mockUsers,
} from '../data/mockData';
import {
  deleteRecord,
  subscribeToCollection,
  updateRecord,
  uploadAsset,
  upsertRecord,
} from '../services/firestoreService';
import type {
  AuditAction,
  AuditLog,
  Category,
  Coupon,
  CreateOrderInput,
  MenuItem,
  NotificationItem,
  Order,
  OrderStatus,
  Payment,
  PaymentStatus,
  ShopSettings,
  UserProfile,
} from '../types';

interface AdminDataContextValue {
  orders: Order[];
  menuItems: MenuItem[];
  categories: Category[];
  users: UserProfile[];
  payments: Payment[];
  coupons: Coupon[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  settings: ShopSettings;
  loading: boolean;
  createOrder: (input: CreateOrderInput, actorName: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, actorName: string) => Promise<void>;
  deleteOrder: (orderId: string, actorName: string) => Promise<void>;
  saveMenuItem: (item: MenuItem, actorName: string, imageFile?: File) => Promise<void>;
  deleteMenuItem: (itemId: string, actorName: string) => Promise<void>;
  saveCategory: (category: Category, actorName: string, imageFile?: File) => Promise<void>;
  deleteCategory: (categoryId: string, actorName: string) => Promise<void>;
  toggleUserBlocked: (userId: string, blocked: boolean, actorName: string) => Promise<void>;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus, actorName: string) => Promise<void>;
  saveCoupon: (coupon: Coupon, actorName: string) => Promise<void>;
  deleteCoupon: (couponId: string, actorName: string) => Promise<void>;
  updateSettings: (settings: ShopSettings, actorName: string) => Promise<void>;
  markNotificationRead: (notificationId: string, read: boolean) => Promise<void>;
  deleteNotification: (notificationId: string, actorName: string) => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextValue | undefined>(undefined);

function makeAuditLog(
  actorName: string,
  action: AuditAction,
  entityType: string,
  entityId: string,
  summary: string,
): AuditLog {
  return {
    id: crypto.randomUUID(),
    actorName,
    actorRole: actorName.toLowerCase().includes('staff') ? 'staff' : 'admin',
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  };
}

function makeNotification(title: string, message: string, type: NotificationItem['type']) {
  return {
    id: crypto.randomUUID(),
    title,
    message,
    type,
    createdAt: new Date().toISOString(),
    read: false,
  };
}

function nextOrderNumber(orders: Order[]) {
  const highest = orders.reduce((max, order) => {
    const number = Number(order.orderNumber.replace(/\D/g, ''));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 1000);
  return `CS-${highest + 1}`;
}

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(mockMenuItems);
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [users, setUsers] = useState<UserProfile[]>(mockUsers);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [coupons, setCoupons] = useState<Coupon[]>(mockCoupons);
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [settings, setSettings] = useState<ShopSettings>(mockSettings);
  const [loading] = useState(false);

  useEffect(() => {
    const unsubscribers = [
      subscribeToCollection<Order>('orders', setOrders, mockOrders),
      subscribeToCollection<MenuItem>('menu_items', setMenuItems, mockMenuItems, {
        fallbackOnEmpty: true,
        seedFallbackRows: true,
      }),
      subscribeToCollection<Category>('categories', setCategories, mockCategories, {
        fallbackOnEmpty: true,
        seedFallbackRows: true,
      }),
      subscribeToCollection<UserProfile>('users', setUsers, mockUsers),
      subscribeToCollection<Payment>('payments', setPayments, mockPayments),
      subscribeToCollection<Coupon>('coupons', setCoupons, mockCoupons),
      subscribeToCollection<NotificationItem>('notifications', setNotifications, mockNotifications),
      subscribeToCollection<AuditLog>('audit_logs', setAuditLogs, mockAuditLogs),
      subscribeToCollection<ShopSettings>(
        'settings',
        (rows) => setSettings(rows.find((row) => row.id === 'global') ?? rows[0] ?? mockSettings),
        [mockSettings],
      ),
    ];

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  const recordAudit = useCallback(async (entry: AuditLog) => {
    setAuditLogs((current) => [entry, ...current]);
    await upsertRecord('audit_logs', entry);
  }, []);

  const createOrder = useCallback(
    async (input: CreateOrderInput, actorName: string) => {
      const item = menuItems.find((menuItem) => menuItem.id === input.itemId);
      if (!item) {
        throw new Error('Select a valid menu item.');
      }

      const subtotal = item.price * input.quantity;
      const tax = subtotal * (settings.taxPercentage / 100);
      const total = subtotal + tax;
      const orderNumber = nextOrderNumber(orders);
      const id = `order-${orderNumber.toLowerCase()}`;
      const createdAt = new Date().toISOString();
      const order: Order = {
        id,
        orderId: id,
        orderNumber,
        userId: 'walk-in',
        customerName: input.customerName,
        items: [
          {
            itemId: item.id,
            name: item.name,
            size: item.sizes[0]?.name ?? 'Regular',
            quantity: input.quantity,
            unitPrice: item.price,
          },
        ],
        subtotal,
        tax,
        discount: 0,
        total,
        status: 'Pending',
        paymentStatus: input.paymentStatus,
        createdAt,
        updatedAt: createdAt,
        paymentMethod: input.paymentMethod,
        notes: input.notes,
        isUrgent: true,
      };
      const payment: Payment = {
        id: `pay-${orderNumber.toLowerCase()}`,
        orderId: order.id,
        orderNumber,
        customerName: order.customerName,
        reference: `TXN-COUNTER-${Date.now()}`,
        method: input.paymentMethod,
        status: input.paymentStatus,
        amount: total,
        paidAt: createdAt,
      };
      const note = makeNotification('Counter order placed', `${orderNumber} is ready for acceptance.`, 'order');

      setOrders((current) => [order, ...current]);
      setPayments((current) => [payment, ...current]);
      setNotifications((current) => [note, ...current]);
      await upsertRecord('orders', order);
      await upsertRecord('payments', payment);
      await upsertRecord('notifications', note);
      await recordAudit(makeAuditLog(actorName, 'order_created', 'orders', order.id, `Created ${orderNumber}.`));
    },
    [menuItems, orders, recordAudit, settings.taxPercentage],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, actorName: string) => {
      const timestamp = new Date().toISOString();
      const order = orders.find((entry) => entry.id === orderId);
      const completedPaymentStatus: PaymentStatus | undefined =
        status === 'Completed' ? 'Completed' : undefined;
      const linkedPayments = payments.filter((entry) => entry.orderId === orderId);
      setOrders((current) =>
        current.map((entry) =>
          entry.id === orderId
            ? {
                ...entry,
                status,
                paymentStatus: completedPaymentStatus ?? entry.paymentStatus,
                updatedAt: timestamp,
                isUrgent: false,
              }
            : entry,
        ),
      );
      if (completedPaymentStatus) {
        setPayments((current) =>
          current.map((entry) =>
            entry.orderId === orderId ? { ...entry, status: completedPaymentStatus } : entry,
          ),
        );
      }
      await updateRecord('orders', orderId, {
        status,
        ...(completedPaymentStatus ? { paymentStatus: completedPaymentStatus } : {}),
        updatedAt: timestamp,
        isUrgent: false,
      });
      if (completedPaymentStatus) {
        await Promise.all(
          linkedPayments.map((payment) =>
            updateRecord('payments', payment.id, {
              status: completedPaymentStatus,
              paidAt: timestamp,
            }),
          ),
        );
      }
      await recordAudit(
        makeAuditLog(
          actorName,
          'order_status_changed',
          'orders',
          orderId,
          `Moved ${order?.orderNumber ?? orderId} to ${status}${
            completedPaymentStatus ? ' and completed payment.' : '.'
          }`,
        ),
      );
    },
    [orders, payments, recordAudit],
  );

  const deleteOrder = useCallback(
    async (orderId: string, actorName: string) => {
      const order = orders.find((entry) => entry.id === orderId);
      setOrders((current) => current.filter((entry) => entry.id !== orderId));
      await deleteRecord('orders', orderId);
      await recordAudit(
        makeAuditLog(actorName, 'order_deleted', 'orders', orderId, `Deleted ${order?.orderNumber ?? orderId}.`),
      );
    },
    [orders, recordAudit],
  );

  const saveMenuItem = useCallback(
    async (item: MenuItem, actorName: string, imageFile?: File) => {
      const imageUrl = imageFile
        ? await uploadAsset(`menu_items/${item.id || crypto.randomUUID()}-${imageFile.name}`, imageFile)
        : item.imageUrl;
      const savedItem = { ...item, imageUrl, id: item.id || crypto.randomUUID() };
      setMenuItems((current) => {
        const exists = current.some((entry) => entry.id === savedItem.id);
        return exists
          ? current.map((entry) => (entry.id === savedItem.id ? savedItem : entry))
          : [savedItem, ...current];
      });
      await upsertRecord('menu_items', savedItem);
      await recordAudit(
        makeAuditLog(actorName, 'menu_item_saved', 'menu_items', savedItem.id, `Saved ${savedItem.name}.`),
      );
    },
    [recordAudit],
  );

  const deleteMenuItem = useCallback(
    async (itemId: string, actorName: string) => {
      const item = menuItems.find((entry) => entry.id === itemId);
      setMenuItems((current) => current.filter((entry) => entry.id !== itemId));
      await deleteRecord('menu_items', itemId);
      await recordAudit(
        makeAuditLog(actorName, 'menu_item_deleted', 'menu_items', itemId, `Deleted ${item?.name ?? itemId}.`),
      );
    },
    [menuItems, recordAudit],
  );

  const saveCategory = useCallback(
    async (category: Category, actorName: string, imageFile?: File) => {
      const imageUrl = imageFile
        ? await uploadAsset(`categories/${category.id || crypto.randomUUID()}-${imageFile.name}`, imageFile)
        : category.imageUrl;
      const savedCategory = { ...category, imageUrl, id: category.id || crypto.randomUUID() };
      setCategories((current) => {
        const exists = current.some((entry) => entry.id === savedCategory.id);
        return exists
          ? current.map((entry) => (entry.id === savedCategory.id ? savedCategory : entry))
          : [savedCategory, ...current];
      });
      await upsertRecord('categories', savedCategory);
      await recordAudit(
        makeAuditLog(actorName, 'category_saved', 'categories', savedCategory.id, `Saved ${savedCategory.name}.`),
      );
    },
    [recordAudit],
  );

  const deleteCategory = useCallback(
    async (categoryId: string, actorName: string) => {
      const category = categories.find((entry) => entry.id === categoryId);
      setCategories((current) => current.filter((entry) => entry.id !== categoryId));
      await deleteRecord('categories', categoryId);
      await recordAudit(
        makeAuditLog(actorName, 'category_deleted', 'categories', categoryId, `Deleted ${category?.name ?? categoryId}.`),
      );
    },
    [categories, recordAudit],
  );

  const toggleUserBlocked = useCallback(
    async (userId: string, blocked: boolean, actorName: string) => {
      const status = blocked ? 'blocked' : 'active';
      const user = users.find((entry) => entry.id === userId);
      setUsers((current) => current.map((entry) => (entry.id === userId ? { ...entry, status } : entry)));
      await updateRecord('users', userId, { status });
      await recordAudit(
        makeAuditLog(
          actorName,
          'user_status_changed',
          'users',
          userId,
          `${blocked ? 'Blocked' : 'Unblocked'} ${user?.displayName ?? userId}.`,
        ),
      );
    },
    [recordAudit, users],
  );

  const updatePaymentStatus = useCallback(
    async (paymentId: string, status: PaymentStatus, actorName: string) => {
      const payment = payments.find((entry) => entry.id === paymentId);
      setPayments((current) => current.map((entry) => (entry.id === paymentId ? { ...entry, status } : entry)));
      if (payment) {
        setOrders((current) =>
          current.map((entry) => (entry.id === payment.orderId ? { ...entry, paymentStatus: status } : entry)),
        );
        await updateRecord('orders', payment.orderId, { paymentStatus: status });
      }
      await updateRecord('payments', paymentId, { status });
      await recordAudit(
        makeAuditLog(
          actorName,
          'payment_verified',
          'payments',
          paymentId,
          `Marked ${payment?.orderNumber ?? paymentId} payment as ${status}.`,
        ),
      );
    },
    [payments, recordAudit],
  );

  const saveCoupon = useCallback(
    async (coupon: Coupon, actorName: string) => {
      const savedCoupon = { ...coupon, id: coupon.id || crypto.randomUUID() };
      setCoupons((current) => {
        const exists = current.some((entry) => entry.id === savedCoupon.id);
        return exists
          ? current.map((entry) => (entry.id === savedCoupon.id ? savedCoupon : entry))
          : [savedCoupon, ...current];
      });
      await upsertRecord('coupons', savedCoupon);
      await recordAudit(makeAuditLog(actorName, 'coupon_saved', 'coupons', savedCoupon.id, `Saved ${savedCoupon.code}.`));
    },
    [recordAudit],
  );

  const deleteCoupon = useCallback(
    async (couponId: string, actorName: string) => {
      const coupon = coupons.find((entry) => entry.id === couponId);
      setCoupons((current) => current.filter((entry) => entry.id !== couponId));
      await deleteRecord('coupons', couponId);
      await recordAudit(
        makeAuditLog(actorName, 'coupon_deleted', 'coupons', couponId, `Deleted ${coupon?.code ?? couponId}.`),
      );
    },
    [coupons, recordAudit],
  );

  const updateSettings = useCallback(
    async (nextSettings: ShopSettings, actorName: string) => {
      setSettings(nextSettings);
      await upsertRecord('settings', nextSettings);
      await recordAudit(makeAuditLog(actorName, 'settings_changed', 'settings', nextSettings.id, 'Updated shop settings.'));
    },
    [recordAudit],
  );

  const markNotificationRead = useCallback(async (notificationId: string, read: boolean) => {
    setNotifications((current) => current.map((entry) => (entry.id === notificationId ? { ...entry, read } : entry)));
    await updateRecord('notifications', notificationId, { read });
  }, []);

  const deleteNotification = useCallback(
    async (notificationId: string, actorName: string) => {
      setNotifications((current) => current.filter((entry) => entry.id !== notificationId));
      await deleteRecord('notifications', notificationId);
      await recordAudit(
        makeAuditLog(actorName, 'notification_deleted', 'notifications', notificationId, 'Deleted a notification.'),
      );
    },
    [recordAudit],
  );

  const value = useMemo(
    () => ({
      orders,
      menuItems,
      categories,
      users,
      payments,
      coupons,
      notifications,
      auditLogs,
      settings,
      loading,
      createOrder,
      updateOrderStatus,
      deleteOrder,
      saveMenuItem,
      deleteMenuItem,
      saveCategory,
      deleteCategory,
      toggleUserBlocked,
      updatePaymentStatus,
      saveCoupon,
      deleteCoupon,
      updateSettings,
      markNotificationRead,
      deleteNotification,
    }),
    [
      auditLogs,
      categories,
      coupons,
      createOrder,
      deleteCategory,
      deleteCoupon,
      deleteMenuItem,
      deleteNotification,
      deleteOrder,
      loading,
      markNotificationRead,
      menuItems,
      notifications,
      orders,
      payments,
      saveCategory,
      saveCoupon,
      saveMenuItem,
      settings,
      toggleUserBlocked,
      updateOrderStatus,
      updatePaymentStatus,
      updateSettings,
      users,
    ],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used inside AdminDataProvider');
  }

  return context;
}
