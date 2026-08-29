export type GameCategory = 'all' | 'slots' | 'live' | 'sports' | 'cards' | 'hard';

export interface GameItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'slots' | 'live' | 'sports' | 'cards';
  icon: string;
  badge?: string;
  rtp?: string;
  multiplier?: string;
  playersCount?: string;
  accentColor: string;
  minBet?: number;
  isHardMode?: boolean;
}

export type AuthMode = 'login' | 'register';

export type NavTab = 'home' | 'games' | 'wallet' | 'bonus' | 'profile' | 'download';

export interface UserProfile {
  isLoggedIn: boolean;
  phone?: string;
  name?: string;
  demoBalance: number;
  bonusClaimed: boolean;
}
