export type GameCategory = 'all' | 'crypto' | 'slots' | 'live' | 'sports' | 'cards' | 'hard';

export interface GameItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'slots' | 'live' | 'sports' | 'cards' | 'crypto';
  icon: string;
  badge?: string;
  rtp?: string;
  multiplier?: string;
  playersCount?: string;
  accentColor: string;
  minBetUsdt: number;
  maxBetUsdt?: number;
  isHardMode?: boolean;
  provablyFair?: boolean;
}

export type AuthMode = 'login' | 'register';

export type NavTab = 'home' | 'games' | 'wallet' | 'bonus' | 'compliance' | 'profile' | 'download';

export type CryptoNetwork = 'TRC20' | 'BEP20' | 'ERC20' | 'POLYGON' | 'SOL';

export interface CryptoDepositDetails {
  currency: string;
  network: CryptoNetwork;
  address: string;
  qrCodeUrl?: string;
  minDeposit: number;
  confirmationsNeeded: number;
  feePercent: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'bet_win' | 'bet_loss' | 'bonus';
  amount: number;
  currency: string;
  network?: CryptoNetwork;
  txHash?: string;
  toAddress?: string;
  status: 'completed' | 'pending' | 'failed' | 'rejected';
  timestamp: string;
  gameTitle?: string;
  adminNotes?: string;
  requestId?: string;
}

export type AuthProvider = 'email' | 'google' | 'telegram' | 'demo';

export interface GoogleUserProfile {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  givenName?: string;
  familyName?: string;
}

export interface UserProfile {
  id?: string;
  isLoggedIn: boolean;
  emailOrPhone?: string;
  username?: string;
  name?: string;
  usdtBalance: number;
  vipLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  vipProgress: number; // 0-100%
  trc20Address?: string;
  bonusClaimed: boolean;
  kycStatus: 'Verified (Global Tier 1)' | 'Unverified';
  countryCode: string;
  countryName: string;
  isAllowedJurisdiction: boolean;
  createdAt?: string;
  isAdmin?: boolean;
  authProvider?: AuthProvider;
  avatarUrl?: string;
  picture?: string;
  email?: string;
  // Google Auth Fields
  googleId?: string;
  googleEmail?: string;
  googlePhotoUrl?: string;
  // Telegram Mini App Fields
  telegramId?: number | string;
  telegramUsername?: string;
  telegramPhotoUrl?: string;
  isTelegramUser?: boolean;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  network: CryptoNetwork;
  trc20Address: string;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  requestedAt: string;
  processedAt?: string;
  txHash?: string;
  adminNotes?: string;
}

export interface AdminSession {
  isAuthenticated: boolean;
  adminEmail: string;
  role: 'super_admin';
  token: string;
  loginTime: string;
}

export interface RegisteredAccount {
  id: string;
  identifier: string; // email or username or phone or telegram_id
  username: string;
  password: string; // stored for local account authentication
  name: string;
  usdtBalance: number;
  vipLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  vipProgress: number;
  trc20Address: string;
  bonusClaimed: boolean;
  kycStatus: 'Verified (Global Tier 1)' | 'Unverified';
  countryCode: string;
  countryName: string;
  isAllowedJurisdiction: boolean;
  createdAt: string;
  transactions?: Transaction[];
  authProvider?: AuthProvider;
  avatarUrl?: string;
  // Google Auth Fields
  googleId?: string;
  googleEmail?: string;
  googlePhotoUrl?: string;
  // Telegram Mini App Fields
  telegramId?: number | string;
  telegramUsername?: string;
  telegramPhotoUrl?: string;
  isTelegramUser?: boolean;
}

export interface DepositRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  txHash: string;
  amount: number;
  network: CryptoNetwork;
  status: 'completed' | 'pending' | 'rejected';
  verifiedOnChain: boolean;
  requestedAt: string;
  processedAt?: string;
  fromAddress?: string;
  toAddress?: string;
  adminNotes?: string;
}

export interface PlatformSettings {
  adminTrc20Address: string;
  minDepositUsdt: number;
  minWithdrawUsdt: number;
  autoApproveOnChainDeposit: boolean;
  allowSimulatedDeposit: boolean;
}

export interface OnChainVerificationResult {
  success: boolean;
  verified: boolean;
  amount?: number;
  fromAddress?: string;
  toAddress?: string;
  txHash?: string;
  error?: string;
  blockTimestamp?: number;
}

