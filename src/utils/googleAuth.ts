import { GoogleUserProfile } from '../types';
import { registerOrLoginWithGoogle } from './storage';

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

// Default Google accounts available for fast 1-click preview sign up
export const PREVIEW_GOOGLE_ACCOUNTS: Array<{
  email: string;
  name: string;
  avatarLetter: string;
  badge?: string;
}> = [
  {
    email: 'rajababum426@gmail.com',
    name: 'Raja Babu',
    avatarLetter: 'R',
    badge: 'Active Device Account',
  },
  {
    email: 'cryptopilot.vip@gmail.com',
    name: 'Crypto Pilot',
    avatarLetter: 'C',
    badge: 'Aviator Pro',
  },
];

// Handles authenticating or creating a player profile from Google credentials
export function handleGoogleAuthSuccess(profile: {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
}) {
  const avatar = profile.picture || getGoogleAvatarDataUrl(profile.name, profile.email);
  return registerOrLoginWithGoogle({
    googleId: profile.googleId,
    email: profile.email,
    name: profile.name,
    picture: avatar,
  });
}
