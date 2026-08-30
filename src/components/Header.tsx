import React from 'react';
import { AuthMode, UserProfile } from '../types';
import { Plus, User, Globe, ShieldCheck, Zap, Send } from 'lucide-react';

interface HeaderProps {
  user: UserProfile;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
  onNavigateHome?: () => void;
  onOpenBonus: () => void;
  onOpenDeposit: () => void;
  onOpenProfile: () => void;
  onOpenCompliance: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onNavigateHome,
  onOpenBonus,
  onOpenDeposit,
  onOpenProfile,
  onOpenCompliance,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-gray-800 px-3 sm:px-6 py-2.5 flex justify-between items-center max-w-7xl mx-auto">
      {/* Brand Logo & Global License Tag */}
      <div 
        id="app-header-logo"
        className="flex items-center gap-2.5 cursor-pointer select-none"
        onClick={() => {
          if (onNavigateHome) {
            onNavigateHome();
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00e5ff] to-[#10b981] flex items-center justify-center text-[#001018] font-black text-lg shadow-[0_0_15px_rgba(0,229,255,0.3)]">
          X
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-lg sm:text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">
              clipbetX
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30 flex items-center gap-0.5">
              <Zap className="w-2.5 h-2.5 text-emerald-400" />
              <span>USDT TRC20</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 -mt-0.5">
            <span className="text-[9px] text-gray-400 font-medium">
              Aviator Crypto Crash Arena
            </span>
            <span className="text-[8px] px-1 rounded bg-gray-800 text-gray-300 border border-gray-700">
              18+
            </span>
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Compliance / Country Info Button */}
        <button
          onClick={onOpenCompliance}
          title="International Licensing & Allowed Jurisdictions"
          className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161618] border border-gray-800 text-gray-300 hover:border-gray-700 hover:text-white text-xs font-semibold transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-[#00e5ff]" />
          <span>Curacao #8048</span>
        </button>

        {/* USDT Wallet Balance Display & Instant Deposit */}
        <div className="flex items-center gap-1.5 bg-[#161618] border border-emerald-500/30 rounded-full pl-3 pr-1 py-1 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
          <span className="text-xs font-black text-emerald-400">₮</span>
          <span className="text-xs sm:text-sm font-black text-white">
            ${user.usdtBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-[10px] text-emerald-400 font-bold hidden sm:inline">
            USDT
          </span>
          <button
            onClick={onOpenDeposit}
            title="Deposit USDT TRC20"
            className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] font-black flex items-center gap-1 text-xs shadow-[0_0_10px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all ml-1"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span className="hidden sm:inline">Deposit</span>
          </button>
        </div>

        {user.isLoggedIn ? (
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenProfile}
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-[#1A1A1C] border border-gray-800 text-gray-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {user.isTelegramUser ? (
                <div className="w-4 h-4 rounded-full bg-[#2AABEE]/20 flex items-center justify-center text-[#2AABEE]">
                  <Send className="w-2.5 h-2.5 fill-[#2AABEE]" />
                </div>
              ) : (
                <User className="w-3.5 h-3.5 text-[#00e5ff]" />
              )}
              <span className="hidden sm:inline truncate max-w-[80px]">
                {user.telegramUsername ? `@${user.telegramUsername}` : user.name || 'VIP Player'}
              </span>
              <span className="text-[9px] px-1 rounded bg-[#ffd700]/20 text-[#ffd700] font-bold">
                {user.vipLevel}
              </span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              id="header-login-btn"
              onClick={() => onOpenAuth('login')}
              className="px-3 sm:px-4 py-1.5 text-xs font-bold border border-gray-700 rounded-full text-gray-200 hover:bg-gray-800 transition-colors"
            >
              Login
            </button>
            <button
              id="header-register-btn"
              onClick={() => onOpenAuth('register')}
              className="px-3 sm:px-4 py-1.5 text-xs font-bold bg-[#00e5ff] text-[#001018] rounded-full shadow-[0_0_12px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
