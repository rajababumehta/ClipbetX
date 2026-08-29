import React from 'react';
import { AuthMode, UserProfile } from '../types';
import { Plus, User, LogOut, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  user: UserProfile;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
  onOpenBonus: () => void;
  onOpenDeposit: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onOpenBonus,
  onOpenDeposit,
  onOpenProfile,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-gray-800 px-3 sm:px-6 py-2.5 flex justify-between items-center max-w-7xl mx-auto">
      {/* Brand Logo */}
      <div 
        id="app-header-logo"
        className="flex items-center gap-2.5 cursor-pointer select-none"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00e5ff] to-[#00b8d4] flex items-center justify-center text-[#001018] font-black text-lg shadow-[0_0_15px_rgba(0,229,255,0.3)]">
          X
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-lg sm:text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] to-[#ffd700]">
              clipbetX
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-red-500/20 text-red-400 font-bold border border-red-500/30">
              Hard Mode
            </span>
          </div>
          <span className="text-[9px] text-gray-400 -mt-0.5 font-medium">
            नेपाल गेम प्लेटफर्म (Demo)
          </span>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Wallet Balance Display */}
        <div className="flex items-center gap-1.5 bg-[#161618] border border-gray-800 rounded-full pl-3 pr-1 py-1 shadow-sm">
          <span className="text-xs">💰</span>
          <span className="text-xs sm:text-sm font-bold text-[#ffd700]">
            {user.demoBalance.toLocaleString()}
          </span>
          <button
            onClick={onOpenDeposit}
            title="डेमो डिपोजिट गर्नुहोस्"
            className="w-6 h-6 rounded-full bg-[#00e5ff] text-[#001018] font-black flex items-center justify-center text-sm shadow-[0_0_10px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all ml-1"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>

        {user.isLoggedIn ? (
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenProfile}
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-[#1A1A1C] border border-gray-800 text-gray-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span className="hidden sm:inline truncate max-w-[80px]">
                {user.name?.split(' ')[0]}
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
              लगइन
            </button>
            <button
              id="header-register-btn"
              onClick={() => onOpenAuth('register')}
              className="px-3 sm:px-4 py-1.5 text-xs font-bold bg-[#00e5ff] text-[#001018] rounded-full shadow-[0_0_12px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              दर्ता
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
