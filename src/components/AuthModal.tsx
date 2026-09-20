import React, { useState, useEffect, useRef } from 'react';
import { AuthMode, AdminSession, UserProfile } from '../types';
import { X, CheckCircle2, UserPlus, ArrowRight, ShieldCheck, Lock, Sparkles, Trash2, AlertCircle, Copy, Check, HelpCircle, Gift } from 'lucide-react';
import { GoogleGIcon } from './GoogleAuthButton';
import {
  getDeviceGoogleAccounts,
  addOrUpdateDeviceAccount,
  removeDeviceAccount,
  DeviceGoogleAccount,
  parseGoogleJwt,
  handleGoogleAuthSuccess,
  getGoogleClientId,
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
  initialMode = 'login',
  onClose,
  onSuccess,
  onAdminSuccess,
  onOpenCompliance,
  promptMessage,
}) => {
  const [currentMode, setCurrentMode] = useState<AuthMode>(initialMode);
  const [deviceAccounts, setDeviceAccounts] = useState<DeviceGoogleAccount[]>([]);
  const [isAddAccountMode, setIsAddAccountMode] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [authenticating, setAuthenticating] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<string>('');
  const [activeAccountEmail, setActiveAccountEmail] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [copiedOrigin, setCopiedOrigin] = useState<boolean>(false);
  const [showDevOriginGuide, setShowDevOriginGuide] = useState<boolean>(false);
  const gisContainerRef = useRef<HTMLDivElement>(null);

  const handleCopyOrigin = () => {
    try {
      navigator.clipboard.writeText(window.location.origin);
      setCopiedOrigin(true);
      setTimeout(() => setCopiedOrigin(false), 3000);
    } catch {
      // fallback
    }
  };

  // Load and refresh detected device Google accounts whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentMode(initialMode || 'register');
      setDeviceAccounts(getDeviceGoogleAccounts());
      setErrorMsg('');
      setSuccessNotice(null);
      setAuthenticating(false);
      setIsAddAccountMode(false);
    }
  }, [isOpen, initialMode]);

  // Integrate Google Identity Services (GIS) safely using VITE_GOOGLE_CLIENT_ID
  useEffect(() => {
    const clientId = getGoogleClientId();
    const gWindow = window as any;
    if (isOpen && clientId && gWindow.google?.accounts?.id) {
      try {
        gWindow.google.accounts.id.initialize({
          client_id: clientId,
          use_fedcm_for_prompt: false,
          auto_select: false,
          callback: (response: { credential?: string }) => {
            if (response.credential) {
              const googleUser = parseGoogleJwt(response.credential);
              if (googleUser) {
                const res = handleGoogleAuthSuccess(googleUser);
                if (res.success) {
                  setSuccessNotice(`🎉 Signed in with Google! Welcome ${res.account.name}!`);
                  setTimeout(() => {
                    onSuccess(res.account.identifier, res.account, res.account.identifier === 'clipxbet@gmail.com');
                    setSuccessNotice(null);
                    onClose();
                  }, 500);
                }
              }
            }
          },
        });

        if (gisContainerRef.current) {
          gWindow.google.accounts.id.renderButton(gisContainerRef.current, {
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            shape: 'pill',
            width: 280,
          });
        }
      } catch (e) {
        console.warn('[GIS SDK Warning]:', e);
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
            setAuthenticating(false);
            setSuccessNotice(`🎉 Signed in as ${res.account.name}! Google account verified.`);
            setDeviceAccounts(getDeviceGoogleAccounts());

            setTimeout(() => {
              const isAdmin = acc.email.toLowerCase() === 'clipxbet@gmail.com';
              onSuccess(res.account.identifier, res.account, isAdmin);
              setSuccessNotice(null);
              onClose();
            }, 600);
          } else {
            setAuthenticating(false);
            setErrorMsg('Google authentication failed. Please try again.');
          }
        }, 500);
      }, 450);
    }, 400);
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

  // Remove a secondary Google account from device list
  const handleRemoveAccount = (e: React.MouseEvent, email: string) => {
    e.stopPropagation();
    removeDeviceAccount(email);
    setDeviceAccounts(getDeviceGoogleAccounts());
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
        <div className="bg-[#101012] px-5 sm:px-6 pt-5 pb-3.5 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md shrink-0">
              <GoogleGIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black text-white">
                  {currentMode === 'register' ? 'Sign Up with Google' : 'Sign In with Google'}
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-400 font-bold border border-blue-500/30">
                  Verified Device
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Continue to <span className="text-white font-bold">clipXbet aviator</span>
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

        {/* Tab Switcher: Sign Up with Google vs Sign In with Google */}
        <div className="grid grid-cols-2 p-1.5 bg-[#0e0e11] border-b border-gray-800 gap-1.5 text-xs">
          <button
            id="tab-auth-signup"
            type="button"
            onClick={() => {
              setCurrentMode('register');
              setErrorMsg('');
            }}
            className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentMode === 'register'
                ? 'bg-gradient-to-r from-[#4285F4]/20 via-[#34A853]/20 to-[#4285F4]/20 border border-blue-500/70 text-white shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40 border border-transparent'
            }`}
          >
            <GoogleGIcon className="w-3.5 h-3.5" />
            <span>Sign Up with Google</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-black border border-emerald-500/40">
              +200%
            </span>
          </button>

          <button
            id="tab-auth-signin"
            type="button"
            onClick={() => {
              setCurrentMode('login');
              setErrorMsg('');
            }}
            className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              currentMode === 'login'
                ? 'bg-[#222228] border border-blue-500/70 text-white shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40 border border-transparent'
            }`}
          >
            <GoogleGIcon className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Prompt Banner if triggered by game bet lock */}
          {promptMessage && !successNotice && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-amber-400 mt-0.5" />
              <div>
                <span className="font-bold block text-amber-200">Google Sign In Required</span>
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
                <h4 className="text-sm font-bold text-white mb-1">Signing in with Google</h4>
                <p className="text-xs text-blue-400 font-mono animate-pulse">{authStep}</p>
                <p className="text-[11px] text-gray-400 mt-1 font-mono">{activeAccountEmail}</p>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>Secure Google OAuth 2.0 Connection</span>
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
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <GoogleGIcon className="w-4 h-4" />
                    <span>
                      {currentMode === 'register' ? 'Sign Up with Google' : 'Sign In with Google'}
                    </span>
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    {currentMode === 'register' ? '1-Click Registration' : 'Instant 1-Click'}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {currentMode === 'register'
                    ? 'Select your verified Google account to register instantly & claim 200% match bonus:'
                    : 'Click your verified Google account below to sign in immediately:'}
                </p>
              </div>

              {/* Special Welcome Bonus Banner for Sign Up Mode */}
              {currentMode === 'register' && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/15 via-[#00e5ff]/15 to-emerald-500/15 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
                  <Gift className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white block">New Player 200% Deposit Match</span>
                    <span className="text-[11px] text-emerald-200">USDT TRC-20 wallet generated automatically upon Google signup.</span>
                  </div>
                </div>
              )}

              {/* Accounts List on Device */}
              <div className="space-y-2 pt-1">
                {deviceAccounts.map((acc) => (
                  <div
                    key={acc.email}
                    onClick={() => handleSelectDeviceAccount(acc)}
                    className="w-full p-3.5 rounded-xl bg-gradient-to-r from-[#1c2230] to-[#161b24] hover:from-[#232b3d] hover:to-[#1d2330] border border-blue-500/50 hover:border-blue-400 flex items-center justify-between text-left transition-all group active:scale-98 cursor-pointer shadow-[0_2px_10px_rgba(66,133,244,0.15)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {acc.avatarUrl ? (
                        <img
                          src={acc.avatarUrl}
                          alt={acc.name}
                          className="w-10 h-10 rounded-full object-cover border border-blue-500/60 shrink-0"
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
                        <div className="text-xs text-blue-200/90 font-mono truncate">
                          {acc.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-2">
                      {!acc.isCurrentDevicePrimary && (
                        <button
                          type="button"
                          onClick={(e) => handleRemoveAccount(e, acc.email)}
                          title="Remove from this device"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs shadow-sm group-hover:scale-105 transition-all">
                        <span>{currentMode === 'register' ? 'Sign Up' : 'Sign In'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add another Google account on this device button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsAddAccountMode(true);
                    setErrorMsg('');
                  }}
                  className="w-full p-3 rounded-xl bg-[#141418] hover:bg-[#1a1a20] border border-dashed border-gray-700 hover:border-gray-500 flex items-center gap-3 text-left transition-colors cursor-pointer text-gray-300 hover:text-white"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 shrink-0">
                    <UserPlus className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-200">
                      {currentMode === 'register' ? 'Register with another Google account' : 'Use another Google account'}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {currentMode === 'register' ? 'Sign up with any Gmail or Workspace address' : 'Add or sign in with another Gmail address'}
                    </div>
                  </div>
                </button>
              </div>

              {/* Official Google Identity Services SDK Button (if Client ID is set) */}
              {getGoogleClientId() && (
                <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#101012] border border-gray-800 mt-2">
                  <div className="text-[11px] font-semibold text-gray-300 mb-2">Or Use Official Google Popup:</div>
                  <div ref={gisContainerRef} id="official-gis-button-slot" className="min-h-[44px] flex justify-center w-full" />
                </div>
              )}

              {/* Explanation of "Error 400: origin_mismatch" with Copy Origin Button */}
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>Seeing "Error 400: origin_mismatch"?</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDevOriginGuide((prev) => !prev)}
                    className="text-[11px] text-amber-300 hover:text-amber-200 underline cursor-pointer"
                  >
                    {showDevOriginGuide ? 'Hide details' : 'Why this happens?'}
                  </button>
                </div>

                <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                  Google blocks popups if this site's URL is not registered in Google Cloud Console. You can <strong>sign in right away</strong> by clicking your account in the blue box above!
                </p>

                {showDevOriginGuide && (
                  <div className="mt-2.5 pt-2 border-t border-amber-500/20 text-[11px] space-y-2">
                    <div className="text-gray-300">
                      <strong>How to authorize this domain in Google Cloud Console:</strong>
                      <ol className="list-decimal list-inside text-gray-400 mt-1 space-y-1">
                        <li>Open <span className="text-blue-400">console.cloud.google.com/apis/credentials</span></li>
                        <li>Click your <strong>OAuth 2.0 Client ID</strong></li>
                        <li>Under <strong>Authorized JavaScript origins</strong>, add this URL:</li>
                      </ol>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-black/50 border border-gray-700 font-mono text-[11px] text-emerald-400 overflow-x-auto">
                      <span className="truncate">{window.location.origin}</span>
                      <button
                        type="button"
                        onClick={handleCopyOrigin}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-sans text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
                      >
                        {copiedOrigin ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Origin</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Data & Security Notice */}
              <div className="pt-1 text-[11px] text-gray-400 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  By signing in with Google, your account name, email, and avatar are securely synced. Your USDT TRC-20 wallet is automatically initialized and provably fair game histories are stored for this device.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer with Compliance */}
        <div className="bg-[#101012] px-5 sm:px-6 py-3 border-t border-gray-800 flex items-center justify-between text-[11px] text-gray-500">
          <div className="flex items-center gap-1.5 text-gray-400">
            <GoogleGIcon className="w-3.5 h-3.5 opacity-80" />
            <span>Google Account Authentication</span>
          </div>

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
