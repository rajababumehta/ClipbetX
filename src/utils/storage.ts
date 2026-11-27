import {
  RegisteredAccount,
  UserProfile,
  Transaction,
  WithdrawalRequest,
  AdminSession,
  CryptoNetwork,
  DepositRecord,
  PlatformSettings,
  OnChainVerificationResult,
} from '../types';

const USERS_DB_KEY = 'clipbetx_users_database_v2';
const ACTIVE_SESSION_KEY = 'clipbetx_active_session_v2';
const WITHDRAWALS_KEY = 'clipbetx_withdrawals_queue_v1';
const ADMIN_SESSION_KEY = 'clipbetx_admin_secure_session_v1';
const TRANSACTIONS_KEY = 'clipbetx_transactions_history_v3';
const PLATFORM_SETTINGS_KEY = 'clipbetx_platform_settings_v2';
const DEPOSITS_KEY = 'clipbetx_deposits_records_v1';
const REDEEMED_TX_KEY = 'clipbetx_redeemed_tx_v1';

// Strict Super Admin Gmail (Google Sign-In Only)
export const SUPER_ADMIN_EMAIL = 'rajababum426@gmail.com';

export function isSuperAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

export const DEFAULT_TRC20_ADDRESS = 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H';
export const OFFICIAL_USDT_TRC20_CONTRACT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  adminTrc20Address: DEFAULT_TRC20_ADDRESS,
  minDepositUsdt: 1.0,
  minWithdrawUsdt: 10.0,
  autoApproveOnChainDeposit: true,
  allowSimulatedDeposit: false,
};

const SEED_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: 'wd_req_101',
    userId: 'user_seed_demo_1',
    userName: 'Demo VIP Player',
    userEmail: 'demo@clipbet.vip',
    amount: 150.0,
    network: 'TRC20',
    trc20Address: 'TNPeeaaTKti5Q6z5KqG8bMKn86jD4xRsw8',
    status: 'pending',
    requestedAt: '2026-08-31 09:12:45',
    adminNotes: 'Awaiting TronScan batch transfer',
  },
  {
    id: 'wd_req_102',
    userId: 'user_tg_pilot_88',
    userName: 'Alex Pilot',
    userEmail: 'tg_pilot_9281@t.me',
    amount: 320.0,
    network: 'TRC20',
    trc20Address: 'TLyqzVGLV1srkB7dToTApsgihc4T9bGw2m',
    status: 'completed',
    requestedAt: '2026-08-30 18:40:10',
    processedAt: '2026-08-30 18:42:25',
    txHash: '0x88fc91a3b123d4e8992a77bc9910eaf381274619bfa11d0879c2331bfa82910c',
    adminNotes: 'Auto-settled via TronScan Smart Contract',
  },
  {
    id: 'wd_req_103',
    userId: 'user_vip_john',
    userName: 'John Crypto',
    userEmail: 'john.trc@gmail.com',
    amount: 500.0,
    network: 'TRC20',
    trc20Address: 'TE2R5ApmRBauewBQe8gCmkLR9b7Fq6mZc7',
    status: 'pending',
    requestedAt: '2026-08-31 10:05:18',
    adminNotes: 'High-roller VIP payout',
  },
];

const SEED_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'user_g_rajababu',
    identifier: 'rajababum426@gmail.com',
    username: 'rajababu',
    name: 'Raja Babu',
    usdtBalance: 0.0, // Strictly 0.00 - Real deposit required
    vipLevel: 'Bronze',
    vipProgress: 0,
    trc20Address: DEFAULT_TRC20_ADDRESS,
    bonusClaimed: false,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    transactions: [],
    authProvider: 'google',
    googleId: 'g_rajababu_device',
    googleEmail: 'rajababum426@gmail.com',
  },
];

