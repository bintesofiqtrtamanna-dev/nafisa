import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

// Authorized sole administrator Gmail (must match firestore.rules)
export const ADMIN_EMAIL = 'bintesofiqtrtamanna@gmail.com';

// Firebase configuration supplied for project nafisa-fe3d1
export const firebaseConfig = {
  apiKey: 'AIzaSyAEKKz1Nomkcs4EGjfc0stzR53Nz4HbyR8',
  authDomain: 'nafisa-fe3d1.firebaseapp.com',
  projectId: 'nafisa-fe3d1',
  storageBucket: 'nafisa-fe3d1.firebasestorage.app',
  messagingSenderId: '88229486490',
  appId: '1:88229486490:web:9c9fb9d236074c900d2423',
  measurementId: 'G-SP496FBGKZ',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Analytics only when supported by the browser environment
if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics failures in restricted browsers or sandboxes
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isPermissionDeniedError(error: unknown): boolean {
  if (!error) return false;
  const message =
    typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : error instanceof Error
        ? error.message
        : String(error);
  return (
    message.includes('permission-denied') ||
    message.includes('Missing or insufficient permissions')
  );
}

export function isVerifiedAdminEmail(
  user: { email?: string | null; emailVerified?: boolean } | null
): boolean {
  if (!user || !user.email) return false;
  return (
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    user.emailVerified === true
  );
}

export async function testConnection(): Promise<'connected' | 'offline' | 'restricted'> {
  try {
    await getDocFromServer(doc(db, 'siteSettings', 'config'));
    return 'connected';
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return 'offline';
    }
    return 'restricted';
  }
}
