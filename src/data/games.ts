import { GameItem } from '../types';

export const POPULAR_GAMES: GameItem[] = [
  {
    id: 'aviator',
    title: 'Aviator',
    subtitle: 'Hard • बेट Rs.50',
    category: 'slots',
    icon: '✈️',
    badge: 'Hard Mode',
    rtp: '97.0%',
    multiplier: 'Dynamic',
    playersCount: '8.5k',
    accentColor: 'from-rose-600/30 to-amber-500/20',
    minBet: 50,
    isHardMode: true
  },
  {
    id: 'chicken-road',
    title: 'Chicken Road',
    subtitle: 'Hard • बेट Rs.30',
    category: 'slots',
    icon: '🐔',
    badge: 'Hard Mode',
    rtp: '96.5%',
    multiplier: 'x5.0',
    playersCount: '6.2k',
    accentColor: 'from-amber-600/30 to-yellow-500/20',
    minBet: 30,
    isHardMode: true
  },
  {
    id: 'lucky-dice',
    title: 'Lucky Dice',
    subtitle: 'Hard • बेट Rs.40',
    category: 'live',
    icon: '🎲',
    badge: 'Hard Mode',
    rtp: '95.8%',
    multiplier: 'x3.0',
    playersCount: '4.7k',
    accentColor: 'from-purple-600/30 to-indigo-500/20',
    minBet: 40,
    isHardMode: true
  },
  {
    id: 'fortune-tiger',
    title: 'Fortune Tiger',
    subtitle: 'Hard • बेट Rs.50',
    category: 'slots',
    icon: '🐯',
    badge: 'Hard Mode',
    rtp: '96.8%',
    multiplier: 'x6.0',
    playersCount: '9.1k',
    accentColor: 'from-orange-600/30 to-amber-500/20',
    minBet: 50,
    isHardMode: true
  },
  {
    id: 'lucky-card',
    title: 'Lucky Card',
    subtitle: 'Hard • बेट Rs.60',
    category: 'cards',
    icon: '🃏',
    badge: 'Hard Mode',
    rtp: '94.5%',
    multiplier: 'x2.5',
    playersCount: '3.9k',
    accentColor: 'from-red-600/30 to-rose-500/20',
    minBet: 60,
    isHardMode: true
  },
  {
    id: 'crazy-time',
    title: 'Crazy Time',
    subtitle: 'लाइभ क्यासिनो Show',
    category: 'live',
    icon: '💎',
    badge: 'लाइभ',
    rtp: '96.08%',
    multiplier: 'x20000',
    playersCount: '3.8k',
    accentColor: 'from-pink-600/30 to-purple-500/20',
    minBet: 50
  },
  {
    id: 'sports-bet',
    title: 'स्पोर्ट्स पेनाल्टी',
    subtitle: 'फुटबल • क्रिकेट • टेनिस',
    category: 'sports',
    icon: '⚽',
    badge: 'लाइभ ओड्स',
    rtp: '97.2%',
    multiplier: 'Dynamic',
    playersCount: '5.2k',
    accentColor: 'from-emerald-600/30 to-teal-500/20',
    minBet: 20
  },
  {
    id: 'teen-patti',
    title: 'Teen Patti',
    subtitle: 'क्लासिक कार्ड गेम',
    category: 'cards',
    icon: '♠️',
    badge: 'नेपाली फेभरेट',
    rtp: '98.1%',
    multiplier: 'x500',
    playersCount: '2.1k',
    accentColor: 'from-red-600/30 to-orange-500/20',
    minBet: 25
  },
  {
    id: 'dragon-hatch',
    title: 'Dragon Hatch',
    subtitle: 'स्लट • क्यास्केड गेम',
    category: 'slots',
    icon: '🐉',
    badge: 'ज्याकपोट',
    rtp: '96.83%',
    multiplier: 'x15000',
    playersCount: '980',
    accentColor: 'from-cyan-600/30 to-blue-500/20',
    minBet: 15
  },
  {
    id: 'mega-wheel',
    title: 'Mega Wheel',
    subtitle: 'लाइभ व्हिल स्पिनल',
    category: 'live',
    icon: '🎡',
    badge: 'लाइभ शो',
    rtp: '96.5%',
    multiplier: 'x500',
    playersCount: '1.9k',
    accentColor: 'from-indigo-600/30 to-violet-500/20',
    minBet: 50
  }
];

export const FEATURES_DATA = [
  {
    icon: '🎰',
    title: 'हजारौं खेल',
    description: 'स्लट, लाइभ, टेबल र इन्स्ट्यान्ट गेम'
  },
  {
    icon: '⚡',
    title: 'छिटो निकासी',
    description: '५ मिनेटभित्र सुरक्षित पैसा प्रक्रिया'
  },
  {
    icon: '🔒',
    title: 'सुरक्षित प्रणाली',
    description: '२५६-बिट इन्क्रिप्सन र उच्च सुरक्षा'
  },
  {
    icon: '🎁',
    title: 'स्वागत बोनस',
    description: 'नयाँ दर्तामा १००% सम्म अतिरिक्त ब्यालेन्स'
  }
];

export const PAYMENT_METHODS = [
  { name: 'eSewa', icon: '🟢', label: 'ई-सेवा' },
  { name: 'Khalti', icon: '🟣', label: 'खल्ती' },
  { name: 'IME Pay', icon: '🔴', label: 'आईएमई पे' },
  { name: 'ConnectIPS', icon: '🔵', label: 'कनेक्ट आईपिएस' },
  { name: 'Fonepay', icon: '🟡', label: 'फोनपे' }
];