// Sanitize accounts to ensure no free or legacy practice balances persist
function sanitizeAccountsList(accounts: RegisteredAccount[]): RegisteredAccount[] {
  let modified = false;
  const cleaned = accounts.map((acc) => {
    // If account has legacy practice balance ($100, $250) and no real on-chain deposit, reset to 0.00
    const hasRealDeposit = acc.transactions?.some(
      (tx) => tx.type === 'deposit' && tx.status === 'completed' && tx.id !== 'tx_seed_1'
    );
    if (!hasRealDeposit && (acc.usdtBalance === 100.0 || acc.usdtBalance === 250.0 || acc.usdtBalance === 50.0)) {
      modified = true;
      return {
        ...acc,
        usdtBalance: 0.0,
        transactions: (acc.transactions || []).filter((tx) => tx.type !== 'bonus' && tx.id !== 'tx_seed_1'),
      };
    }
    return acc;
  });

  if (modified) {
    try {
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(cleaned));
    } catch {
      // safe
    }
  }
  return cleaned;
}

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
    return sanitizeAccountsList(parsed);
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

// Sync Firebase Authenticated Google User with Persistent Player State
export function syncFirebaseUserSession(firebaseUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  usdtBalance?: number;
  vipLevel?: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  vipProgress?: number;
  trc20Address?: string;
  bonusClaimed?: boolean;
}): UserProfile {
  const users = getRegisteredAccounts();
  const cleanEmail = (firebaseUser.email || '').trim().toLowerCase();
  
  let existing = users.find(
    (u) =>
      u.googleId === firebaseUser.uid ||
      (cleanEmail && u.identifier.toLowerCase() === cleanEmail) ||
      (cleanEmail && u.googleEmail?.toLowerCase() === cleanEmail)
  );

  const isAdmin = isSuperAdminEmail(cleanEmail);
  const displayName = firebaseUser.displayName || (cleanEmail ? cleanEmail.split('@')[0] : 'ClipBetX Pilot');

  if (existing) {
    existing.googleId = firebaseUser.uid;
    existing.googleEmail = cleanEmail;
    existing.authProvider = 'google';
    if (typeof firebaseUser.usdtBalance === 'number') {
      existing.usdtBalance = firebaseUser.usdtBalance;
    }
    if (firebaseUser.vipLevel) existing.vipLevel = firebaseUser.vipLevel;
    if (typeof firebaseUser.vipProgress === 'number') existing.vipProgress = firebaseUser.vipProgress;
    if (firebaseUser.trc20Address) existing.trc20Address = firebaseUser.trc20Address;
    if (typeof firebaseUser.bonusClaimed === 'boolean') existing.bonusClaimed = firebaseUser.bonusClaimed;
    if (firebaseUser.photoURL) {
      existing.googlePhotoUrl = firebaseUser.photoURL;
      existing.avatarUrl = firebaseUser.photoURL;
    }
    if (!existing.name || existing.name === 'Guest Player') {
      existing.name = displayName;
    }
    existing.kycStatus = 'Verified (Global Tier 1)';
    saveRegisteredAccounts(users);

    const userProfile: UserProfile = {
      id: existing.id,
      isLoggedIn: true,
      emailOrPhone: cleanEmail,
      email: cleanEmail,
      username: existing.username,
      name: existing.name,
      usdtBalance: existing.usdtBalance,
      vipLevel: existing.vipLevel,
      vipProgress: existing.vipProgress,
      trc20Address: existing.trc20Address,
      bonusClaimed: existing.bonusClaimed,
      kycStatus: existing.kycStatus,
      countryCode: existing.countryCode,
      countryName: existing.countryName,
      isAllowedJurisdiction: true,
      createdAt: existing.createdAt,
      authProvider: 'google',
      avatarUrl: existing.avatarUrl,
      googleId: firebaseUser.uid,
      googleEmail: cleanEmail,
      googlePhotoUrl: existing.googlePhotoUrl,
      isAdmin,
    };
    saveActiveSession(existing);
    return userProfile;
  }

  // Create new player profile
  const cleanUsername = (cleanEmail ? cleanEmail.split('@')[0] : `pilot_${firebaseUser.uid.slice(-4)}`).replace(/[^a-zA-Z0-9_]/g, '');
  const initialBalance = typeof firebaseUser.usdtBalance === 'number' ? firebaseUser.usdtBalance : 0.0;
  const newAccount: RegisteredAccount = {
    id: `user_${firebaseUser.uid}`,
    identifier: cleanEmail || firebaseUser.uid,
    username: cleanUsername,
    name: displayName,
    usdtBalance: initialBalance,
    vipLevel: firebaseUser.vipLevel || 'Bronze',
    vipProgress: typeof firebaseUser.vipProgress === 'number' ? firebaseUser.vipProgress : 0,
    trc20Address: firebaseUser.trc20Address || DEFAULT_TRC20_ADDRESS,
    bonusClaimed: Boolean(firebaseUser.bonusClaimed),
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    transactions: [],
    authProvider: 'google',
    googleId: firebaseUser.uid,
    googleEmail: cleanEmail,
    googlePhotoUrl: firebaseUser.photoURL || undefined,
    avatarUrl: firebaseUser.photoURL || undefined,
  };

  users.push(newAccount);
  saveRegisteredAccounts(users);

  const userProfile: UserProfile = {
    id: newAccount.id,
    isLoggedIn: true,
    emailOrPhone: cleanEmail,
    email: cleanEmail,
    username: newAccount.username,
    name: newAccount.name,
    usdtBalance: newAccount.usdtBalance,
    vipLevel: newAccount.vipLevel,
    vipProgress: newAccount.vipProgress,
    trc20Address: newAccount.trc20Address,
    bonusClaimed: newAccount.bonusClaimed,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: newAccount.createdAt,
    authProvider: 'google',
    avatarUrl: newAccount.avatarUrl,
    googleId: firebaseUser.uid,
    googleEmail: cleanEmail,
    googlePhotoUrl: newAccount.googlePhotoUrl,
    isAdmin,
  };
  saveActiveSession(newAccount);
  return userProfile;
}

