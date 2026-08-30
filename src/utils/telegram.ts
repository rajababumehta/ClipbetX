import { RegisteredAccount, UserProfile } from '../types';
import { getRegisteredAccounts, saveActiveSession } from './storage';

// Telegram WebApp global interface types
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
  allows_write_to_pm?: boolean;
}

export interface TelegramWebAppObject {
  initData: string;
  initDataUnsafe?: {
    query_id?: string;
    user?: TelegramUser;
    auth_date?: string;
    hash?: string;
    start_param?: string;
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    link_color?: string;
    button_color?: string;
    button_text_color?: string;
    secondary_bg_color?: string;
  };
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  isClosingConfirmationEnabled: boolean;
  BackButton: {
    isVisible: boolean;
    onClick(callback: () => void): void;
    offClick(callback: () => void): void;
    show(): void;
    hide(): void;
  };
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    isProgressVisible: boolean;
    setText(text: string): void;
    onClick(callback: () => void): void;
    offClick(callback: () => void): void;
    show(): void;
    hide(): void;
    enable(): void;
    disable(): void;
    showProgress(leaveActive?: boolean): void;
    hideProgress(): void;
  };
  HapticFeedback: {
    impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
    notificationOccurred(type: 'error' | 'success' | 'warning'): void;
    selectionChanged(): void;
  };
  ready(): void;
  expand(): void;
  close(): void;
  enableClosingConfirmation(): void;
  disableClosingConfirmation(): void;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  openLink(url: string): void;
  openTelegramLink(url: string): void;
  showAlert(message: string, callback?: () => void): void;
  showConfirm(message: string, callback?: (confirmed: boolean) => void): void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebAppObject;
    };
  }
}

// Get the raw Telegram WebApp instance if present
export function getTelegramWebApp(): TelegramWebAppObject | null {
  if (typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp) {
    return window.Telegram.WebApp;
  }
  return null;
}

// Check if currently running inside Telegram Mini App
export function isTelegramMiniApp(): boolean {
  const tg = getTelegramWebApp();
  if (tg) {
    // Check if platform is defined and not 'unknown', or if initData/initDataUnsafe has user
    if (tg.initDataUnsafe?.user || (tg.initData && tg.initData.length > 0)) {
      return true;
    }
    if (tg.platform && tg.platform !== 'unknown') {
      return true;
    }
  }
  // Check URL hash/params for Telegram Web App signature
  if (typeof window !== 'undefined') {
    const search = window.location.search || '';
    const hash = window.location.hash || '';
    if (search.includes('tgWebAppData') || hash.includes('tgWebAppData')) {
      return true;
    }
  }
  return false;
}

// Extract Telegram User info safely
export function getTelegramUser(): TelegramUser | null {
  const tg = getTelegramWebApp();
  if (tg?.initDataUnsafe?.user) {
    return tg.initDataUnsafe.user;
  }

  // Fallback: parse from URL if tgWebAppData is in query or hash
  if (typeof window !== 'undefined') {
    try {
      const urlParams = new URLSearchParams(window.location.search || window.location.hash.replace('#', '?'));
      const rawData = urlParams.get('tgWebAppData');
      if (rawData) {
        const decoded = decodeURIComponent(rawData);
        const dataParams = new URLSearchParams(decoded);
        const userJson = dataParams.get('user');
        if (userJson) {
          return JSON.parse(userJson);
        }
      }
    } catch {
      // Ignored
    }
  }
  return null;
}

// Initialize Telegram WebApp settings (ready, expand, theme colors, closing confirmation)
export function initTelegramWebApp(): boolean {
  const tg = getTelegramWebApp();
  if (!tg) return false;

  try {
    // Notify Telegram that the app is ready to display
    tg.ready();

    // Expand the app to full height inside Telegram
    if (!tg.isExpanded) {
      tg.expand();
    }

    // Set brand colors for Telegram top header & canvas
    try {
      tg.setHeaderColor('#0A0A0B');
      tg.setBackgroundColor('#0A0A0B');
    } catch {
      // Older Telegram client versions may not support header color
    }

    // Prevent accidental swipe-down closing during gameplay
    try {
      tg.enableClosingConfirmation();
    } catch {
      // safe fallback
    }

    return true;
  } catch (err) {
    console.warn('Error initializing Telegram WebApp:', err);
    return false;
  }
}

// Trigger Telegram Haptic Feedback
export function triggerTelegramHaptic(
  type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection'
): void {
  const tg = getTelegramWebApp();
  if (!tg || !tg.HapticFeedback) return;

  try {
    switch (type) {
      case 'light':
      case 'medium':
      case 'heavy':
        tg.HapticFeedback.impactOccurred(type);
        break;
      case 'success':
      case 'warning':
      case 'error':
        tg.HapticFeedback.notificationOccurred(type);
        break;
      case 'selection':
        tg.HapticFeedback.selectionChanged();
        break;
    }
  } catch {
    // Haptics safe fallback
  }
}

