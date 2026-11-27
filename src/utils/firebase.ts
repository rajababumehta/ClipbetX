import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  Auth,
} from 'firebase/auth';
import {
  initializeFirestore,
  doc,
  getDoc,
  getDocs,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  onSnapshot,
  runTransaction,
  Firestore,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfigRaw from '../../firebase-applet-config.json';

export const SUPER_ADMIN_EMAIL = 'rajababum426@gmail.com';
export const DEFAULT_TRC20_VAULT = 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H';

export function isSuperAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL;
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

export interface FirebaseUserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  usdtBalance: number;
  vipLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  vipProgress: number;
  trc20Address: string;
  bonusClaimed: boolean;
  role: 'user' | 'admin';
  createdAt: string;
  lastLoginAt: string;
}

export interface FirestoreTransferRecord {
  id: string;
  toUid: string;
  toEmail: string;
  toName: string;
  amount: number;
  note: string;
  sentByEmail: string;
  sentByUid: string;
  status: 'pending' | 'completed';
  createdAt: string;
  claimedAt?: string;
}

export interface AdminSendUsdtResult {
  success: boolean;
  status: 'completed' | 'pending';
  targetEmail: string;
  targetName: string;
  amount: number;
  newBalance?: number;
  transferId: string;
  message: string;
}

// Ensure Firebase is initialized once
const firebaseConfig = {
  projectId: firebaseConfigRaw.projectId || 'gen-lang-client-0360487518',
  appId: firebaseConfigRaw.appId || '1:822954278678:web:b3d9ef02cafaae3dedda37',
  apiKey: firebaseConfigRaw.apiKey || 'AIzaSyC4G4zxJlahwFZgds5T_7JTgWNhwbmyDEI',
  authDomain: firebaseConfigRaw.authDomain || 'gen-lang-client-0360487518.firebaseapp.com',
  firestoreDatabaseId:
    firebaseConfigRaw.firestoreDatabaseId || 'ai-studio-clipbetx-2b96d1e0-ba0a-4ca7-8a2e-93d80801baa1',
  storageBucket: firebaseConfigRaw.storageBucket || 'gen-lang-client-0360487518.firebasestorage.app',
  messagingSenderId: firebaseConfigRaw.messagingSenderId || '822954278678',
};

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(app);

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_OAUTH_CLIENT_ID = firebaseConfigRaw.oAuthClientId || '';

// Initialize Firestore with auto-detect long polling and explicit databaseId
const targetDatabaseId =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined;

export const db: Firestore = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
  },
  targetDatabaseId
);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

/**
 * Structured Firestore error logger & thrower (per Firebase Integration guidelines)
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

/**
 * Validate Firestore server connectivity on app boot
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

/**
 * Maps technical Firebase errors to friendly user-facing messages
 */
export function getFriendlyAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/popup-closed-by-user':
      return 'The sign-in popup was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'The sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/cancelled-popup-request':
      return 'Another authentication window was opened. Please complete or retry.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Console. Add this domain to Authorized Domains in Firebase Authentication Settings.';
    case 'auth/network-request-failed':
      return 'Network connection failed. Please check your internet connection.';
    case 'auth/user-disabled':
      return 'This user account has been disabled. Please contact support.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled yet in Firebase Console. Please enable Google provider under Authentication -> Sign-in method.';
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
      return 'Firebase project configuration error. Please verify project API keys and settings.';
    default:
      return 'Failed to sign in with Google. Please try again.';
  }
}

const USER_CANCELLED_POPUP_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
]);

/**
 * Perform Google Sign-In via Firebase Popup
 */
export async function signInWithGoogle(): Promise<{
  user: FirebaseUser | null;
  isNewUser: boolean;
  cancelled?: boolean;
}> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const isNewUser = (result as any)?._tokenResponse?.isNewUser ?? false;
    return { user, isNewUser, cancelled: false };
  } catch (error: any) {
    const code = error?.code || '';
    if (USER_CANCELLED_POPUP_CODES.has(code)) {
      return { user: null, isNewUser: false, cancelled: true };
    }
    console.warn('[Firebase Auth] Sign-in notice:', code || error?.message);
    const friendlyMsg = getFriendlyAuthErrorMessage(code);
    const enhancedError = new Error(friendlyMsg);
    (enhancedError as any).code = code;
    throw enhancedError;
  }
}

/**
 * Sign in using Google ID Token credential
 */
