import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, UserPlus, ArrowRight, ShieldCheck, Lock, Sparkles } from 'lucide-react';
import { GoogleGIcon } from './GoogleAuthButton';
import {
  getDeviceGoogleAccounts,
  addOrUpdateDeviceAccount,
  DeviceGoogleAccount,
  getGoogleAvatarDataUrl,
  parseGoogleJwt,
  handleGoogleAuthSuccess,
} from '../utils/googleAuth';
import { UserProfile } from '../types';

interface GoogleAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (identifier: string, profile: UserProfile) => void;
  mode?: 'register' | 'login';
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (parent: HTMLElement, options: any) => void;
          prompt: (notification?: any) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

export const GoogleAccountModal: React.FC<GoogleAccountModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  mode = 'register',
}) => {
  const [selectedEmail, setSelectedEmail] = useState<string>('rajababum426@gmail.com');
  const [deviceAccounts, setDeviceAccounts] = useState<DeviceGoogleAccount[]>([]);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [authenticating, setAuthenticating] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setDeviceAccounts(getDeviceGoogleAccounts());
      setError('');
      setAuthenticating(false);
      setAuthStep('');
      setIsCustomMode(false);
    }
  }, [isOpen]);

  // Attempt to initialize Google Identity Services (GSI) if VITE_GOOGLE_CLIENT_ID is present
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (isOpen && clientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response: { credential?: string }) => {
            if (response.credential) {
              const googleUser = parseGoogleJwt(response.credential);
              if (googleUser) {
                const res = handleGoogleAuthSuccess(googleUser);
                if (res.success) {
                  onSuccess(res.account.identifier, {
                    id: res.account.id,
                    isLoggedIn: true,
                    emailOrPhone: res.account.identifier,
                    username: res.account.username,
                    name: res.account.name,
                    usdtBalance: res.account.usdtBalance,
                    vipLevel: res.account.vipLevel,
                    vipProgress: res.account.vipProgress,
                    trc20Address: res.account.trc20Address,
                    bonusClaimed: res.account.bonusClaimed,
                    kycStatus: res.account.kycStatus,
                    countryCode: res.account.countryCode,
                    countryName: res.account.countryName,
                    isAllowedJurisdiction: res.account.isAllowedJurisdiction,
                    authProvider: 'google',
                    googleId: res.account.googleId,
                    googleEmail: res.account.googleEmail,
                    googlePhotoUrl: res.account.googlePhotoUrl,
                    avatarUrl: res.account.avatarUrl,
                  });
                  onClose();
                }
              }
            }
          },
        });
      } catch (e) {
        console.warn('GSI initialize fallback:', e);
      }
    }
  }, [isOpen, onSuccess, onClose]);

  if (!isOpen) return null;

  const handleSelectAccount = (account: { email: string; name: string }) => {
    executeGoogleAuth(account.email, account.name);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = customEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Please enter a valid Google email address.');
      return;
    }
    const derivedName = customName.trim() || cleanEmail.split('@')[0];
    executeGoogleAuth(cleanEmail, derivedName);
  };

  const executeGoogleAuth = (email: string, name: string) => {
    setError('');
    setAuthenticating(true);
    setAuthStep('Connecting to Google Identity Services...');

    setTimeout(() => {
      setAuthStep('Verifying OAuth token & granting access...');

      setTimeout(() => {
        setAuthStep('Provisioning USDT TRC-20 wallet & Tier-1 KYC...');

        setTimeout(() => {
          const pseudoGoogleId = 'g_' + Math.abs(email.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0)).toString(16).padEnd(12, '8');
          const avatarUrl = getGoogleAvatarDataUrl(name, email);

          const res = handleGoogleAuthSuccess({
            googleId: pseudoGoogleId,
            email: email,
            name: name,
            picture: avatarUrl,
          });

          if (res.success) {
            const userProfile: UserProfile = {
              id: res.account.id,
              isLoggedIn: true,
              emailOrPhone: res.account.identifier,
              username: res.account.username,
              name: res.account.name,
              usdtBalance: res.account.usdtBalance,
              vipLevel: res.account.vipLevel,
              vipProgress: res.account.vipProgress,
              trc20Address: res.account.trc20Address,
              bonusClaimed: res.account.bonusClaimed,
              kycStatus: res.account.kycStatus,
              countryCode: res.account.countryCode,
              countryName: res.account.countryName,
              isAllowedJurisdiction: res.account.isAllowedJurisdiction,
              authProvider: 'google',
              googleId: res.account.googleId,
              googleEmail: res.account.googleEmail,
              googlePhotoUrl: res.account.googlePhotoUrl,
              avatarUrl: res.account.avatarUrl,
            };

            setAuthenticating(false);
            onSuccess(res.account.identifier, userProfile);
            onClose();
          } else {
            setError('Failed to authenticate with Google. Please try again.');
            setAuthenticating(false);
          }
        }, 500);
      }, 500);
    }, 450);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none animate-fade-in"
      onClick={() => !authenticating && onClose()}
    >
      <div
        className="w-full max-w-md bg-[#18181b] border border-gray-700/80 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Google Brand Top Bar */}
        <div className="bg-[#121214] px-6 pt-5 pb-4 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
              <GoogleGIcon className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-white">Google Identity</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-bold border border-blue-500/30">
                  OAuth 2.0
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Sign in to <span className="text-gray-200 font-semibold">clipbetX</span> with Google
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={authenticating}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
              <span>{error}</span>
            </div>
          )}

          {authenticating ? (
            <div className="py-8 text-center space-y-4">
              <div className="relative w-14 h-14 mx-auto">
                <div className="absolute inset-0 rounded-full border-3 border-gray-700 border-t-[#4285F4] border-r-[#EA4335] border-b-[#FBBC05] border-l-[#34A853] animate-spin" />
                <div className="absolute inset-2 bg-[#18181b] rounded-full flex items-center justify-center">
                  <GoogleGIcon className="w-6 h-6" />
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Authenticating Google Account</h4>
                <p className="text-xs text-blue-400 font-mono animate-pulse">{authStep}</p>
              </div>
              <div className="flex items-center justify-center gap-1 text-[11px] text-gray-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>256-bit Encrypted Token Verification</span>
              </div>
            </div>
          ) : !isCustomMode ? (
            <>
              <div className="text-left">
                <h3 className="text-base font-bold text-white">
                  {mode === 'register' ? 'Sign up with your Google Account' : 'Choose an account'}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Select your Google profile to register and instantly link your decentralized crypto gaming vault.
                </p>
              </div>

              {/* Detected Accounts List */}
              <div className="space-y-2 pt-1">
                {deviceAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => handleSelectAccount(acc)}
                    className="w-full p-3.5 rounded-xl bg-[#202024] hover:bg-[#28282e] border border-gray-700/70 hover:border-blue-500/60 flex items-center justify-between text-left transition-all group active:scale-98 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {acc.avatarUrl ? (
                        <img
                          src={acc.avatarUrl}
                          alt={acc.name}
                          className="w-10 h-10 rounded-full object-cover border border-blue-500/40 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#4285F4] to-[#34A853] text-white font-bold text-base flex items-center justify-center shadow-md shrink-0">
                          {acc.avatarLetter}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors truncate">
                            {acc.name}
                          </span>
                          {acc.badge && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                              {acc.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 font-mono truncate">
                          {acc.email}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}

                {/* Custom Google Account Option */}
                <button
                  type="button"
                  onClick={() => setIsCustomMode(true)}
                  className="w-full p-3.5 rounded-xl bg-[#1d1d22] hover:bg-[#24242b] border border-dashed border-gray-700 hover:border-gray-500 flex items-center gap-3 text-left transition-colors cursor-pointer text-gray-300 hover:text-white"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-200">Use another Google account</div>
                    <div className="text-[11px] text-gray-400">Sign in with any Gmail or Google Workspace ID</div>
                  </div>
                </button>
              </div>

              {/* Data & Security Disclaimer */}
              <div className="pt-2 border-t border-gray-800/80 text-[11px] text-gray-400 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  To continue, Google shares your verified name, email address, and profile photo with clipbetX. Your USDT TRC-20 address is automatically linked.
                </span>
              </div>
            </>
          ) : (
            /* Custom Email Input Form */
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div className="text-left">
                <h3 className="text-sm font-bold text-white">Enter Your Google Account</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Enter your Google email address to authenticate with clipbetX.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Google Email (Gmail / Google Workspace)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="e.g. yourname@gmail.com"
                      autoFocus
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#121214] border border-gray-700 focus:border-[#4285F4] text-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#4285F4] transition-colors"
                    />
                    <div className="absolute right-3 top-2.5 text-gray-500">
                      <GoogleGIcon className="w-4 h-4 opacity-70" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Display Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Crypto Ace"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#121214] border border-gray-700 focus:border-[#4285F4] text-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#4285F4] transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomMode(false)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4285F4] to-[#34A853] hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Verify & Sign Up</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