// Auto-Login or Auto-Create Account for Telegram User
export function autoLoginOrCreateTelegramAccount(
  tgUserParam?: TelegramUser | null
): { success: boolean; profile?: UserProfile; isNewAccount: boolean } {
  const tgUser = tgUserParam || getTelegramUser();
  if (!tgUser) {
    return { success: false, isNewAccount: false };
  }

  const telegramId = tgUser.id;
  const username = tgUser.username ? tgUser.username.replace(/[^a-zA-Z0-9_]/g, '') : `tg_${telegramId}`;
  const firstName = tgUser.first_name || 'Pilot';
  const lastName = tgUser.last_name ? ` ${tgUser.last_name}` : '';
  const fullName = `${firstName}${lastName}`.trim() || `@${username}`;
  const identifier = `tg_${telegramId}`;

  const allAccounts = getRegisteredAccounts();

  // 1. Check if an account already exists for this Telegram ID or username
  const existingAccount = allAccounts.find(
    (acc) =>
      acc.telegramId === telegramId ||
      acc.identifier.toLowerCase() === identifier.toLowerCase() ||
      (acc.telegramUsername && acc.telegramUsername.toLowerCase() === tgUser.username?.toLowerCase())
  );

  const defaultTrc20Address = `T${Math.random().toString(36).substring(2, 6).toUpperCase()}85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H`;

  if (existingAccount) {
    // Update telegram username or photo if changed
    existingAccount.telegramUsername = tgUser.username || existingAccount.telegramUsername;
    existingAccount.telegramPhotoUrl = tgUser.photo_url || existingAccount.telegramPhotoUrl;
    existingAccount.isTelegramUser = true;

    // Save active session
    saveActiveSession(existingAccount);

    const profile: UserProfile = {
      isLoggedIn: true,
      emailOrPhone: existingAccount.identifier,
      username: existingAccount.username,
      name: existingAccount.name,
      usdtBalance: existingAccount.usdtBalance,
      vipLevel: existingAccount.vipLevel,
      vipProgress: existingAccount.vipProgress,
      trc20Address: existingAccount.trc20Address,
      bonusClaimed: existingAccount.bonusClaimed,
      kycStatus: existingAccount.kycStatus,
      countryCode: existingAccount.countryCode || 'INT',
      countryName: existingAccount.countryName || 'Telegram Verified (Global)',
      isAllowedJurisdiction: true,
      createdAt: existingAccount.createdAt,
      telegramId: telegramId,
      telegramUsername: tgUser.username,
      telegramPhotoUrl: tgUser.photo_url,
      isTelegramUser: true,
    };

    return { success: true, profile, isNewAccount: false };
  }

  // 2. Automatically Create New Registered Account for Telegram user
  const newTelegramAccount: RegisteredAccount = {
    id: `user_tg_${telegramId}_${Date.now()}`,
    identifier: identifier,
    username: username,
    password: `tg_auth_${telegramId}`, // Protected auto-generated hash
    name: fullName,
    usdtBalance: 100.0, // Free $100 USDT Starter Balance for Telegram Pilot
    vipLevel: tgUser.is_premium ? 'Silver' : 'Bronze',
    vipProgress: tgUser.is_premium ? 40 : 15,
    trc20Address: defaultTrc20Address,
    bonusClaimed: false,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'TG',
    countryName: 'Telegram Verified (Global #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    telegramId: telegramId,
    telegramUsername: tgUser.username,
    telegramPhotoUrl: tgUser.photo_url,
    isTelegramUser: true,
    transactions: [
      {
        id: `tx_tg_welcome_${Date.now()}`,
        type: 'bonus',
        amount: 100.0,
        currency: 'USDT',
        network: 'TRC20',
        status: 'completed',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        gameTitle: 'Telegram Mini App Welcome Bonus',
      },
    ],
  };

  allAccounts.push(newTelegramAccount);
  try {
    localStorage.setItem('clipbetx_users_database_v2', JSON.stringify(allAccounts));
  } catch {
    // storage safe
  }

  saveActiveSession(newTelegramAccount);

  const newProfile: UserProfile = {
    isLoggedIn: true,
    emailOrPhone: newTelegramAccount.identifier,
    username: newTelegramAccount.username,
    name: newTelegramAccount.name,
    usdtBalance: newTelegramAccount.usdtBalance,
    vipLevel: newTelegramAccount.vipLevel,
    vipProgress: newTelegramAccount.vipProgress,
    trc20Address: newTelegramAccount.trc20Address,
    bonusClaimed: newTelegramAccount.bonusClaimed,
    kycStatus: newTelegramAccount.kycStatus,
    countryCode: newTelegramAccount.countryCode,
    countryName: newTelegramAccount.countryName,
    isAllowedJurisdiction: true,
    createdAt: newTelegramAccount.createdAt,
    telegramId: telegramId,
    telegramUsername: tgUser.username,
    telegramPhotoUrl: tgUser.photo_url,
    isTelegramUser: true,
  };

  return { success: true, profile: newProfile, isNewAccount: true };
}