export async function signInWithGoogleCredential(idToken: string): Promise<{ user: FirebaseUser }> {
  try {
    const credential = GoogleAuthProvider.credential(idToken);
    const result = await signInWithCredential(auth, credential);
    return { user: result.user };
  } catch (error: any) {
    console.error('[Firebase Auth] Credential sign-in error:', error);
    const friendlyMsg = getFriendlyAuthErrorMessage(error?.code || '');
    const enhancedError = new Error(friendlyMsg);
    (enhancedError as any).code = error?.code;
    throw enhancedError;
  }
}

const VALID_VIP_LEVELS = new Set(['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond']);

function sanitizeUserDocForWrite(data: FirebaseUserProfile): FirebaseUserProfile {
  return {
    uid: data.uid.slice(0, 128),
    name: (data.name || 'ClipBetX Pilot').slice(0, 120),
    email: (data.email || '').trim().toLowerCase().slice(0, 254),
    photoURL: (data.photoURL || '').slice(0, 1024),
    usdtBalance: Math.max(0, Math.min(100000000, +(Number(data.usdtBalance) || 0).toFixed(2))),
    vipLevel: VALID_VIP_LEVELS.has(data.vipLevel) ? data.vipLevel : 'Bronze',
    vipProgress: Math.max(0, Math.min(100, Number(data.vipProgress) || 0)),
    trc20Address: (data.trc20Address || DEFAULT_TRC20_VAULT).slice(0, 128),
    bonusClaimed: Boolean(data.bonusClaimed),
    role: data.role === 'admin' && isSuperAdminEmail(data.email) ? 'admin' : 'user',
    createdAt: data.createdAt.slice(0, 64),
    lastLoginAt: data.lastLoginAt.slice(0, 64),
  };
}

/**
 * Claim any pending admin-to-user transfers waiting for this user's email
 */
export async function claimPendingTransfersForUser(
  uid: string,
  email: string
): Promise<{ claimedCount: number; claimedAmount: number }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return { claimedCount: 0, claimedAmount: 0 };

  try {
    const q = query(
      collection(db, 'transfers'),
      where('toEmail', '==', cleanEmail),
      where('status', '==', 'pending')
    );
    const snap = await getDocs(q);
    if (snap.empty) return { claimedCount: 0, claimedAmount: 0 };

    let totalClaimed = 0;
    let claimedCount = 0;
    const now = new Date().toISOString().slice(0, 64);

    for (const transferSnap of snap.docs) {
      const transferData = transferSnap.data() as FirestoreTransferRecord;
      const amountToAdd = +(Number(transferData.amount) || 0).toFixed(2);
      if (amountToAdd <= 0) continue;

      const userRef = doc(db, 'users', uid);
      const transferRef = doc(db, 'transfers', transferSnap.id);

      await runTransaction(db, async (tx) => {
        const freshTransfer = await tx.get(transferRef);
        const freshUser = await tx.get(userRef);
        if (!freshTransfer.exists() || !freshUser.exists()) return;

        const tData = freshTransfer.data() as FirestoreTransferRecord;
        if (tData.status !== 'pending') return;

        const uData = freshUser.data() as Partial<FirebaseUserProfile>;
        const currentBal = typeof uData.usdtBalance === 'number' ? uData.usdtBalance : 0;
        const nextBal = Math.min(100000000, +(currentBal + amountToAdd).toFixed(2));

        tx.update(userRef, {
          usdtBalance: nextBal,
          lastLoginAt: now,
        });

        tx.update(transferRef, {
          status: 'completed',
          toUid: uid,
          claimedAt: now,
        });
      });

      totalClaimed = +(totalClaimed + amountToAdd).toFixed(2);
      claimedCount += 1;
    }

    return { claimedCount, claimedAmount: totalClaimed };
  } catch (err) {
    console.warn('[Firestore] Could not claim pending transfers:', err);
    return { claimedCount: 0, claimedAmount: 0 };
  }
}

/**
 * Sync user profile to Firestore `users/{uid}`
 * Creates document if non-existent, updates/migrates if existing, and claims any pending admin transfers.
 */
