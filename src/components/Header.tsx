import React, { useState, useRef, useEffect } from 'react';
import { AuthMode, UserProfile } from '../types';
import { User, ShieldCheck, LogOut, ChevronDown } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { GoogleAuthButton, GoogleGIcon } from './GoogleAuthButton';

interface HeaderProps {
  user: UserProfile;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
  onNavigateHome?: () => void;
  onOpenBonus: () => void;
  onOpenDeposit: () => void;
  onOpenProfile: () => void;
  onOpenCompliance: () => void;
  onOpenAdmin?: () => void;
  isAdmin?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  onNavigateHome,
  onOpenAdmin,
  isAdmin,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isUserAdmin = isAdmin || user.isAdmin || user.emailOrPhone?.toLowerCase() === 'clipxbet@gmail.com';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 py-2.5 flex justify-between items-center max-w-7xl mx-auto bg-[#0A0A0B]/90 backdrop-blur-md border-b border-gray-800/80">
      {/* Brand Title: clipXbet aviator ✈️ */}
      <div
        id="header-brand-title"
        onClick={() => {
          if (onNavigateHome) {
            onNavigateHome();
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        className="flex items-center gap-1.5 cursor-pointer select-none active:scale-95 transition-transform"
      >
        <span className="text-base sm:text-lg font-black tracking-tight flex items-center gap-1.5">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">
            clipXbet
          </span>
          <span className="text-white font-bold">
            aviator
          </span>
          <span className="text-base sm:text-lg leading-none inline-block">
            ✈️
          </span>
        </span>
      </div>

      {/* Right Header Navigation & User Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* PWA In-App Install Action */}
        <PWAInstallButton variant="header" />

        {/* Admin Panel Launcher Button if Super Admin */}
        {isUserAdmin && onOpenAdmin && (
          <button
            onClick={onOpenAdmin}
            id="header-admin-panel-btn"
            title="Open Super Admin Panel"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-[#00e5ff]/20 hover:from-emerald-500/30 hover:to-[#00e5ff]/30 border border-emerald-500/50 text-emerald-300 text-xs font-black shadow-[0_0_15px_rgba(16,185,129,0.3)] active:scale-95 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Admin Panel</span>
          </button>
        )}

        {/* PROMINENT "Sign Up with Google" & "Sign In" Buttons for Guests */}
        {!user.isLoggedIn ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              id="header-login-btn"
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-gray-300 hover:text-white hover:bg-gray-800/80 border border-transparent hover:border-gray-700 transition-all cursor-pointer"
            >
              Sign In
            </button>
            <button
              id="header-google-signup-btn"
              type="button"
              onClick={() => onOpenAuth('register')}
              className="group relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white hover:bg-gray-100 active:bg-gray-200 border border-[#dadce0] text-[#3c4043] font-bold text-xs sm:text-sm shadow-[0_1px_3px_rgba(0,0,0,0.18),0_1px_2px_rgba(0,0,0,0.24)] hover:shadow-[0_3px_10px_rgba(255,255,255,0.25)] active:scale-95 transition-all cursor-pointer select-none shrink-0"
            >
              <GoogleGIcon className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" />
              <span className="hidden sm:inline">Sign up with Google</span>
              <span className="sm:hidden">Sign Up</span>
            </button>
          </div>
        ) : (
          /* LOGGED IN USER: Profile Picture + Name with Interactive Dropdown (Requirement 3) */
          <div className="relative" ref={dropdownRef}>
            <button
              id="header-user-dropdown-btn"
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              title={`${user.name || 'User'} (${user.googleEmail || user.emailOrPhone})`}
              className="flex items-center gap-2 sm:gap-2.5 pl-1 sm:pl-1.5 pr-2 sm:pr-3 py-1 sm:py-1 rounded-full bg-[#141416]/95 hover:bg-[#1f1f23] border border-gray-700/80 hover:border-blue-500/50 transition-all cursor-pointer shadow-sm active:scale-95 group"
            >
              {/* Profile Picture with Online/VIP Glow */}
              <div className="relative w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full overflow-hidden border-2 border-blue-500/60 shadow-sm shrink-0">
                {user.googlePhotoUrl || user.avatarUrl ? (
                  <img
                    src={user.googlePhotoUrl || user.avatarUrl}
                    alt={user.name || 'User Profile Picture'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#4285F4] to-[#34A853] text-white font-bold text-xs flex items-center justify-center">
                    {user.name?.charAt(0).toUpperCase() || 'G'}
                  </div>
                )}
                {/* Mini Google Verified badge on avatar corner */}
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center shadow-xs">
                  <GoogleGIcon className="w-2.5 h-2.5" />
                </div>
              </div>

              {/* User Name in Header (Requirement 3) */}
              <div className="text-left max-w-[90px] sm:max-w-[140px]">
                <span className="block text-xs sm:text-sm font-bold text-white truncate leading-tight group-hover:text-blue-400 transition-colors">
                  {user.name || 'User'}
                </span>
                <span className="hidden sm:block text-[10px] text-gray-400 font-mono leading-none truncate">
                  {user.googleEmail || user.emailOrPhone || 'Google Account'}
                </span>
              </div>

              {/* Dropdown Chevron Indicator */}
              <ChevronDown
                className={`w-3.5 h-3.5 text-gray-400 group-hover:text-white transition-transform duration-200 shrink-0 ${
                  dropdownOpen ? 'rotate-180 text-blue-400' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu with Options: Profile, Logout (Requirement 3) */}
            {dropdownOpen && (
              <div
                id="header-profile-dropdown"
                className="absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-2xl bg-[#161619] border border-gray-700/90 shadow-[0_15px_50px_rgba(0,0,0,0.9)] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 backdrop-blur-xl"
              >
                {/* User Info Header Preview */}
                <div className="p-3 rounded-xl bg-[#101012] border border-gray-800 mb-1.5">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-blue-500/50 shrink-0">
                      {user.googlePhotoUrl || user.avatarUrl ? (
                        <img
                          src={user.googlePhotoUrl || user.avatarUrl}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-[#4285F4] to-[#34A853] text-white font-bold flex items-center justify-center">
                          {user.name?.charAt(0).toUpperCase() || 'G'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white truncate">{user.name}</div>
                      <div className="text-[11px] text-gray-400 font-mono truncate">
                        {user.googleEmail || user.emailOrPhone}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-gray-800">
                    <span className="flex items-center gap-1 text-blue-400 font-semibold">
                      <GoogleGIcon className="w-3 h-3" />
                      <span>Google Account</span>
                    </span>
                    <span className="text-emerald-400 font-bold font-mono">
                      ₮{user.usdtBalance.toFixed(2)} USDT
                    </span>
                  </div>
                </div>

                {/* Option 1: Profile (Requirement 3) */}
                <button
                  id="dropdown-option-profile"
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenProfile();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold text-gray-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#00e5ff]" />
                  <div className="flex-1">
                    <span className="block">Profile & Wallet</span>
                    <span className="block text-[10px] text-gray-400 font-normal">View VIP rank & TRC-20 balance</span>
                  </div>
                </button>

                {/* Option (Admin Panel if Super Admin) */}
                {isUserAdmin && onOpenAdmin && (
                  <button
                    id="dropdown-option-admin"
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenAdmin();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <div className="flex-1">
                      <span className="block">Super Admin Panel</span>
                      <span className="block text-[10px] text-emerald-500/80 font-normal">Manage payouts & system</span>
                    </div>
                  </button>
                )}

                <div className="my-1 border-t border-gray-800" />

                {/* Option 2: Logout (Requirement 3) */}
                <button
                  id="dropdown-option-logout"
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-red-400" />
                  <div className="flex-1">
                    <span className="block">Logout</span>
                    <span className="block text-[10px] text-red-400/70 font-normal">Sign out safely on this device</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};