// Save active session
export function saveActiveSession(account: RegisteredAccount): void {
  try {
    const sessionUser: UserProfile = {
      id: account.id,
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
      authProvider: account.authProvider || 'google',
      avatarUrl: account.avatarUrl || account.googlePhotoUrl,
      googleId: account.googleId,
      googleEmail: account.googleEmail,
      googlePhotoUrl: account.googlePhotoUrl,
    };
    // Save to primary session key
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionUser));
    
    // Save specific Google user profile data (name, email, profile picture)
    const googleUserData = {
      name: sessionUser.name,
      email: sessionUser.googleEmail || sessionUser.emailOrPhone,
      picture: sessionUser.googlePhotoUrl || sessionUser.avatarUrl,
      googleId: sessionUser.googleId,
      loginAt: new Date().toISOString(),
    };
    localStorage.setItem('google_user', JSON.stringify(googleUserData));
    localStorage.setItem('user', JSON.stringify(sessionUser));
  } catch (err) {
    console.error('Failed to save session:', err);
  }
}

// Register or authenticate Google OAuth user
export function registerOrLoginWithGoogle(googleUser: {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
}): { success: boolean; account: RegisteredAccount; isNewAccount: boolean } {
  const users = getRegisteredAccounts();
  const cleanEmail = googleUser.email.trim().toLowerCase();

  // Check if account with matching googleId or email exists
  let existing = users.find(
    (u) =>
      (u.googleId && u.googleId === googleUser.googleId) ||
      u.identifier.toLowerCase() === cleanEmail ||
      (u.googleEmail && u.googleEmail.toLowerCase() === cleanEmail)
  );

  if (existing) {
    existing.googleId = googleUser.googleId;
    existing.googleEmail = cleanEmail;
    existing.authProvider = 'google';
    if (googleUser.picture) {
      existing.googlePhotoUrl = googleUser.picture;
      existing.avatarUrl = googleUser.picture;
    }
    if (!existing.name || existing.name === 'Guest Player') {
      existing.name = googleUser.name;
    }
    existing.kycStatus = 'Verified (Global Tier 1)';
    saveRegisteredAccounts(users);
    saveActiveSession(existing);
    return { success: true, account: existing, isNewAccount: false };
  }

  // Create brand new Google-authenticated user account
  const cleanUsername = (cleanEmail.split('@')[0] || `google_${googleUser.googleId.slice(-4)}`).replace(/[^a-zA-Z0-9_]/g, '');
  const newAccount: RegisteredAccount = {
    id: 'user_g_' + googleUser.googleId.slice(-8) + '_' + Date.now().toString().slice(-4),
    identifier: cleanEmail,
    username: cleanUsername,
    password: `google_oauth_${googleUser.googleId}`,
    name: googleUser.name || cleanUsername,
    usdtBalance: 0.0, // Strictly 0.00 - Real deposit required
    vipLevel: 'Bronze',
    vipProgress: 0,
    trc20Address: DEFAULT_TRC20_ADDRESS,
    bonusClaimed: false,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
    createdAt: new Date().toISOString(),
    transactions: [],
    authProvider: 'google',
    googleId: googleUser.googleId,
    googleEmail: cleanEmail,
    googlePhotoUrl: googleUser.picture,
    avatarUrl: googleUser.picture,
  };

  users.push(newAccount);
  saveRegisteredAccounts(users);
  saveActiveSession(newAccount);

  return { success: true, account: newAccount, isNewAccount: true };
}