export async function syncUserProfileWithFirestore(
  firebaseUser: FirebaseUser
): Promise<{ profile: FirebaseUserProfile; claimedAmount: number }> {
  const userPath = `users/${firebaseUser.uid}`;
  const userDocRef = doc(db, 'users', firebaseUser.uid);
  const now = new Date().toISOString().slice(0, 64);
  const cleanEmail = (firebaseUser.email || '').trim().toLowerCase().slice(0, 254);
  const role: 'admin' | 'user' =
    isSuperAdminEmail(cleanEmail) && firebaseUser.emailVerified ? 'admin' : 'user';

  try {
    const snap = await getDoc(userDocRef);

    if (!snap.exists()) {
      const newProfile = sanitizeUserDocForWrite({
        uid: firebaseUser.uid,
        name: (firebaseUser.displayName || cleanEmail.split('@')[0] || 'ClipBetX Pilot').slice(0, 120),
        email: cleanEmail,
        photoURL: (firebaseUser.photoURL || '').slice(0, 1024),
        usdtBalance: 0,
        vipLevel: 'Bronze',
        vipProgress: 0,
        trc20Address: DEFAULT_TRC20_VAULT,
        bonusClaimed: false,
        role,
        createdAt: now,
        lastLoginAt: now,
      });

      await setDoc(userDocRef, newProfile);
      const claimRes = await claimPendingTransfersForUser(firebaseUser.uid, cleanEmail);
      if (claimRes.claimedAmount > 0) {
        newProfile.usdtBalance = +(newProfile.usdtBalance + claimRes.claimedAmount).toFixed(2);
      }
      return { profile: newProfile, claimedAmount: claimRes.claimedAmount };
    } else {
      const existingData = snap.data() as Partial<FirebaseUserProfile>;
      const isLegacyDoc = !('role' in existingData) || typeof existingData.usdtBalance !== 'number';

      const mergedProfile: FirebaseUserProfile = {
        uid: firebaseUser.uid,
        name: (firebaseUser.displayName || existingData.name || cleanEmail.split('@')[0] || 'ClipBetX Pilot').slice(0, 120),
        email: existingData.email || cleanEmail,
        photoURL: (firebaseUser.photoURL || existingData.photoURL || '').slice(0, 1024),
        usdtBalance: typeof existingData.usdtBalance === 'number' ? +(existingData.usdtBalance).toFixed(2) : 0,
        vipLevel: existingData.vipLevel && VALID_VIP_LEVELS.has(existingData.vipLevel) ? existingData.vipLevel : 'Bronze',
        vipProgress: typeof existingData.vipProgress === 'number' ? existingData.vipProgress : 0,
        trc20Address: (existingData.trc20Address || DEFAULT_TRC20_VAULT).slice(0, 128),
        bonusClaimed: Boolean(existingData.bonusClaimed),
        role: existingData.role || role,
        createdAt: existingData.createdAt || now,
        lastLoginAt: now,
      };

      if (isLegacyDoc) {
        await updateDoc(userDocRef, {
          name: mergedProfile.name,
          photoURL: mergedProfile.photoURL,
          usdtBalance: mergedProfile.usdtBalance,
          vipLevel: mergedProfile.vipLevel,
          vipProgress: mergedProfile.vipProgress,
          trc20Address: mergedProfile.trc20Address,
          bonusClaimed: mergedProfile.bonusClaimed,
          role: mergedProfile.role,
          lastLoginAt: now,
        });
      } else {
        await updateDoc(userDocRef, {
          lastLoginAt: now,
          name: mergedProfile.name,
          photoURL: mergedProfile.photoURL,
        });
      }

      const claimRes = await claimPendingTransfersForUser(firebaseUser.uid, cleanEmail);
      if (claimRes.claimedAmount > 0) {
        mergedProfile.usdtBalance = +(mergedProfile.usdtBalance + claimRes.claimedAmount).toFixed(2);
      }

      return { profile: mergedProfile, claimedAmount: claimRes.claimedAmount };
    }
  } catch (err) {
    console.warn(`[Firestore] Error syncing user profile at ${userPath}:`, err);
    return {
      profile: {
        uid: firebaseUser.uid,
        name: (firebaseUser.displayName || cleanEmail.split('@')[0] || 'ClipBetX Pilot').slice(0, 120),
        email: cleanEmail,
        photoURL: (firebaseUser.photoURL || '').slice(0, 1024),
        usdtBalance: 0,
        vipLevel: 'Bronze',
        vipProgress: 0,
        trc20Address: DEFAULT_TRC20_VAULT,
        bonusClaimed: false,
        role,
        createdAt: now,
        lastLoginAt: now,
      },
      claimedAmount: 0,
    };
  }
}

/**
 * Real-time listener for user's own Firestore profile & balance
 */
