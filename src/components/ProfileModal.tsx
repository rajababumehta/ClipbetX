import React, { useState } from 'react';
import { UserProfile } from '../types';
import { X, User, Wallet, RotateCcw, ShieldCheck, LogOut, Copy, Check, Globe, Zap, ExternalLink, Send } from 'lucide-react';
import { GoogleGIcon, GoogleAuthButton } from './GoogleAuthButton';

interface ProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onLogout: () => void;
  onResetBalance: () => void;
  onOpenAuth: () => void;
  onOpenDeposit: () => void;
  onOpenCompliance: () => void;
  onOpenAdmin?: () => void;
  isAdmin?: boolean;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  user,
  onClose,
  onLogout,
  onResetBalance,
  onOpenAuth,
  onOpenDeposit,
  onOpenCompliance,
  onOpenAdmin,
  isAdmin,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isUserAdmin = isAdmin || user.isAdmin || user.emailOrPhone?.toLowerCase() === 'clipxbet@gmail.com';

  const copyAddress = () => {
    if (user.trc20Address) {
      navigator.clipboard.writeText(user.trc20Address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <User className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-black text-white">Player Profile & Crypto Vault</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user.isLoggedIn ? (
          <div className="space-y-4">
            {/* User Info Card */}
            <div className="p-4 rounded-2xl bg-[#161618] border border-gray-800 flex items-center gap-3">
              {user.googlePhotoUrl || user.avatarUrl || user.telegramPhotoUrl ? (
                <img
                  src={user.googlePhotoUrl || user.avatarUrl || user.telegramPhotoUrl}
                  alt={user.name}
                  className={`w-12 h-12 rounded-xl object-cover border ${user.authProvider === 'google' ? 'border-blue-500/50' : user.isTelegramUser ? 'border-[#2AABEE]/40' : 'border-emerald-500/30'} shadow-md`}
                />
              ) : (
                <div className={`w-12 h-12 rounded-xl border ${user.isTelegramUser ? 'bg-[#2AABEE]/15 border-[#2AABEE]/40 text-[#2AABEE]' : 'bg-[#1A1A1C] border-emerald-500/30 text-emerald-400'} font-bold text-xl flex items-center justify-center shadow-md`}>
                  {user.isTelegramUser ? <Send className="w-5 h-5 fill-current" /> : '₮'}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-bold text-gray-200 truncate">
                    {user.name || 'Crypto VIP Player'}
                  </span>
                  {user.authProvider === 'google' && (
                    <span className="px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-400 text-[9px] font-bold border border-blue-500/40 flex items-center gap-1">
                      <GoogleGIcon className="w-2.5 h-2.5" />
                      <span>Google Verified</span>
                    </span>
                  )}
                  {user.isTelegramUser && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#2AABEE]/20 text-[#2AABEE] text-[9px] font-bold border border-[#2AABEE]/40 flex items-center gap-0.5">
                      <Send className="w-2 h-2 fill-[#2AABEE]" />
                      <span>TG Synced</span>
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 truncate mt-0.5 font-mono flex items-center gap-1">
                  <span>{user.googleEmail || (user.telegramUsername ? `@${user.telegramUsername}` : user.emailOrPhone || 'user@clipbetx.io')}</span>
                  {user.authProvider === 'google' && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
                </div>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{user.kycStatus}</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ffd700]/15 text-[#ffd700] font-bold border border-[#ffd700]/30">
                    VIP {user.vipLevel}
                  </span>
                  {user.telegramId && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono border border-blue-500/20">
                      ID: {user.telegramId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Wallet & Balance Box */}
            <div className="p-4 rounded-2xl bg-[#161618] border border-emerald-500/20 flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">Total USDT Balance</div>
                <div className="text-2xl font-black text-emerald-400 mt-0.5 font-mono">
                  ${user.usdtBalance.toFixed(2)} <span className="text-xs text-white">USDT</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onClose();
                    onOpenDeposit();
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] font-bold text-xs flex items-center gap-1 hover:brightness-110"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>Cashier</span>
                </button>
              </div>
            </div>

            {/* TRC-20 Dedicated Deposit Address */}
            <div className="p-3.5 rounded-2xl bg-[#161618] border border-gray-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-gray-400 font-semibold">
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Your USDT (TRC-20) Deposit Address:</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">Tron Network</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-[#111113] border border-gray-800 text-[11px] font-mono text-gray-200">
                <span className="truncate mr-2 text-white">{user.trc20Address || 'TX9abc123...456TRC20'}</span>
                <button
                  onClick={copyAddress}
                  className="p-1 rounded bg-[#1A1A1C] hover:bg-gray-700 text-gray-300 hover:text-white flex-shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Jurisdiction Compliance Quick Link */}
            <button
              onClick={() => {
                onClose();
                onOpenCompliance();
              }}
              className="w-full p-3 rounded-xl bg-[#161618] border border-gray-800 hover:border-gray-700 text-left flex items-center justify-between text-xs text-gray-300 transition-colors"
            >
              <span className="flex items-center gap-2 font-semibold">
                <Globe className="w-4 h-4 text-[#00e5ff]" />
                <span>International Licensing & Permitted Countries</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
            </button>

            {/* Master Admin Portal Access Button */}
            {isUserAdmin && onOpenAdmin && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full p-3 rounded-xl bg-gradient-to-r from-emerald-950/60 to-cyan-950/60 border border-emerald-500/50 hover:border-emerald-400 text-left flex items-center justify-between text-xs text-emerald-300 font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Open Master Admin Dashboard</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                  MANAGE WITHDRAWALS
                </span>
              </button>
            )}

            {/* Quick Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenDeposit();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-[#001018] text-xs font-black flex items-center justify-center gap-1.5 transition-all hover:brightness-110 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>Deposit USDT (TRC-20)</span>
              </button>

              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-[#161618] border border-gray-800 text-[#00e5ff] flex items-center justify-center mx-auto mb-3">
              <User className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-base text-white">Not Signed In</h4>
            <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1 mb-5">
              Sign in or create a decentralized account to record game histories, unlock VIP rakeback, and deposit USDT TRC-20.
            </p>
            <div className="space-y-2.5">
              <GoogleAuthButton
                mode="register"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
              />
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="w-full py-3 rounded-xl font-bold text-xs bg-[#1A1A1E] hover:bg-[#222228] border border-gray-700 text-white hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Sign In with Email / Username
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
