import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import firebaseConfigRaw from '../../firebase-applet-config.json';

export interface FirebaseUserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  createdAt: string;
  lastLoginAt: string;
}

// Ensure Firebase is initialized once
const firebaseConfig = {
  projectId: firebaseConfigRaw.projectId || 'gen-lang-client-0360487518',
  appId: firebaseConfigRaw.appId || '1:822954278678:web:b3d9ef02cafaae3dedda37',
  apiKey: firebaseConfigRaw.apiKey || 'AIzaSyC4G4zxJlahwFZgds5T_7JTgWNhwbmyDEI',
  authDomain: firebaseConfigRaw.authDomain || 'gen-lang-client-0360487518.firebaseapp.com',
  firestoreDatabaseId: firebaseConfigRaw.firestoreDatabaseId || 'ai-studio-clipbetx-2b96d1e0-ba0a-4ca7-8a2e-93d80801baa1',
  storageBucket: firebaseConfigRaw.storageBucket || 'gen-lang-client-0360487518.firebasestorage.app',
  messagingSenderId: firebaseConfigRaw.messagingSenderId || '822954278678',
};

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(app);

export const db: Firestore =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

/**
 * Validate Firestore server connectivity on app boot
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error?.message && error.message.includes('the client is offline')) {
      console.warn('[Firebase] Firestore client is offline. Check internet connection or project config.');
      return false;
    }
    // Permission denied or other is normal if rules restrict access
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

/**
 * Perform Google Sign-In via Firebase Popup
 */
export async function signInWithGoogle(): Promise<{ user: FirebaseUser; isNewUser: boolean }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if new user from additionalUserInfo or by checking Firestore
    const isNewUser = (result as any)?._tokenResponse?.isNewUser ?? false;
    return { user, isNewUser };
  } catch (error: any) {
    console.error('[Firebase Auth] Sign-in error:', error);
    const friendlyMsg = getFriendlyAuthErrorMessage(error?.code || '');
    const enhancedError = new Error(friendlyMsg);
    (enhancedError as any).code = error?.code;
    throw enhancedError;
  }
}

/**
 * Sync user profile to Firestore `users/{uid}`
 * Creates document if non-existent, updates lastLoginAt if existing.
 * Never overwrites UID or creation timestamp.
 */
export async function syncUserProfileWithFirestore(firebaseUser: FirebaseUser): Promise<FirebaseUserProfile> {
  const userDocRef = doc(db, 'users', firebaseUser.uid);
  const now = new Date().toISOString();

  try {
    const snap = await getDoc(userDocRef);

    if (!snap.exists()) {
      // New user document
      const newProfile: FirebaseUserProfile = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'ClipBetX Pilot',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || '',
        createdAt: now,
        lastLoginAt: now,
      };
      await setDoc(userDocRef, newProfile);
      return newProfile;
    } else {
      // Existing user document - update lastLoginAt
      const existingData = snap.data() as Partial<FirebaseUserProfile>;
      const updatedProfile: FirebaseUserProfile = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || existingData.name || firebaseUser.email?.split('@')[0] || 'ClipBetX Pilot',
        email: existingData.email || firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || existingData.photoURL || '',
        createdAt: existingData.createdAt || now,
        lastLoginAt: now,
      };

      await updateDoc(userDocRef, {
        lastLoginAt: now,
        ...(firebaseUser.displayName ? { name: firebaseUser.displayName } : {}),
        ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL } : {}),
      });

      return updatedProfile;
    }
  } catch (err) {
    console.warn('[Firestore] Error syncing user profile:', err);
    // Return a safe memory profile if Firestore read/write was temporarily restricted
    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'ClipBetX Pilot',
      email: firebaseUser.email || '',
      photoURL: firebaseUser.photoURL || '',
      createdAt: now,
      lastLoginAt: now,
    };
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
