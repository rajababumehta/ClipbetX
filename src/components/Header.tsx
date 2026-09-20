import React from 'react';
import { AuthMode, UserProfile } from '../types';
import { User, Send, ShieldCheck, Key } from 'lucide-react';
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
  onOpenProfile,
  onNavigateHome,
  onOpenAdmin,
  isAdmin,
}) => {
  const handleClickProfile = () => {
    if (user.isLoggedIn) {
      onOpenProfile();
    } else {
      onOpenAuth('login');
    }
  };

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

      {/* Right Header Navigation & Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Google Sign Up / Sign In Quick Button for Guests */}
        {!user.isLoggedIn && (
          <GoogleAuthButton
            variant="header"
            mode="register"
            onClick={() => onOpenAuth('register')}
          />
        )}

        {/* PWA In-App Install Action */}
        <PWAInstallButton variant="header" />

        {/* Admin Panel Launcher Button if Admin */}
        {isUserAdmin && onOpenAdmin && (
          <button
            onClick={onOpenAdmin}
            id="header-admin-panel-btn"
            title="Open Super Admin Panel"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-[#00e5ff]/20 hover:from-emerald-500/30 hover:to-[#00e5ff]/30 border border-emerald-500/50 text-emerald-300 text-xs font-black shadow-[0_0_15px_rgba(16,185,129,0.3)] active:scale-95 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Admin Panel</span>
          </button>
        )}

        {/* Profile Circle Icon */}
        <button
          id="header-profile-circle-btn"
          onClick={handleClickProfile}
          title={
            user.isLoggedIn
              ? user.authProvider === 'google'
                ? `Google: ${user.googleEmail || user.name}`
                : user.telegramUsername
                ? `@${user.telegramUsername}`
                : user.name || 'Profile'
              : 'Login / Profile'
          }
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#141416]/90 border-2 ${
            user.authProvider === 'google'
              ? 'border-blue-500/60 hover:border-blue-400'
              : 'border-emerald-500/40 hover:border-emerald-400'
          } p-0.5 flex items-center justify-center shadow-[0_0_12px_rgba(0,229,255,0.25)] hover:shadow-[0_0_18px_rgba(16,185,129,0.4)] active:scale-95 transition-all backdrop-blur-md cursor-pointer group`}
        >
          {user.googlePhotoUrl || user.avatarUrl || user.telegramPhotoUrl ? (
            <img
              src={user.googlePhotoUrl || user.avatarUrl || user.telegramPhotoUrl}
              alt="Profile Avatar"
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1b222c] to-[#0d141e] flex items-center justify-center">
              {isUserAdmin ? (
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              ) : user.isTelegramUser ? (
                <Send className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#2AABEE] fill-[#2AABEE]" />
              ) : (
                <User className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#00e5ff] group-hover:text-white transition-colors" />
              )}
            </div>
          )}

          {/* Google Verified Mini Badge */}
          {user.isLoggedIn && user.authProvider === 'google' && (
            <span
              title="Verified Google Account"
              className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-white border border-gray-300 shadow-sm flex items-center justify-center z-10"
            >
              <GoogleGIcon className="w-2.5 h-2.5" />
            </span>
          )}

          {/* Status Indicator / VIP Badge Dot */}
          {user.isLoggedIn ? (
            <span
              title={isUserAdmin ? 'Super Admin' : `VIP Level: ${user.vipLevel}`}
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-gradient-to-r from-[#00e5ff] to-[#10b981] border-2 border-[#0A0A0B] shadow-[0_0_6px_rgba(16,185,129,0.8)] flex items-center justify-center"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            </span>
          ) : (
            <span
              title="Guest - Click to Login"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-[#0A0A0B] shadow-[0_0_6px_rgba(251,191,36,0.6)]"
            />
          )}
        </button>
      </div>
    </header>
  );
};

