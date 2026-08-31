import { RegisteredAccount, UserProfile, Transaction } from '../types';

const USERS_DB_KEY = 'clipbetx_users_database_v2';
const ACTIVE_SESSION_KEY = 'clipbetx_active_session_v2';
const TRANSACTIONS_KEY = 'clipbetx_transactions_v2';

const DEFAULT_TRC20_ADDRESS = 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H';

const SEED_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'user_seed_demo_1',
    identifier: 'demo@clipbet.vip',
    username: 'demo_player',
    password: 'password123',
    name: 'Demo VIP Player',
    usdtBalance: 250.0,
    vipLevel: 'Gold',
    vipProgress: 60,
    trc20Address: DEFAULT_TRC20_ADDRESS,
    bonusClaimed: true,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    transactions: [
      {
        id: 'tx_seed_1',
        type: 'deposit',
        amount: 200.0,
        currency: 'USDT',
        network: 'TRC20',
        status: 'completed',
        timestamp: '10:15 AM',
        txHash: '0x4f82...91ab',
      },
    ],
  },
];

// Get all registered users from storage
export function getRegisteredAccounts(): RegisteredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_DB_KEY);
    if (!raw) {
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(SEED_ACCOUNTS));
      return SEED_ACCOUNTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(SEED_ACCOUNTS));
      return SEED_ACCOUNTS;
    }
    return parsed;
  } catch (err) {
    console.error('Failed to parse registered accounts:', err);
    return SEED_ACCOUNTS;
  }
}

// Save registered users list
function saveRegisteredAccounts(users: RegisteredAccount[]): void {
  try {
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('Failed to save registered accounts:', err);
  }
}

// Find user by identifier (email, phone, or username)
export function findAccountByIdentifier(identifier: string): RegisteredAccount | undefined {
  const users = getRegisteredAccounts();
  const cleanId = identifier.trim().toLowerCase();
  return users.find(
    (u) =>
      u.identifier.toLowerCase() === cleanId ||
      u.username.toLowerCase() === cleanId
  );
}

// Register a new user account
export function registerAccount(
  identifier: string,
  password: string,
  username?: string
): { success: boolean; error?: string; account?: RegisteredAccount } {
  const cleanIdentifier = identifier.trim();
  if (!cleanIdentifier) {
    return { success: false, error: 'Email, phone, or username is required.' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  const existing = findAccountByIdentifier(cleanIdentifier);
  if (existing) {
    return {
      success: false,
      error: 'An account with this identifier already exists. Please log in.',
    };
  }

  const cleanUsername = (username?.trim() || cleanIdentifier.split('@')[0] || `player_${Date.now().toString().slice(-4)}`).replace(/[^a-zA-Z0-9_]/g, '');

  const newAccount: RegisteredAccount = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    identifier: cleanIdentifier,
    username: cleanUsername,
    password: password,
    name: cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1),
    usdtBalance: 100.0, // Initial practice/welcome balance
    vipLevel: 'Bronze',
    vipProgress: 10,
    trc20Address: DEFAULT_TRC20_ADDRESS,
    bonusClaimed: false,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    transactions: [
      {
        id: 'tx_' + Date.now(),
        type: 'bonus',
        amount: 100.0,
        currency: 'USDT',
        network: 'TRC20',
        status: 'completed',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        gameTitle: 'Welcome Starter Credit',
      },
    ],
  };

  const users = getRegisteredAccounts();
  users.push(newAccount);
  saveRegisteredAccounts(users);

  // Set active session
  saveActiveSession(newAccount);

  return { success: true, account: newAccount };
}

// Authenticate and log in user
export function authenticateAccount(
  identifier: string,
  password: string
): { success: boolean; error?: string; account?: RegisteredAccount } {
  const cleanId = identifier.trim();
  if (!cleanId) {
    return { success: false, error: 'Please enter your username, email, or phone.' };
  }

  const account = findAccountByIdentifier(cleanId);
  if (!account) {
    return {
      success: false,
      error: 'Account not found! Please create an account via Sign Up first.',
    };
  }

  if (account.password !== password) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  // Save session
  saveActiveSession(account);

  return { success: true, account };
}

// Save active session
export function saveActiveSession(account: RegisteredAccount): void {
  try {
    const sessionUser: UserProfile = {
      isLoggedIn: true,
      emailOrPhone: account.identifier,
      username: account.username,
      name: account.name,
      usdtBalance: account.usdtBalance,
      vipLevel: account.vipLevel,
      vipProgress: account.vipProgress,
      trc20Address: account.trc20Address,
      bonusClaimed: account.bonusClaimed,
      kycStatus: account.kycStatus,
      countryCode: account.countryCode,
      countryName: account.countryName,
      isAllowedJurisdiction: account.isAllowedJurisdiction,
      createdAt: account.createdAt,
      telegramId: account.telegramId,
      telegramUsername: account.telegramUsername,
      telegramPhotoUrl: account.telegramPhotoUrl,
      isTelegramUser: account.isTelegramUser,
    };
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionUser));
  } catch (err) {
    console.error('Failed to save session:', err);
  }
}

// Get active session
export function getActiveSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to get session:', err);
    return null;
  }
}

// Clear active session (Logout)
export function clearActiveSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch (err) {
    console.error('Failed to clear session:', err);
  }
}

// Update balance & state of active user in database and session
export function syncUserProfile(updatedUser: UserProfile): void {
  try {
    // Always persist to active session
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updatedUser));

    if (!updatedUser.isLoggedIn || !updatedUser.emailOrPhone) return;

    // Update database record
    const users = getRegisteredAccounts();
    const idx = users.findIndex(
      (u) =>
        u.identifier.toLowerCase() === updatedUser.emailOrPhone?.toLowerCase() ||
        u.username?.toLowerCase() === updatedUser.username?.toLowerCase()
    );

    if (idx !== -1) {
      users[idx] = {
        ...users[idx],
        usdtBalance: updatedUser.usdtBalance,
        vipLevel: updatedUser.vipLevel,
        vipProgress: updatedUser.vipProgress,
        bonusClaimed: updatedUser.bonusClaimed,
      };
      saveRegisteredAccounts(users);
    }
  } catch (err) {
    console.error('Failed to sync user profile:', err);
  }
}