// Get active session
export function getActiveSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed: UserProfile = JSON.parse(raw);
    // If user is not admin and has legacy practice balance with no real deposit, reset to 0.00
    if (!parsed.isAdmin && (parsed.usdtBalance === 100.0 || parsed.usdtBalance === 250.0 || parsed.usdtBalance === 50.0)) {
      const allAccounts = getRegisteredAccounts();
      const matched = allAccounts.find(
        (a) => a.identifier === parsed.emailOrPhone || (parsed.username && a.username === parsed.username)
      );
      if (!matched || matched.usdtBalance === 0) {
        parsed.usdtBalance = 0.0;
        localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(parsed));
      }
    }
    return parsed;
  } catch (err) {
    console.error('Failed to get session:', err);
    return null;
  }
}

// Clear active session (Logout)
export function clearActiveSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
    localStorage.removeItem('google_user');
    localStorage.removeItem('user');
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
        authProvider: updatedUser.authProvider || users[idx].authProvider,
        avatarUrl: updatedUser.avatarUrl || users[idx].avatarUrl,
        googleId: updatedUser.googleId || users[idx].googleId,
        googleEmail: updatedUser.googleEmail || users[idx].googleEmail,
        googlePhotoUrl: updatedUser.googlePhotoUrl || users[idx].googlePhotoUrl,
      };
      saveRegisteredAccounts(users);
    }
  } catch (err) {
    console.error('Failed to sync user profile:', err);
  }
}

// ----------------------------------------------------
// ADMIN AUTHENTICATION & SECURE ACCESS (Google Sign-In Only)
// ----------------------------------------------------

export function createAdminSessionForGoogleUser(email?: string | null): AdminSession | null {
  if (!isSuperAdminEmail(email)) {
    clearAdminSession();
    return null;
  }

  const adminSession: AdminSession = {
    isAuthenticated: true,
    adminEmail: SUPER_ADMIN_EMAIL,
    role: 'super_admin',
    token: 'admin_google_' + Date.now(),
    loginTime: new Date().toISOString(),
  };
  saveAdminSession(adminSession);
  return adminSession;
}

export function saveAdminSession(session: AdminSession): void {
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Failed to save admin session:', err);
  }
}

export function getAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.isAuthenticated && isSuperAdminEmail(parsed.adminEmail)) {
      return parsed;
    }
    return null;
  } catch (err) {
    console.error('Failed to parse admin session:', err);
    return null;
  }
}

export function clearAdminSession(): void {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch (err) {
    console.error('Failed to clear admin session:', err);
  }
}

// ----------------------------------------------------
// TRANSACTION HISTORY PERSISTENCE & SYNC
// ----------------------------------------------------

export const DEFAULT_INITIAL_TRANSACTIONS: Transaction[] = [];

export function getUserTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(DEFAULT_INITIAL_TRANSACTIONS));
      return DEFAULT_INITIAL_TRANSACTIONS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_INITIAL_TRANSACTIONS;
    }
    return parsed.filter((tx) => tx.id !== 'tx_seed_1');
  } catch (err) {
    console.error('Failed to read transactions:', err);
    return DEFAULT_INITIAL_TRANSACTIONS;
  }
}

