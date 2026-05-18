import { getToken, onMessage } from 'firebase/messaging';
import type { MessagePayload, Unsubscribe } from 'firebase/messaging';
import { getFirebaseMessaging } from '../config/firebase';

export async function requestAdminNotifications() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return undefined;
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return undefined;
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  return getToken(messaging, vapidKey ? { vapidKey } : undefined);
}

export async function listenForForegroundMessages(
  handler: (payload: MessagePayload) => void,
): Promise<Unsubscribe> {
  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return () => undefined;
  }

  return onMessage(messaging, handler);
}
