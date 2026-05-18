import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending' | 'Completed' | 'Failed' | 'Refunded';

interface CreateOrderFromCartInput {
  cartList: any[];
  cartPrice: string | number;
  customerEmail?: string;
  paymentMethod?: string;
  paymentStatus?: PaymentStatus;
  notes?: string;
}

interface CreateOrderResult {
  id: string;
  orderNumber: string;
  total: number;
  itemCount: number;
}

export interface LiveOrder {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  items: any[];
  notes?: string;
  updatedAt?: any;
}

const TAX_RATE = 0.07;

const getServerTimestamp = () => firestore.FieldValue.serverTimestamp();

const numberFromPrice = (value: string | number | undefined) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const nameFromEmail = (email?: string | null) => {
  if (!email) {
    return 'Guest Customer';
  }

  return email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const buildOrderItems = (cartList: any[]) =>
  cartList.flatMap(item =>
    item.prices.map((price: any) => ({
      itemId: item.id,
      name: item.name,
      size: price.size,
      quantity: Number(price.quantity ?? 1),
      unitPrice: numberFromPrice(price.price),
      addOns: [],
    })),
  );

export async function ensureCustomerProfile(user = auth().currentUser) {
  if (!user?.uid) {
    return;
  }

  const profileRef = firestore().collection('users').doc(user.uid);
  const profileSnapshot = await profileRef.get();
  const existingProfile = profileSnapshot.data();

  await profileRef.set(
    {
      uid: user.uid,
      displayName: user.displayName || nameFromEmail(user.email),
      email: user.email || '',
      role: existingProfile?.role || 'customer',
      registeredAt: existingProfile?.registeredAt || getServerTimestamp(),
      lastLoginAt: getServerTimestamp(),
      status: existingProfile?.status || 'active',
      totalOrders: existingProfile?.totalOrders || 0,
      totalSpent: existingProfile?.totalSpent || 0,
    },
    {merge: true},
  );
}

export async function createOrderFromCart({
  cartList,
  cartPrice,
  customerEmail,
  notes = '',
  paymentMethod = 'Cash',
  paymentStatus = 'Pending',
}: CreateOrderFromCartInput): Promise<CreateOrderResult> {
  const currentUser = auth().currentUser;
  const items = buildOrderItems(cartList);
  const subtotalFromItems = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const subtotal = subtotalFromItems || numberFromPrice(cartPrice);
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));
  const orderRef = firestore().collection('orders').doc();
  const paymentRef = firestore().collection('payments').doc();
  const notificationRef = firestore().collection('notifications').doc();
  const orderNumber = `CS-${Date.now().toString().slice(-6)}`;
  const customerName =
    currentUser?.displayName || nameFromEmail(currentUser?.email || customerEmail);
  const userId = currentUser?.uid || customerEmail || 'guest';
  const timestamp = getServerTimestamp();
  const profileRef = currentUser?.uid
    ? firestore().collection('users').doc(currentUser.uid)
    : null;
  const existingProfile = profileRef ? (await profileRef.get()).data() : undefined;

  const batch = firestore().batch();

  batch.set(orderRef, {
    orderId: orderRef.id,
    orderNumber,
    userId,
    customerName,
    items,
    subtotal,
    tax,
    discount: 0,
    total,
    status: 'Pending',
    paymentStatus,
    paymentMethod,
    notes,
    createdAt: timestamp,
    updatedAt: timestamp,
    isUrgent: true,
  });

  batch.set(paymentRef, {
    orderId: orderRef.id,
    orderNumber,
    customerName,
    reference: `APP-${orderNumber}-${Date.now().toString().slice(-4)}`,
    method: paymentMethod,
    status: paymentStatus,
    amount: total,
    paidAt: timestamp,
  });

  batch.set(notificationRef, {
    title: 'New mobile order',
    message: `${customerName} placed ${orderNumber}.`,
    type: 'order',
    createdAt: timestamp,
    read: false,
  });

  if (currentUser?.uid && profileRef) {
    batch.set(
      profileRef,
      {
        uid: currentUser.uid,
        displayName: currentUser.displayName || customerName,
        email: currentUser.email || customerEmail || '',
        role: existingProfile?.role || 'customer',
        registeredAt: existingProfile?.registeredAt || timestamp,
        lastLoginAt: timestamp,
        status: existingProfile?.status || 'active',
        totalOrders: firestore.FieldValue.increment(1),
        totalSpent: firestore.FieldValue.increment(total),
      },
      {merge: true},
    );
  }

  await batch.commit();

  return {
    id: orderRef.id,
    orderNumber,
    total,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
  };
}

export function subscribeToOrderUpdates(
  orderId: string,
  onOrder: (order: LiveOrder | null) => void,
  onError?: (error: Error) => void,
) {
  if (!orderId || orderId.startsWith('CS-')) {
    return firestore()
      .collection('orders')
      .where('orderNumber', '==', orderId)
      .limit(1)
      .onSnapshot(snapshot => {
        const doc = snapshot.docs[0];
        onOrder(doc ? ({id: doc.id, ...doc.data()} as LiveOrder) : null);
      }, onError);
  }

  return firestore()
    .collection('orders')
    .doc(orderId)
    .onSnapshot(snapshot => {
      onOrder(snapshot.exists() ? ({id: snapshot.id, ...snapshot.data()} as LiveOrder) : null);
    }, onError);
}