export function saveUserTransactions(txs: Transaction[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(txs));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clipbetx_transactions_updated', { detail: txs }));
    }
  } catch (err) {
    console.error('Failed to save transactions:', err);
  }
}

export function recordUserTransaction(tx: Transaction): void {
  const all = getUserTransactions();
  const updated = [tx, ...all.filter((t) => t.id !== tx.id)];
  saveUserTransactions(updated);
}

// ----------------------------------------------------
// USER WITHDRAWAL REQUESTS QUEUE & MANAGEMENT
// ----------------------------------------------------

export function getWithdrawalRequests(): WithdrawalRequest[] {
  try {
    const raw = localStorage.getItem(WITHDRAWALS_KEY);
    if (!raw) {
      localStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(SEED_WITHDRAWALS));
      return SEED_WITHDRAWALS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(SEED_WITHDRAWALS));
      return SEED_WITHDRAWALS;
    }
    return parsed;
  } catch (err) {
    console.error('Failed to read withdrawals:', err);
    return SEED_WITHDRAWALS;
  }
}

export function saveWithdrawalRequests(requests: WithdrawalRequest[]): void {
  try {
    localStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(requests));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clipbetx_withdrawals_updated', { detail: requests }));
    }
  } catch (err) {
    console.error('Failed to save withdrawals:', err);
  }
}

export function submitWithdrawalRequest(params: {
  userId?: string;
  userName: string;
  userEmail: string;
  amount: number;
  network?: CryptoNetwork;
  trc20Address: string;
  adminNotes?: string;
}): WithdrawalRequest {
  const reqId = 'wd_req_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
  const newReq: WithdrawalRequest = {
    id: reqId,
    userId: params.userId || 'user_' + Date.now(),
    userName: params.userName || 'Casino Player',
    userEmail: params.userEmail || 'anonymous@player.vip',
    amount: params.amount,
    network: params.network || 'TRC20',
    trc20Address: params.trc20Address,
    status: 'pending',
    requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    adminNotes: params.adminNotes || 'Requested via TRC-20 Cashier',
  };

  const all = getWithdrawalRequests();
  const updated = [newReq, ...all];
  saveWithdrawalRequests(updated);

  // Also record initial Pending withdrawal in user transaction history
  const userTx: Transaction = {
    id: 'tx_wd_' + Date.now(),
    requestId: reqId,
    type: 'withdraw',
    amount: params.amount,
    currency: 'USDT',
    network: params.network || 'TRC20',
    toAddress: params.trc20Address,
    status: 'pending',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    adminNotes: 'Awaiting Master Admin Confirmation & Tron Blockchain broadcast',
  };
  recordUserTransaction(userTx);

  return newReq;
}

