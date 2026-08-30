import React, { useState, useEffect } from 'react';
import { Trophy, Flame, TrendingUp, Sparkles, Clock, Crown, Zap, ShieldCheck } from 'lucide-react';

export interface WinnerRecord {
  id: string;
  username: string;
  avatar: string;
  betAmount: number;
  multiplier: number;
  payout: number;
  timeAgo: string;
  currency: string;
  isLegendary?: boolean;
}

const INITIAL_BIG_WINS: WinnerRecord[] = [
  {
    id: 'w-1',
    username: 'CryptoWhale_0x89',
    avatar: '🐋',
    betAmount: 250,
    multiplier: 84.50,
    payout: 21125.00,
    timeAgo: '1m ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'w-2',
    username: 'Tron_Viper',
    avatar: '⚡',
    betAmount: 100,
    multiplier: 42.10,
    payout: 4210.00,
    timeAgo: '3m ago',
    currency: 'USDT',
  },
  {
    id: 'w-3',
    username: 'SkyKing_99',
    avatar: '👑',
    betAmount: 50,
    multiplier: 128.40,
    payout: 6420.00,
    timeAgo: '7m ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'w-4',
    username: 'MoonWalker_TRX',
    avatar: '🌙',
    betAmount: 500,
    multiplier: 18.25,
    payout: 9125.00,
    timeAgo: '11m ago',
    currency: 'USDT',
  },
  {
    id: 'w-5',
    username: 'Satoshi_Pilot',
    avatar: '🚀',
    betAmount: 80,
    multiplier: 65.00,
    payout: 5200.00,
    timeAgo: '14m ago',
    currency: 'USDT',
  },
  {
    id: 'w-6',
    username: 'ApexPredator',
    avatar: '🦅',
    betAmount: 300,
    multiplier: 35.80,
    payout: 10740.00,
    timeAgo: '19m ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'w-7',
    username: 'GoldenAce',
    avatar: '🎯',
    betAmount: 40,
    multiplier: 210.00,
    payout: 8400.00,
    timeAgo: '26m ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'w-8',
    username: 'USDT_Maxi',
    avatar: '💎',
    betAmount: 150,
    multiplier: 29.40,
    payout: 4410.00,
    timeAgo: '32m ago',
    currency: 'USDT',
  },
];

const DAILY_TOP_WINS: WinnerRecord[] = [
  {
    id: 'd-1',
    username: 'SkyKing_99',
    avatar: '👑',
    betAmount: 100,
    multiplier: 340.50,
    payout: 34050.00,
    timeAgo: '2h ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'd-2',
    username: 'CryptoWhale_0x89',
    avatar: '🐋',
    betAmount: 250,
    multiplier: 84.50,
    payout: 21125.00,
    timeAgo: '1m ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'd-3',
    username: 'MatrixRunner',
    avatar: '🕶️',
    betAmount: 150,
    multiplier: 112.00,
    payout: 16800.00,
    timeAgo: '4h ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'd-4',
    username: 'ApexPredator',
    avatar: '🦅',
    betAmount: 300,
    multiplier: 35.80,
    payout: 10740.00,
    timeAgo: '19m ago',
    currency: 'USDT',
  },
  {
    id: 'd-5',
    username: 'MoonWalker_TRX',
    avatar: '🌙',
    betAmount: 500,
    multiplier: 18.25,
    payout: 9125.00,
    timeAgo: '11m ago',
    currency: 'USDT',
  },
];

const ALL_TIME_LEGENDS: WinnerRecord[] = [
  {
    id: 'a-1',
    username: 'BinanceOracle',
    avatar: '🪙',
    betAmount: 500,
    multiplier: 850.00,
    payout: 425000.00,
    timeAgo: '3 days ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'a-2',
    username: 'TronOverlord',
    avatar: '🔥',
    betAmount: 400,
    multiplier: 480.00,
    payout: 192000.00,
    timeAgo: '1 week ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'a-3',
    username: 'SkyKing_99',
    avatar: '👑',
    betAmount: 200,
    multiplier: 620.00,
    payout: 124000.00,
    timeAgo: '2 weeks ago',
    currency: 'USDT',
    isLegendary: true,
  },
  {
    id: 'a-4',
    username: 'LuckyValkyrie',
    avatar: '✨',
    betAmount: 150,
    multiplier: 512.40,
    payout: 76860.00,
    timeAgo: '3 weeks ago',
    currency: 'USDT',
    isLegendary: true,
  },
];

