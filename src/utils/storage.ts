import { RegisteredAccount, UserProfile, Transaction, WithdrawalRequest, AdminSession, CryptoNetwork } from '../types';

const USERS_DB_KEY = 'clipbetx_users_database_v2';
const ACTIVE_SESSION_KEY = 'clipbetx_active_session_v2';
const WITHDRAWALS_KEY = 'clipbetx_withdrawals_queue_v1';
const ADMIN_SESSION_KEY = 'clipbetx_admin_secure_session_v1';
const TRANSACTIONS_KEY = 'clipbetx_transactions_history_v3';

// Strict Admin Credentials
export const ADMIN_CREDENTIALS = {
  email: 'clipxbet@gmail.com',
  password: 'AI12XCLIP',
  role: 'super_admin' as const,
};

const DEFAULT_TRC20_ADDRESS = 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H';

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

// ----------------------------------------------------
// ADMIN AUTHENTICATION & SECURE ACCESS
// ----------------------------------------------------

export function verifyAdminCredentials(
  identifier: string,
  pass: string
): { success: boolean; error?: string; session?: AdminSession } {
  const cleanEmail = identifier.trim().toLowerCase();
  const cleanPass = pass.trim();

  if (
    cleanEmail === ADMIN_CREDENTIALS.email.toLowerCase() &&
    cleanPass === ADMIN_CREDENTIALS.password
  ) {
    const adminSession: AdminSession = {
      isAuthenticated: true,
      adminEmail: ADMIN_CREDENTIALS.email,
      role: 'super_admin',
      token: 'admin_tok_' + Math.random().toString(36).substring(2) + '_' + Date.now(),
      loginTime: new Date().toISOString(),
    };
    saveAdminSession(adminSession);
    return { success: true, session: adminSession };
  }

  return {
    success: false,
    error: 'Invalid Admin credentials! Only authorized super-admin can sign in.',
  };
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
    if (parsed && parsed.isAuthenticated && parsed.adminEmail === ADMIN_CREDENTIALS.email) {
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

export const DEFAULT_INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_seed_1',
    type: 'deposit',
    amount: 100.0,
    currency: 'USDT',
    network: 'TRC20',
    status: 'completed',
    timestamp: 'Today',
    txHash: '0x3a9b91c28f1104e7b889a77bc9910eaf381274619bfa11d0879c2331bfa82910c',
  },
];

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
    return parsed;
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