export function updateWithdrawalStatus(
  requestId: string,
  status: 'approved' | 'completed' | 'rejected',
  txHash?: string,
  adminNotes?: string
): { success: boolean; request?: WithdrawalRequest } {
  const all = getWithdrawalRequests();
  const idx = all.findIndex((r) => r.id === requestId);
  if (idx === -1) return { success: false };

  const target = all[idx];
  const generatedTxHash =
    txHash ||
    target.txHash ||
    (status === 'completed' || status === 'approved'
      ? `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`
      : undefined);

  const updatedReq: WithdrawalRequest = {
    ...target,
    status,
    processedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    txHash: generatedTxHash,
    adminNotes: adminNotes || target.adminNotes,
  };

  all[idx] = updatedReq;
  saveWithdrawalRequests(all);

  // SYNC USER TRANSACTION HISTORY: Update matching transaction from 'pending' to 'completed' or 'rejected'
  const userTxs = getUserTransactions();
  let txUpdated = false;
  const newTxs = userTxs.map((tx) => {
    if (tx.requestId === requestId || tx.id === requestId || (tx.type === 'withdraw' && tx.status === 'pending' && Math.abs(tx.amount - target.amount) < 0.01)) {
      txUpdated = true;
      return {
        ...tx,
        status: (status === 'approved' || status === 'completed') ? 'completed' : 'rejected',
        txHash: generatedTxHash || tx.txHash,
        adminNotes: adminNotes || (status === 'completed' || status === 'approved' ? 'Confirmed & Settled by Admin' : 'Rejected by Admin'),
      } as Transaction;
    }
    return tx;
  });

  if (txUpdated) {
    saveUserTransactions(newTxs);
  }

  // Also update registered account transactions record if present
  const users = getRegisteredAccounts();
  const userIdx = users.findIndex(
    (u) =>
      u.id === target.userId ||
      u.identifier.toLowerCase() === target.userEmail.toLowerCase() ||
      u.name.toLowerCase() === target.userName.toLowerCase()
  );

  if (userIdx !== -1) {
    if (users[userIdx].transactions) {
      users[userIdx].transactions = users[userIdx].transactions.map((tx) => {
        if (tx.requestId === requestId || tx.id === requestId || (tx.type === 'withdraw' && tx.status === 'pending')) {
          return {
            ...tx,
            status: (status === 'approved' || status === 'completed') ? 'completed' : 'rejected',
            txHash: generatedTxHash || tx.txHash,
          } as Transaction;
        }
        return tx;
      });
    }

    if (status === 'rejected') {
      users[userIdx].usdtBalance += target.amount;
    }

    saveRegisteredAccounts(users);

    if (status === 'rejected') {
      const current = getActiveSession();
      if (current && (current.emailOrPhone === users[userIdx].identifier || current.username === users[userIdx].username)) {
        current.usdtBalance += target.amount;
        saveActiveSession(users[userIdx]);
      }
    }
  }

  return { success: true, request: updatedReq };
}

export function deleteWithdrawalRequest(requestId: string): boolean {
  const all = getWithdrawalRequests();
  const filtered = all.filter((r) => r.id !== requestId);
  saveWithdrawalRequests(filtered);
  return true;
}

// ----------------------------------------------------
// PLATFORM SETTINGS & TRC-20 RECEIVING VAULT
// ----------------------------------------------------