export const TopWinners: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [activeTab, setActiveTab] = useState<'recent' | 'daily' | 'legends'>('recent');
  const [recentWins, setRecentWins] = useState<WinnerRecord[]>(INITIAL_BIG_WINS);

  // Periodically add new exciting big wins to the live stream
  useEffect(() => {
    const interval = setInterval(() => {
      const mockUsers = [
        { name: 'HyperPilot_' + Math.floor(Math.random() * 99), avatar: '🚀' },
        { name: 'TRC20_Baron', avatar: '💎' },
        { name: 'Phoenix_Ace', avatar: '🦅' },
        { name: 'VortexTrader', avatar: '🌀' },
        { name: 'SunPumpWhale', avatar: '☀️' },
        { name: 'NeonRider', avatar: '⚡' },
      ];
      const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
      const bet = [20, 50, 100, 150, 200, 300][Math.floor(Math.random() * 6)];
      const mult = +(15.0 + Math.random() * 65.0).toFixed(2);
      const payout = +(bet * mult).toFixed(2);

      const newWin: WinnerRecord = {
        id: `w-${Date.now()}`,
        username: randomUser.name,
        avatar: randomUser.avatar,
        betAmount: bet,
        multiplier: mult,
        payout: payout,
        timeAgo: 'Just now',
        currency: 'USDT',
        isLegendary: mult >= 50.0,
      };

      setRecentWins((prev) => [newWin, ...prev.slice(0, 15)]);
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const getActiveList = () => {
    if (activeTab === 'daily') return DAILY_TOP_WINS;
    if (activeTab === 'legends') return ALL_TIME_LEGENDS;
    return recentWins;
  };

  const list = getActiveList();

  return (
    <div className="rounded-3xl bg-[#111113] border border-gray-800 shadow-2xl p-4 sm:p-5 flex flex-col">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-black font-black shadow-[0_0_12px_rgba(245,158,11,0.4)]">
            <Trophy className="w-4 h-4 text-black" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
              <span>Aviator Top Winners</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 flex items-center gap-1">
                <Flame className="w-2.5 h-2.5 text-amber-400" />
                <span>Live Feed</span>
              </span>
            </h2>
            <p className="text-[11px] text-gray-400">
              Verified big multipliers and instant crypto payouts
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 bg-[#18181c] p-1 rounded-xl border border-gray-800 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('recent')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'recent'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>Recent Wins</span>
          </button>
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'daily'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Crown className="w-3 h-3" />
            <span>Daily Top</span>
          </button>
          <button
            onClick={() => setActiveTab('legends')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'legends'
                ? 'bg-gradient-to-r from-purple-500 to-rose-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>All-Time</span>
          </button>
        </div>
      </div>

      {/* Ticker / Fast Carousel of top 3 winners */}
      <div className="mb-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#071722] via-[#0b1c2b] to-[#071722] border border-cyan-500/20 p-2.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1 flex-shrink-0 mr-1 pl-1">
            <TrendingUp className="w-3 h-3 text-cyan-400" /> Hot Cashouts:
          </span>
          {list.slice(0, 5).map((win) => (
            <div
              key={win.id}
              className="flex items-center gap-2 bg-[#10202e] border border-cyan-500/30 rounded-xl px-3 py-1.5 flex-shrink-0 animate-fade-in"
            >
              <span className="text-sm">{win.avatar}</span>
              <span className="text-xs font-bold text-gray-200 truncate max-w-[90px]">
                {win.username}
              </span>
              <span className="text-xs font-mono font-black text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30">
                {win.multiplier.toFixed(2)}x
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">
                +${win.payout.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard Table / Cards */}
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1 no-scrollbar">
        {list.map((winner, index) => {
          const isTop3 = index < 3 && activeTab !== 'recent';
          return (
            <div
              key={winner.id}
              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                winner.isLegendary
                  ? 'bg-gradient-to-r from-amber-950/20 via-[#18181c] to-rose-950/20 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)]'
                  : 'bg-[#18181c] border-gray-800/80 hover:border-gray-700'
              }`}
            >
              {/* Left Player Info */}
              <div className="flex items-center gap-3 min-w-0">
                {/* Rank Badge */}
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
                    index === 0
                      ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                      : index === 1
                      ? 'bg-gray-300 text-black'
                      : index === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {index + 1}
                </div>

                <div className="text-xl flex-shrink-0">{winner.avatar}</div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-white truncate max-w-[120px] sm:max-w-[180px]">
                      {winner.username}
                    </span>
                    {winner.isLegendary && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30 uppercase">
                        Mega
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400">
                    <span>Bet: ${winner.betAmount} USDT</span>
                    <span>•</span>
                    <span className="text-gray-500">{winner.timeAgo}</span>
                  </div>
                </div>
              </div>

              {/* Right Multiplier and Win Amount */}
              <div className="text-right flex-shrink-0 flex items-center gap-3">
                <div className="hidden sm:block">
                  <span className="text-[10px] text-gray-400 block">Multiplier</span>
                  <span className="px-2 py-0.5 rounded-lg text-xs font-mono font-black bg-[#00e5ff]/20 text-[#00e5ff] border border-[#00e5ff]/30">
                    {winner.multiplier.toFixed(2)}x
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-gray-400 block sm:hidden">
                    {winner.multiplier.toFixed(2)}x
                  </span>
                  <span className="text-xs sm:text-sm font-mono font-black text-emerald-400 block">
                    +${winner.payout.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[9px] font-mono text-gray-500 flex items-center justify-end gap-1">
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                    <span>TRC-20 Paid</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
