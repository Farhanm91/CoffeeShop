import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { DocumentData, QuerySnapshot, Unsubscribe } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../config/firebase';

function serializeFirestoreValue(value: unknown): unknown {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const timestamp = value as { toDate: () => Date };
    return timestamp.toDate().toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeFirestoreValue(item));
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(record).map(([key, entry]) => [key, serializeFirestoreValue(entry)]),
    );
  }

  return value;
}

function snapshotToRows<T extends { id: string }>(snapshot: QuerySnapshot<DocumentData>) {
  return snapshot.docs.map((entry) => {
    const data = serializeFirestoreValue(entry.data()) as Record<string, unknown>;
    return { id: entry.id, ...data } as T;
  });
}

function withoutId<T extends { id?: string }>(record: T) {
  const payload = { ...record };
  Reflect.deleteProperty(payload, 'id');
  return payload;
}

export function subscribeToCollection<T extends { id: string }>(
  collectionName: string,
  onRows: (rows: T[]) => void,
  fallbackRows: T[],
): Unsubscribe {
  if (!db) {
    onRows(fallbackRows);
    return () => undefined;
  }

  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      onRows(snapshotToRows<T>(snapshot));
    },
    (error) => {
      console.warn(`Falling back to mock data for ${collectionName}:`, error.message);
      onRows(fallbackRows);
    },
  );
}

export async function upsertRecord<T extends { id?: string }>(
  collectionName: string,
  record: T,
) {
  if (!db) {
    return record.id ?? crypto.randomUUID();
  }

  const payload = {
    ...withoutId(record),
    updatedAt: serverTimestamp(),
  };

  if (record.id) {
    await setDoc(doc(db, collectionName, record.id), payload, { merge: true });
    return record.id;
  }

  const created = await addDoc(collection(db, collectionName), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

export async function updateRecord(
  collectionName: string,
  id: string,
  updates: Record<string, unknown>,
) {
  if (!db) {
    return;
  }

  await updateDoc(doc(db, collectionName, id), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRecord(collectionName: string, id: string) {
  if (!db) {
    return;
  }

  await deleteDoc(doc(db, collectionName, id));
}

export async function uploadAsset(path: string, file: File) {
  if (!storage) {
    return URL.createObjectURL(file);
  }

  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}