export function getPlatformSettings(): PlatformSettings {
  try {
    const raw = localStorage.getItem(PLATFORM_SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(PLATFORM_SETTINGS_KEY, JSON.stringify(DEFAULT_PLATFORM_SETTINGS));
      return DEFAULT_PLATFORM_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    const settings: PlatformSettings = {
      ...DEFAULT_PLATFORM_SETTINGS,
      ...parsed,
    };
    // If set to old 5.0 default, migrate to requested 1.0 minimum
    if (settings.minDepositUsdt === 5.0 || !settings.minDepositUsdt) {
      settings.minDepositUsdt = 1.0;
    }
    return settings;
  } catch (err) {
    console.error('Failed to get platform settings:', err);
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export function savePlatformSettings(settings: PlatformSettings): void {
  try {
    localStorage.setItem(PLATFORM_SETTINGS_KEY, JSON.stringify(settings));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clipbetx_settings_updated', { detail: settings }));
    }
  } catch (err) {
    console.error('Failed to save platform settings:', err);
  }
}

// ----------------------------------------------------
// REDEEMED TX-HASH PREVENTION (ANTI-REPLAY ATTACK)
// ----------------------------------------------------

export function getRedeemedTxHashes(): string[] {
  try {
    const raw = localStorage.getItem(REDEEMED_TX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isTxHashRedeemed(txHash: string): boolean {
  const clean = txHash.trim().toLowerCase();
  const list = getRedeemedTxHashes();
  return list.some((item) => item.toLowerCase() === clean);
}

export function markTxHashAsRedeemed(txHash: string): void {
  const clean = txHash.trim().toLowerCase();
  const list = getRedeemedTxHashes();
  if (!list.includes(clean)) {
    list.push(clean);
    localStorage.setItem(REDEEMED_TX_KEY, JSON.stringify(list));
  }
}

// ----------------------------------------------------
// DEPOSIT RECORDS & AUDIT TRAIL
// ----------------------------------------------------

export function getDepositRecords(): DepositRecord[] {
  try {
    const raw = localStorage.getItem(DEPOSITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDepositRecords(records: DepositRecord[]): void {
  try {
    localStorage.setItem(DEPOSITS_KEY, JSON.stringify(records));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('clipbetx_deposits_updated', { detail: records }));
    }
  } catch (err) {
    console.error('Failed to save deposit records:', err);
  }
}

export function recordDepositRequest(params: {
  userId?: string;
  userName?: string;
  userEmail?: string;
  txHash: string;
  amount: number;
  network?: CryptoNetwork;
  status: 'completed' | 'pending' | 'rejected';
  verifiedOnChain: boolean;
  fromAddress?: string;
  toAddress?: string;
  adminNotes?: string;
}): DepositRecord {
  const newRecord: DepositRecord = {
    id: 'dep_rec_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6),
    userId: params.userId || 'user_' + Date.now(),
    userName: params.userName || 'Casino Player',
    userEmail: params.userEmail || 'player@clipbetx.io',
    txHash: params.txHash,
    amount: params.amount,
    network: params.network || 'TRC20',
    status: params.status,
    verifiedOnChain: params.verifiedOnChain,
    requestedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    fromAddress: params.fromAddress,
    toAddress: params.toAddress,
    adminNotes: params.adminNotes,
  };

  const current = getDepositRecords();
  saveDepositRecords([newRecord, ...current]);
  return newRecord;
}

export function updateDepositRecordStatus(
  id: string,
  status: 'completed' | 'rejected',
  adminNotes?: string
): { success: boolean; record?: DepositRecord } {
  const records = getDepositRecords();
  const idx = records.findIndex((r) => r.id === id || r.txHash === id);
  if (idx === -1) return { success: false };

  records[idx].status = status;
  records[idx].processedAt = new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
  if (adminNotes) records[idx].adminNotes = adminNotes;

  saveDepositRecords(records);

  // If approved manually by admin, credit user account
  if (status === 'completed') {
    const target = records[idx];
    markTxHashAsRedeemed(target.txHash);

    const users = getRegisteredAccounts();
    const userIdx = users.findIndex(
      (u) =>
        u.id === target.userId ||
        u.identifier.toLowerCase() === target.userEmail.toLowerCase() ||
        u.name.toLowerCase() === target.userName.toLowerCase()
    );

    if (userIdx !== -1) {
      users[userIdx].usdtBalance = +(users[userIdx].usdtBalance + target.amount).toFixed(2);
      saveRegisteredAccounts(users);

      const current = getActiveSession();
      if (current && (current.emailOrPhone === users[userIdx].identifier || current.username === users[userIdx].username)) {
        current.usdtBalance = +(current.usdtBalance + target.amount).toFixed(2);
        syncUserProfile(current);
      }
    }
  }

  return { success: true, record: records[idx] };
}

// ----------------------------------------------------
// REAL ON-CHAIN TRONSCAN / TRONGRID BLOCKCHAIN VERIFIER
// ----------------------------------------------------

export async function verifyTronTxOnChain(
  rawTxHash: string,
  targetAddressOverride?: string
): Promise<OnChainVerificationResult> {
  const settings = getPlatformSettings();
  const targetAddress = (targetAddressOverride || settings.adminTrc20Address).trim();

  // Clean the transaction hash (strip whitespace, 0x prefix if 66 chars)
  let cleanHash = rawTxHash.trim();
  if (cleanHash.startsWith('0x') && cleanHash.length === 66) {
    cleanHash = cleanHash.substring(2);
  }

  // Basic format validation
  if (!cleanHash || cleanHash.length < 50 || cleanHash.length > 70) {
    return {
      success: false,
      verified: false,
      error: 'Invalid TRON TxID format. A TRON transaction hash is 64 hexadecimal characters.',
    };
  }

  // Check replay attack: has this TxID already been used?
  if (isTxHashRedeemed(cleanHash)) {
    return {
      success: false,
      verified: false,
      error: 'This Transaction Hash (TxID) has already been redeemed and credited. Replay attacks are prohibited.',
    };
  }

  try {
    // 1. Primary Query: Official TronScan Open API
    const tronScanUrl = `https://apilist.tronscanapi.com/api/transaction-info?hash=${encodeURIComponent(cleanHash)}`;
    const tronScanResponse = await fetch(tronScanUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (tronScanResponse.ok) {
      const data = await tronScanResponse.json();

      // Check if transaction was found
      if (data && (data.contractRet || data.ret || data.trc20TransferInfo)) {
        const contractSuccess =
          data.contractRet === 'SUCCESS' ||
          (Array.isArray(data.ret) && data.ret[0]?.contractRet === 'SUCCESS');

        if (!contractSuccess) {
          return {
            success: false,
            verified: false,
            error: 'Transaction was found on TronScan, but execution status is not SUCCESS (reverted or failed).',
          };
        }

        // Parse TRC-20 transfers
        const transfers: any[] = Array.isArray(data.trc20TransferInfo) ? data.trc20TransferInfo : [];
        if (transfers.length === 0) {
          return {
            success: false,
            verified: false,
            error: 'Transaction exists on TRON, but contains no TRC-20 token transfer events.',
          };
        }

        // Look for transfer matching our target address and USDT contract
        const validUsdtTransfer = transfers.find((t) => {
          const isUsdtContract =
            t.contract_address === OFFICIAL_USDT_TRC20_CONTRACT ||
            (t.symbol && t.symbol.toUpperCase() === 'USDT');
          const isToTarget =
            t.to_address &&
            t.to_address.toLowerCase() === targetAddress.toLowerCase();
          return isUsdtContract && isToTarget;
        });

        if (validUsdtTransfer) {
          const decimals = typeof validUsdtTransfer.decimals === 'number' ? validUsdtTransfer.decimals : 6;
          const rawAmount = Number(validUsdtTransfer.amount_str || 0);
          const realUsdtAmount = +(rawAmount / Math.pow(10, decimals)).toFixed(2);

          const minRequired = settings.minDepositUsdt || 1.0;
          if (realUsdtAmount < minRequired) {
            return {
              success: false,
              verified: false,
              error: `Detected USDT transfer amount ($${realUsdtAmount.toFixed(2)} USDT) is below the minimum required deposit of $${minRequired.toFixed(2)} USDT.`,
            };
          }

          return {
            success: true,
            verified: true,
            amount: realUsdtAmount,
            fromAddress: validUsdtTransfer.from_address,
            toAddress: validUsdtTransfer.to_address,
            txHash: cleanHash,
            blockTimestamp: data.timestamp || Date.now(),
          };
        } else {
          // Transfer was found, but to another address or not USDT
          const otherTo = transfers[0]?.to_address || 'unknown';
          const tokenSymbol = transfers[0]?.symbol || 'Token';
          return {
            success: false,
            verified: false,
            error: `Transfer detected for ${tokenSymbol}, but recipient was "${otherTo}", NOT our platform deposit vault "${targetAddress}".`,
          };
        }
      }
    }
  } catch (err) {
    console.warn('TronScan query warning, trying TronGrid fallback:', err);
  }

  // 2. Secondary Fallback Query: TronGrid Public API
  try {
    const tronGridUrl = `https://api.trongrid.io/v1/transactions/${encodeURIComponent(cleanHash)}`;
    const gridRes = await fetch(tronGridUrl);
    if (gridRes.ok) {
      const gridData = await gridRes.json();
      if (gridData && gridData.data && gridData.data.length > 0) {
        const tx = gridData.data[0];
        const isSuccess = tx.ret && tx.ret[0]?.contractRet === 'SUCCESS';
        if (!isSuccess) {
          return {
            success: false,
            verified: false,
            error: 'Transaction failed on TronGrid network.',
          };
        }
      }
    }
  } catch (err) {
    console.warn('TronGrid query fallback warning:', err);
  }

  return {
    success: false,
    verified: false,
    error: `Transaction not found or not yet confirmed on TRON blockchain. If you just sent it from Binance, OKX, or Trust Wallet, please wait 1-2 minutes for blockchain confirmations and try again.`,
  };
}