export function subscribeToUserProfile(
  uid: string,
  onProfileUpdate: (profile: FirebaseUserProfile) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => {
      if (snapshot.exists()) {
        onProfileUpdate(snapshot.data() as FirebaseUserProfile);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

/**
 * Real-time listener for incoming transfers to a user's email
 */
export function subscribeToIncomingTransfers(
  uid: string,
  email: string,
  onNewCompletedTransfer: (transfer: FirestoreTransferRecord) => void
): Unsubscribe {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return () => {};

  const path = 'transfers';
  const q = query(collection(db, 'transfers'), where('toEmail', '==', cleanEmail));

  let initialLoad = true;
  const seenIds = new Set<string>();

  return onSnapshot(
    q,
    async (snapshot) => {
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as FirestoreTransferRecord;
        if (data.status === 'pending') {
          await claimPendingTransfersForUser(uid, cleanEmail);
        }
        if (initialLoad) {
          seenIds.add(docSnap.id);
        } else if (!seenIds.has(docSnap.id) && data.status === 'completed') {
          seenIds.add(docSnap.id);
          onNewCompletedTransfer(data);
        }
      }
      initialLoad = false;
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

/**
 * Atomically update user balance delta (+win/deposit, -loss/withdraw) in Firestore
 */
export async function updateUserBalanceInFirestore(
  uid: string,
  deltaAmount: number,
  extraFields?: Partial<Pick<FirebaseUserProfile, 'vipLevel' | 'vipProgress' | 'bonusClaimed'>>
): Promise<number | null> {
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const nextBalance = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) return null;

      const data = snap.data() as Partial<FirebaseUserProfile>;
      const currentBal = typeof data.usdtBalance === 'number' ? data.usdtBalance : 0;
      const updatedBal = Math.max(0, Math.min(100000000, +(currentBal + deltaAmount).toFixed(2)));

      tx.update(userRef, {
        usdtBalance: updatedBal,
        lastLoginAt: new Date().toISOString().slice(0, 64),
        ...(extraFields || {}),
      });

      return updatedBal;
    });
    return nextBalance;
  } catch (error) {
    console.warn(`[Firestore] Balance update error at ${path}:`, error);
    return null;
  }
}

/**
 * Admin: Fetch all registered users from Firestore
 */
export async function fetchAllUsersFromFirestore(): Promise<FirebaseUserProfile[]> {
  if (!auth.currentUser || !isSuperAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized: Only rajababum426@gmail.com can access user records.');
  }

  const path = 'users';
  try {
    const snap = await getDocs(collection(db, 'users'));
    const list: FirebaseUserProfile[] = snap.docs.map((d) => {
      const data = d.data() as Partial<FirebaseUserProfile>;
      return {
        uid: data.uid || d.id,
        name: data.name || 'ClipBetX User',
        email: data.email || '',
        photoURL: data.photoURL || '',
        usdtBalance: typeof data.usdtBalance === 'number' ? data.usdtBalance : 0,
        vipLevel: data.vipLevel || 'Bronze',
        vipProgress: typeof data.vipProgress === 'number' ? data.vipProgress : 0,
        trc20Address: data.trc20Address || DEFAULT_TRC20_VAULT,
        bonusClaimed: Boolean(data.bonusClaimed),
        role: data.role || 'user',
        createdAt: data.createdAt || '',
        lastLoginAt: data.lastLoginAt || '',
      };
    });

    return list.sort((a, b) => (b.lastLoginAt || '').localeCompare(a.lastLoginAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Admin: Fetch all admin-to-user transfer records from Firestore
 */
export async function fetchAllTransfersFromFirestore(): Promise<FirestoreTransferRecord[]> {
  if (!auth.currentUser || !isSuperAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized: Only rajababum426@gmail.com can access transfer logs.');
  }

  const path = 'transfers';
  try {
    const snap = await getDocs(collection(db, 'transfers'));
    const list: FirestoreTransferRecord[] = snap.docs.map((d) => d.data() as FirestoreTransferRecord);
    return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Admin: Send USDT directly to any user by their email address.
 * Credits immediately if the user is registered, or queues as pending to auto-credit on first Google login.
 */
export async function adminSendUsdtToUserByEmail(params: {
  targetEmail: string;
  amount: number;
  note?: string;
}): Promise<AdminSendUsdtResult> {
  const adminUser = auth.currentUser;
  if (!adminUser || !isSuperAdminEmail(adminUser.email) || !adminUser.emailVerified) {
    throw new Error('Access denied: Only rajababum426@gmail.com can send balance to users.');
  }

  const cleanEmail = params.targetEmail.trim().toLowerCase().slice(0, 254);
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid user email address.');
  }

  const cleanAmount = +(Number(params.amount) || 0).toFixed(2);
  if (isNaN(cleanAmount) || cleanAmount <= 0 || cleanAmount > 10000000) {
    throw new Error('Please enter a valid USDT amount greater than 0.');
  }

  const cleanNote = (params.note || 'Direct Transfer by Super Admin').trim().slice(0, 300);
  const now = new Date().toISOString().slice(0, 64);
  const transferId = `txf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // 1. Find target user in Firestore `users` collection (try indexed lowercase query first, then case-insensitive fallback)
  let targetDocId: string | null = null;
  let targetUserData: Partial<FirebaseUserProfile> | null = null;

  try {
    const q = query(collection(db, 'users'), where('email', '==', cleanEmail));
    const qSnap = await getDocs(q);
    if (!qSnap.empty) {
      targetDocId = qSnap.docs[0].id;
      targetUserData = qSnap.docs[0].data() as Partial<FirebaseUserProfile>;
    } else {
      // Fallback scan for any legacy mixed-case email records
      const allUsersSnap = await getDocs(collection(db, 'users'));
      const matched = allUsersSnap.docs.find(
        (d) => ((d.data().email as string) || '').trim().toLowerCase() === cleanEmail
      );
      if (matched) {
        targetDocId = matched.id;
        targetUserData = matched.data() as Partial<FirebaseUserProfile>;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const transferRef = doc(db, 'transfers', transferId);
  const adminEmailLower = (adminUser.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 254);

  if (targetDocId && targetUserData) {
    const userRef = doc(db, 'users', targetDocId);
    const targetName = (targetUserData.name || cleanEmail.split('@')[0] || 'User').slice(0, 120);

    try {
      const updatedBalance = await runTransaction(db, async (tx) => {
        const freshUserSnap = await tx.get(userRef);
        if (!freshUserSnap.exists()) {
          throw new Error('Target user document no longer exists.');
        }

        const freshData = freshUserSnap.data() as Partial<FirebaseUserProfile>;
        const currentBal = typeof freshData.usdtBalance === 'number' ? freshData.usdtBalance : 0;
        const newBal = Math.min(100000000, +(currentBal + cleanAmount).toFixed(2));
        const isLegacyDoc = !('role' in freshData);

        if (isLegacyDoc) {
          tx.update(userRef, {
            usdtBalance: newBal,
            vipLevel: freshData.vipLevel && VALID_VIP_LEVELS.has(freshData.vipLevel) ? freshData.vipLevel : 'Bronze',
            vipProgress: typeof freshData.vipProgress === 'number' ? freshData.vipProgress : 0,
            trc20Address: (freshData.trc20Address || DEFAULT_TRC20_VAULT).slice(0, 128),
            bonusClaimed: Boolean(freshData.bonusClaimed),
            role: isSuperAdminEmail(freshData.email) ? 'admin' : 'user',
            lastLoginAt: now,
          });
        } else {
          tx.update(userRef, {
            usdtBalance: newBal,
            lastLoginAt: now,
          });
        }

        const transferRecord: FirestoreTransferRecord = {
          id: transferId,
          toUid: targetDocId!,
          toEmail: cleanEmail,
          toName: targetName,
          amount: cleanAmount,
          note: cleanNote,
          sentByEmail: adminEmailLower,
          sentByUid: adminUser.uid,
          status: 'completed',
          createdAt: now,
          claimedAt: now,
        };

        tx.set(transferRef, transferRecord);
        return newBal;
      });

      return {
        success: true,
        status: 'completed',
        targetEmail: cleanEmail,
        targetName,
        amount: cleanAmount,
        newBalance: updatedBalance,
        transferId,
        message: `Sent $${cleanAmount.toFixed(2)} USDT directly to ${cleanEmail}. New balance: $${updatedBalance.toFixed(2)} USDT.`,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${targetDocId}`);
    }
  } else {
    // User has not signed up on ClipBetX yet -> create pending transfer that auto-credits when they sign in with Google
    const targetName = cleanEmail.split('@')[0].slice(0, 120);
    const pendingTransfer: FirestoreTransferRecord = {
      id: transferId,
      toUid: '',
      toEmail: cleanEmail,
      toName: targetName,
      amount: cleanAmount,
      note: cleanNote,
      sentByEmail: adminEmailLower,
      sentByUid: adminUser.uid,
      status: 'pending',
      createdAt: now,
    };

    try {
      await setDoc(transferRef, pendingTransfer);
      return {
        success: true,
        status: 'pending',
        targetEmail: cleanEmail,
        targetName,
        amount: cleanAmount,
        transferId,
        message: `$${cleanAmount.toFixed(2)} USDT queued for ${cleanEmail}. It will be credited automatically as soon as they sign in with Google.`,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `transfers/${transferId}`);
    }
  }
}

/**
 * Sign out current user
 */
export async function logOutFromFirebase(): Promise<void> {
  await signOut(auth);
}

/**
 * Subscribe to Firebase Auth state changes
 */
export function onFirebaseAuthStateChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}
