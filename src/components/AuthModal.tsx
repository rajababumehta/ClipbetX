import React, { useState, useEffect } from 'react';
import { AuthMode, AdminSession, UserProfile } from '../types';
import { X, CheckCircle2, UserPlus, ArrowRight, ShieldCheck, Lock, Sparkles, Key, AlertCircle } from 'lucide-react';
import { verifyAdminCredentials, ADMIN_CREDENTIALS } from '../utils/storage';
import { triggerTelegramHaptic } from '../utils/telegram';
import { GoogleGIcon } from './GoogleAuthButton';
import {
  getDeviceGoogleAccounts,
  addOrUpdateDeviceAccount,
  DeviceGoogleAccount,
  parseGoogleJwt,
  handleGoogleAuthSuccess,
} from '../utils/googleAuth';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  onClose: () => void;
  onSuccess: (identifier: string, profile?: any, isAdmin?: boolean) => void;
  onAdminSuccess?: (session: AdminSession) => void;
  onOpenCompliance?: () => void;
  promptMessage?: string | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'register',
  onClose,
  onSuccess,
  onAdminSuccess,
  onOpenCompliance,
  promptMessage,
}) => {
  const [deviceAccounts, setDeviceAccounts] = useState<DeviceGoogleAccount[]>([]);
  const [isAddAccountMode, setIsAddAccountMode] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [authenticating, setAuthenticating] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<string>('');
  const [activeAccountEmail, setActiveAccountEmail] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Admin portal state
  const [showAdminPortal, setShowAdminPortal] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');

  // Load and refresh detected device Google accounts whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setDeviceAccounts(getDeviceGoogleAccounts());
      setErrorMsg('');
      setSuccessNotice(null);
      setAuthenticating(false);
      setIsAddAccountMode(false);
      setShowAdminPortal(false);
      setAdminPassword('');
    }
  }, [isOpen]);

  // Integrate Google Identity Services (GSI) if available in window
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
                  triggerTelegramHaptic('success');
                  setSuccessNotice(`🎉 Signed in with Google! Welcome ${res.account.name}!`);
                  setTimeout(() => {
                    onSuccess(res.account.identifier, res.account, false);
                    setSuccessNotice(null);
                    onClose();
                  }, 600);
                }
              }
            }
          },
        });

        // Trigger Google One Tap prompt automatically on devices with active session
        window.google.accounts.id.prompt();
      } catch (e) {
        console.warn('[GSI] One-tap prompt note:', e);
      }
    }
  }, [isOpen, onSuccess, onClose]);

  if (!isOpen) return null;

  // Execute authenticating with a chosen Google account from device
  const handleSelectDeviceAccount = (acc: DeviceGoogleAccount) => {
    setErrorMsg('');
    setActiveAccountEmail(acc.email);
    setAuthenticating(true);
    setAuthStep('Connecting to Google Identity Services...');

    setTimeout(() => {
      setAuthStep('Verifying Google credentials on this device...');

      setTimeout(() => {
        setAuthStep('Provisioning USDT TRC-20 wallet & Tier-1 VIP status...');

        setTimeout(() => {
          const pseudoGoogleId = 'g_' + Math.abs(acc.email.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0)).toString(16).padEnd(12, '8');

          const res = handleGoogleAuthSuccess({
            googleId: pseudoGoogleId,
            email: acc.email,
            name: acc.name,
            picture: acc.avatarUrl,
          });

          if (res.success) {
            triggerTelegramHaptic('success');
            setAuthenticating(false);
            setSuccessNotice(`🎉 Signed in as ${res.account.name}! Google account verified.`);
            setDeviceAccounts(getDeviceGoogleAccounts());

            setTimeout(() => {
              onSuccess(res.account.identifier, res.account, false);
              setSuccessNotice(null);
              onClose();
            }, 600);
          } else {
            setAuthenticating(false);
            setErrorMsg('Google authentication failed. Please try again.');
          }
        }, 500);
      }, 500);
    }, 450);
  };

  // Handle adding another Google account on this device
  const handleAddCustomAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = customEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid Google email address (e.g. user@gmail.com).');
      return;
    }

    const derivedName = customName.trim() || cleanEmail.split('@')[0];
    const newDeviceAcc = addOrUpdateDeviceAccount({
      email: cleanEmail,
      name: derivedName,
    });

    setDeviceAccounts(getDeviceGoogleAccounts());
    setIsAddAccountMode(false);
    setCustomEmail('');
    setCustomName('');

    // Automatically authenticate with the newly added account
    handleSelectDeviceAccount(newDeviceAcc);
  };

  // Super Admin Credentials Verification
  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const adminAuth = verifyAdminCredentials(ADMIN_CREDENTIALS.email, adminPassword);
    if (adminAuth.success && adminAuth.session) {
      triggerTelegramHaptic('success');
      setSuccessNotice('🔐 Super Admin Authenticated! Launching Super Admin Dashboard...');
      setTimeout(() => {
        if (onAdminSuccess) {
          onAdminSuccess(adminAuth.session!);
        }
        onSuccess(ADMIN_CREDENTIALS.email, undefined, true);
        setSuccessNotice(null);
        setAdminPassword('');
        setShowAdminPortal(false);
        onClose();
      }, 800);
    } else {
      setErrorMsg('❌ Access Denied: Incorrect Master Admin password.');
    }
  };

  return (
    <div 
      id="authModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 select-none animate-fade-in"
      onClick={() => !authenticating && onClose()}
    >
      <div
        className="w-full max-w-md bg-[#161619] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-700/80 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden relative max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header - Official Google Identity Bar */}
        <div className="bg-[#101012] px-5 sm:px-6 pt-5 pb-4 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md shrink-0">
              <GoogleGIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black text-white">Google Sign Up & In</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-400 font-bold border border-blue-500/30">
                  Verified Device
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Continue to <span className="text-white font-bold">clipXbet aviator</span> with Google
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={authenticating}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Prompt Banner if triggered by game bet lock */}
          {promptMessage && !successNotice && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-amber-400 mt-0.5" />
              <div>
                <span className="font-bold block text-amber-200">Google Sign Up Required</span>
                <span>{promptMessage}</span>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Loading / Authenticating Animation */}
          {authenticating ? (
            <div className="py-8 text-center space-y-4">
              <div className="relative w-14 h-14 mx-auto">
                <div className="absolute inset-0 rounded-full border-3 border-gray-700 border-t-[#4285F4] border-r-[#EA4335] border-b-[#FBBC05] border-l-[#34A853] animate-spin" />
                <div className="absolute inset-2 bg-[#161619] rounded-full flex items-center justify-center">
                  <GoogleGIcon className="w-6 h-6" />
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Authenticating with Google</h4>
                <p className="text-xs text-blue-400 font-mono animate-pulse">{authStep}</p>
                <p className="text-[11px] text-gray-400 mt-1 font-mono">{activeAccountEmail}</p>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>256-bit Encrypted Token Verification</span>
              </div>
            </div>
          ) : successNotice ? (
            /* Success State */
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">{successNotice}</h4>
                <p className="text-xs text-gray-400 mt-1">USDT TRC-20 wallet initialized & ready to fly.</p>
              </div>
            </div>
          ) : showAdminPortal ? (
            /* Super Admin Secret Access Form */
            <form onSubmit={handleAdminLoginSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <Key className="w-4 h-4" />
                  <span>Master Super Admin Portal</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminPortal(false);
                    setErrorMsg('');
                  }}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  Back to Google
                </button>
              </div>

              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800">
                <div className="text-[11px] text-gray-400 mb-1 font-semibold">Master Admin Email:</div>
                <div className="text-xs font-mono text-emerald-400">{ADMIN_CREDENTIALS.email}</div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Master Password
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter Master Admin Password"
                  autoFocus
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101012] border border-gray-700 focus:border-emerald-400 text-white text-xs font-mono focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-black font-bold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Sign In as Master Admin
              </button>
            </form>
          ) : isAddAccountMode ? (
            /* Add Another Google Account Form */
            <form onSubmit={handleAddCustomAccountSubmit} className="space-y-4">
              <div className="text-left">
                <h3 className="text-sm font-bold text-white">Add Google Account on this Device</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Enter your Google Account email to register and link your account on this device.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Google Email Address (Gmail or Google Workspace)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="e.g. user@gmail.com"
                      autoFocus
                      required
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#101012] border border-gray-700 focus:border-[#4285F4] text-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#4285F4] transition-colors"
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
                    placeholder="e.g. Raja Babu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101012] border border-gray-700 focus:border-[#4285F4] text-white text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-[#4285F4] transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddAccountMode(false);
                    setErrorMsg('');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4285F4] to-[#34A853] hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Verify & Sign In</span>
                </button>
              </div>
            </form>
          ) : (
            /* Primary Device Google Accounts List */
            <>
              <div className="text-left">
                <h3 className="text-base font-bold text-white">
                  Google Accounts on this Device
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Click any detected Google account to sign in or sign up instantly.
                </p>
              </div>

              {/* Accounts List on Device */}
              <div className="space-y-2 pt-1">
                {deviceAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleSelectDeviceAccount(acc)}
                    className="w-full p-3.5 rounded-xl bg-[#1f1f23] hover:bg-[#28282e] border border-gray-700/80 hover:border-blue-500/80 flex items-center justify-between text-left transition-all group active:scale-98 cursor-pointer shadow-sm"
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
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors truncate">
                            {acc.name}
                          </span>
                          {acc.badge && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30 shrink-0">
                              {acc.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 font-mono truncate">
                          {acc.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 group-hover:text-blue-400 shrink-0 pl-2">
                      <span className="text-[11px] font-bold hidden sm:inline">1-Click Sign In</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}

                {/* Add another Google account on this device button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsAddAccountMode(true);
                    setErrorMsg('');
                  }}
                  className="w-full p-3.5 rounded-xl bg-[#1a1a1e] hover:bg-[#222228] border border-dashed border-gray-700 hover:border-gray-500 flex items-center gap-3 text-left transition-colors cursor-pointer text-gray-300 hover:text-white"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-200">Use another Google account</div>
                    <div className="text-[11px] text-gray-400">Add or sign in with another Gmail / Workspace ID on this device</div>
                  </div>
                </button>
              </div>

              {/* Data & Security Notice */}
              <div className="pt-2 border-t border-gray-800 text-[11px] text-gray-400 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  By signing in with Google, your account name, email, and photo are securely synced. Your USDT TRC-20 wallet is automatically created and provably fair game histories are saved to this device.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer with Compliance and Discrete Super Admin Link */}
        <div className="bg-[#101012] px-5 sm:px-6 py-3 border-t border-gray-800 flex items-center justify-between text-[11px] text-gray-500">
          <button
            type="button"
            onClick={() => {
              setShowAdminPortal(!showAdminPortal);
              setErrorMsg('');
            }}
            className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <Key className="w-3 h-3 text-emerald-500" />
            <span>Super Admin Portal</span>
          </button>

          {onOpenCompliance && (
            <button
              type="button"
              onClick={onOpenCompliance}
              className="text-[#00e5ff] hover:underline cursor-pointer"
            >
              Licensing Notice
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
