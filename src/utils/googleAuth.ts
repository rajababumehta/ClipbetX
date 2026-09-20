import { GoogleUserProfile } from '../types';
import { registerOrLoginWithGoogle } from './storage';

export interface DeviceGoogleAccount {
  email: string;
  name: string;
  avatarLetter: string;
  avatarUrl?: string;
  badge?: string;
  lastUsed?: string;
  isCurrentDevicePrimary?: boolean;
}

const STORAGE_KEY_DEVICE_ACCOUNTS = 'clipbetx_device_google_accounts';

// Default Google accounts detected on this device
export const INITIAL_DEVICE_ACCOUNTS: DeviceGoogleAccount[] = [
  {
    email: 'rajababum426@gmail.com',
    name: 'Raja Babu',
    avatarLetter: 'R',
    avatarUrl: getGoogleAvatarDataUrl('Raja Babu', 'rajababum426@gmail.com'),
    badge: 'Device Primary Account',
    isCurrentDevicePrimary: true,
  },
];

// Retrieve all Google accounts available on this device
export function getDeviceGoogleAccounts(): DeviceGoogleAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEVICE_ACCOUNTS);
    let accounts: DeviceGoogleAccount[] = raw ? JSON.parse(raw) : [];

    // Ensure rajababum426@gmail.com is present as primary device account
    if (!accounts.some(a => a.email.toLowerCase() === 'rajababum426@gmail.com')) {
      accounts.unshift(INITIAL_DEVICE_ACCOUNTS[0]);
      saveDeviceGoogleAccounts(accounts);
    }
    return accounts;
  } catch {
    return INITIAL_DEVICE_ACCOUNTS;
  }
}

// Save device accounts to local device storage
export function saveDeviceGoogleAccounts(accounts: DeviceGoogleAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_DEVICE_ACCOUNTS, JSON.stringify(accounts));
  } catch (err) {
    console.error('[GoogleAuth] Failed to save device accounts:', err);
  }
}

// Add or update a Google account on this device
export function addOrUpdateDeviceAccount(account: {
  email: string;
  name?: string;
  avatarUrl?: string;
}): DeviceGoogleAccount {
  const accounts = getDeviceGoogleAccounts();
  const cleanEmail = account.email.trim().toLowerCase();
  const existingIdx = accounts.findIndex(a => a.email.toLowerCase() === cleanEmail);

  const derivedName = account.name?.trim() || cleanEmail.split('@')[0];
  const avatarLetter = (derivedName ? derivedName.charAt(0) : cleanEmail.charAt(0)).toUpperCase();
  const updatedItem: DeviceGoogleAccount = {
    email: cleanEmail,
    name: derivedName,
    avatarLetter,
    avatarUrl: account.avatarUrl || getGoogleAvatarDataUrl(derivedName, cleanEmail),
    badge: cleanEmail === 'rajababum426@gmail.com' ? 'Device Primary Account' : 'Verified Google Account',
    lastUsed: new Date().toISOString(),
    isCurrentDevicePrimary: cleanEmail === 'rajababum426@gmail.com',
  };

  if (existingIdx >= 0) {
    accounts[existingIdx] = { ...accounts[existingIdx], ...updatedItem };
  } else {
    accounts.push(updatedItem);
  }

  saveDeviceGoogleAccounts(accounts);
  return updatedItem;
}

// Remove an added Google account from this device (cannot delete primary)
export function removeDeviceAccount(email: string): void {
  const accounts = getDeviceGoogleAccounts();
  const filtered = accounts.filter(
    (a) => a.email.toLowerCase() !== email.toLowerCase() || a.isCurrentDevicePrimary
  );
  saveDeviceGoogleAccounts(filtered);
}

// Parse JWT credential returned by Google Identity Services (GSI)
export function parseGoogleJwt(token: string): GoogleUserProfile | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const data = JSON.parse(jsonPayload);
    return {
      googleId: data.sub || data.user_id || `g_${Date.now()}`,
      email: data.email || '',
      name: data.name || data.given_name || (data.email ? data.email.split('@')[0] : 'Google User'),
      picture: data.picture,
      givenName: data.given_name,
      familyName: data.family_name,
    };
  } catch (err) {
    console.error('[GoogleAuth] Failed to parse Google JWT credential:', err);
    return null;
  }
}

// Generate high quality Google account avatar with specific Google brand color palette
export function getGoogleAvatarDataUrl(name: string, email: string): string {
  const initial = (name ? name.charAt(0) : email.charAt(0)).toUpperCase() || 'G';
  // Standard Google Material avatar colors
  const colors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#7986CB', '#0097A7', '#AB47BC'];
  const charCode = (name || email).charCodeAt(0) || 0;
  const bgColor = colors[charCode % colors.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" rx="48" fill="${bgColor}" />
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="44" font-weight="700" fill="#FFFFFF">${initial}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Check and return configured Google Client ID
export function getGoogleClientId(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
}

export function hasGoogleClientId(): boolean {
  return !!getGoogleClientId();
}

// Initialize official Google Identity Services SDK
export function initGisSdk(
  onSuccess: (profile: { googleId: string; email: string; name: string; picture?: string }) => void,
  onError?: (err: any) => void
): boolean {
  const clientId = getGoogleClientId();
  const gWin = window as any;
  if (!clientId || !gWin.google?.accounts?.id) {
    return false;
  }

  try {
    gWin.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: { credential?: string }) => {
        if (response.credential) {
          const user = parseGoogleJwt(response.credential);
          if (user) {
            onSuccess(user);
          } else if (onError) {
            onError(new Error('Failed to parse Google credential token'));
          }
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: false,
    });
    return true;
  } catch (err) {
    console.warn('[GIS] Initialization warning:', err);
    if (onError) onError(err);
    return false;
  }
}

// Render official Google button inside a DOM element
export function renderGisButton(
  element: HTMLElement | null,
  options?: {
    theme?: 'outline' | 'filled_blue' | 'filled_black';
    size?: 'large' | 'medium' | 'small';
    text?: 'signin_with' | 'signup_with' | 'continue_with';
    shape?: 'rectangular' | 'pill' | 'circle';
    logo_alignment?: 'left' | 'center';
    width?: number | string;
  }
): boolean {
  const gWin = window as any;
  if (!element || !gWin.google?.accounts?.id) {
    return false;
  }

  try {
    gWin.google.accounts.id.renderButton(element, {
      theme: options?.theme || 'outline',
      size: options?.size || 'large',
      text: options?.text || 'signin_with',
      shape: options?.shape || 'pill',
      logo_alignment: options?.logo_alignment || 'left',
      width: options?.width || 240,
    });
    return true;
  } catch (err) {
    console.warn('[GIS] Render button warning:', err);
    return false;
  }
}

// Trigger Google One-Tap or Prompt
export function triggerGisPrompt(onPromptNotification?: (notification: any) => void): void {
  const gWin = window as any;
  if (gWin.google?.accounts?.id) {
    try {
      gWin.google.accounts.id.prompt(onPromptNotification);
    } catch (e) {
      console.warn('[GIS] Prompt warning:', e);
    }
  }
}

// Handles authenticating or creating a player profile from Google credentials
export function handleGoogleAuthSuccess(profile: {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
}) {
  const avatar = profile.picture || getGoogleAvatarDataUrl(profile.name, profile.email);
  
  // Register in device accounts
  addOrUpdateDeviceAccount({
    email: profile.email,
    name: profile.name,
    avatarUrl: avatar,
  });

  return registerOrLoginWithGoogle({
    googleId: profile.googleId,
    email: profile.email,
    name: profile.name,
    picture: avatar,
  });
}
