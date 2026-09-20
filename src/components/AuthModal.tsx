import React, { useState } from 'react';
import { AuthMode, RegisteredAccount, AdminSession } from '../types';
import { X, Lock, Mail, ShieldCheck, CheckCircle2, AlertCircle, Zap, User, ArrowRight, Send, Key } from 'lucide-react';
import { authenticateAccount, registerAccount, getRegisteredAccounts, verifyAdminCredentials, ADMIN_CREDENTIALS } from '../utils/storage';
import { getTelegramUser, isTelegramMiniApp, autoLoginOrCreateTelegramAccount, triggerTelegramHaptic } from '../utils/telegram';
import { GoogleAuthButton } from './GoogleAuthButton';
import { GoogleAccountModal } from './GoogleAccountModal';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (identifier: string, account?: RegisteredAccount, isAdmin?: boolean) => void;
  onAdminSuccess?: (session: AdminSession) => void;
  onOpenCompliance?: () => void;
  promptMessage?: string | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
  onAdminSuccess,
  onOpenCompliance,
  promptMessage,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  // Sync mode when initialMode changes
  React.useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleGoogleSuccess = (id: string, profile: any) => {
    setSuccessNotice(`🎉 Signed up with Google! Welcome, ${profile.name}! Starting your USDT wallet...`);
    setTimeout(() => {
      onSuccess(id, profile, false);
      setSuccessNotice(null);
      setGoogleModalOpen(false);
      onClose();
    }, 700);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setErrorMsg('Please enter your email address or username.');
      return;
    }

    // CHECK FOR MASTER ADMIN CREDENTIALS
    if (cleanIdentifier.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase()) {
      if (mode === 'register') {
        setErrorMsg('clipxbet@gmail.com is the reserved Master Admin account. Please switch to the Sign In tab.');
        return;
      }

      // Strict Admin Password Verification: AI12XCLIP
      const adminAuth = verifyAdminCredentials(cleanIdentifier, password);
      if (adminAuth.success && adminAuth.session) {
        triggerTelegramHaptic('success');
        setSuccessNotice('🔐 Master Admin Authenticated! Launching Super Admin Dashboard...');
        setTimeout(() => {
          if (onAdminSuccess) {
            onAdminSuccess(adminAuth.session!);
          }
          onSuccess(ADMIN_CREDENTIALS.email, undefined, true);
          setSuccessNotice(null);
          setIdentifier('');
          setPassword('');
          onClose();
        }, 900);
        return;
      } else {
        setErrorMsg('❌ Access Denied: Incorrect password for Master Admin portal.');
        return;
      }
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter.');
        return;
      }

      if (!agreeTerms) {
        setErrorMsg('Please confirm you are 18+ and reside in an authorized jurisdiction.');
        return;
      }

      // Perform persistent account registration
      const result = registerAccount(cleanIdentifier, password, username || cleanIdentifier.split('@')[0]);
      if (!result.success || !result.account) {
        setErrorMsg(result.error || 'Registration failed. Please try again.');
        return;
      }

      setSuccessNotice(`🎉 Account created! Welcome, ${result.account.name}! Starting your USDT wallet...`);
      setTimeout(() => {
        onSuccess(result.account!.identifier, result.account, false);
        setSuccessNotice(null);
        setIdentifier('');
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        onClose();
      }, 1000);
    } else {
      // Perform regular user authentication
      const result = authenticateAccount(cleanIdentifier, password);
      if (!result.success || !result.account) {
        setErrorMsg(result.error || 'Sign in failed. Please check credentials or Sign Up.');
        return;
      }

      setSuccessNotice(`✨ Signed in successfully! Welcome back, ${result.account.name}!`);
      setTimeout(() => {
        onSuccess(result.account!.identifier, result.account, false);
        setSuccessNotice(null);
        setIdentifier('');
        setPassword('');
        onClose();
      }, 800);
    }
  };

  const handleInstantDemoLogin = () => {
    setErrorMsg('');
    const demoEmail = 'demo@clipbet.vip';
    const demoPass = 'password123';
    const result = authenticateAccount(demoEmail, demoPass);
    if (result.success && result.account) {
      setSuccessNotice(`⚡ Logged in as ${result.account.name}! Loaded $${result.account.usdtBalance.toFixed(2)} USDT.`);
      setTimeout(() => {
        onSuccess(result.account!.identifier, result.account, false);
        setSuccessNotice(null);
        onClose();
      }, 700);
    }
  };

  const handleAdminPortalShortcut = () => {
    setMode('login');
    setIdentifier('clipxbet@gmail.com');
    setPassword('AI12XCLIP');
    setErrorMsg('');
  };

  const handleTelegramAutoConnect = () => {
    setErrorMsg('');
    let tgUser = getTelegramUser();
    
    // If testing in browser outside Telegram client, generate simulated Telegram pilot for user convenience
    if (!tgUser) {
      const mockTgId = Math.floor(100000000 + Math.random() * 900000000);
      tgUser = {
        id: mockTgId,
        first_name: 'Telegram Pilot',
        username: `tg_pilot_${mockTgId.toString().slice(-4)}`,
        is_premium: true,
      };
    }

    const result = autoLoginOrCreateTelegramAccount(tgUser);
    if (result.success && result.profile) {
      triggerTelegramHaptic('success');
      const registeredAcc = getRegisteredAccounts().find(a => a.identifier === result.profile?.emailOrPhone);
      setSuccessNotice(
        result.isNewAccount
          ? `🚀 Telegram account auto-created! Welcome, ${result.profile.name}! Deposit USDT to play.`
          : `⚡ Telegram verified! Welcome back, ${result.profile.name}!`
      );
      setTimeout(() => {
        onSuccess(result.profile!.emailOrPhone!, registeredAcc);
        setSuccessNotice(null);
        onClose();
      }, 700);
    } else {
      setErrorMsg('Telegram initialization failed. Please enter email or use 1-click login.');
    }
  };

  const handleQuickCreateAndLogin = () => {
    if (!identifier.trim()) {
      setErrorMsg('Please enter an email or username.');
      return;
    }
    const cleanPass = password.length >= 6 ? password : 'password123';
    const result = registerAccount(identifier, cleanPass, username || identifier.split('@')[0]);
    if (result.success && result.account) {
      setSuccessNotice(`🎉 Account created & logged in! Welcome, ${result.account.name}!`);
      setTimeout(() => {
        onSuccess(result.account!.identifier, result.account);
        setSuccessNotice(null);
        setIdentifier('');
        setPassword('');
        onClose();
      }, 700);
    } else {
      setErrorMsg(result.error || 'Failed to create account.');
    }
  };

  const registeredUsersCount = getRegisteredAccounts().length;

  return (
    <div 
      id="authModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 id="modalTitle" className="text-base sm:text-lg font-black text-white">
                {mode === 'login' ? 'Crypto Account Sign In' : 'First Sign Up & Create Account'}
              </h3>
              <p className="text-[10px] text-gray-400">USDT TRC-20 • Provably Fair Wagering</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prompt Banner if triggered by game lock */}
        {promptMessage && !successNotice && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2.5">
            <Lock className="w-4 h-4 flex-shrink-0 text-amber-400 mt-0.5" />
            <div>
              <span className="font-bold block text-amber-200">Sign Up / Login Required</span>
              <span>{promptMessage}</span>
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-[#161618] border border-gray-800 mb-3">
          <button
            id="tabRegister"
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>1. First Sign Up</span>
          </button>
          <button
            id="tabLogin"
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>2. After Login</span>
          </button>
        </div>

        {/* Google Sign Up / Sign In Primary Action */}
        {!successNotice && (
          <div className="mb-3 space-y-2">
            <GoogleAuthButton
              mode={mode}
              onClick={() => setGoogleModalOpen(true)}
            />
            <div className="flex items-center gap-2 py-0.5 text-gray-500 text-[10px] font-bold tracking-wider">
              <div className="flex-1 h-px bg-gray-800" />
              <span>OR OTHER OPTIONS</span>
              <div className="flex-1 h-px bg-gray-800" />
            </div>
          </div>
        )}

        {/* Fast Login / Telegram Auto Connect Options */}
        {!successNotice && (
          <div className="space-y-2 mb-3">
            {/* Telegram Mini App Auto Connect */}
            <button
              type="button"
              onClick={handleTelegramAutoConnect}
              className="w-full py-2.5 px-3 rounded-xl bg-[#2AABEE]/15 hover:bg-[#2AABEE]/25 border border-[#2AABEE]/40 text-[#2AABEE] text-xs font-bold flex items-center justify-between transition-all group shadow-[0_0_15px_rgba(42,171,238,0.15)]"
            >
              <span className="flex items-center gap-2">
                <Send className="w-3.5 h-3.5 fill-[#2AABEE] text-[#2AABEE]" />
                <span className="text-white">Auto Sign In with Telegram</span>
              </span>
              <span className="text-[10px] text-[#2AABEE] font-mono group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                <span>Web3 Instant</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </button>

            {/* 1-Click Quick Demo Sign In Button */}
            <button
              type="button"
              onClick={handleInstantDemoLogin}
              className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-between transition-all group"
            >
              <span className="flex items-center gap-1.5">
                <span>⚡</span>
                <span>1-Click Instant Guest Sign In</span>
              </span>
              <span className="text-[10px] text-amber-400 font-mono group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                <span>Deposit to Play ($0.00)</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
            {errorMsg.includes('Account not found') && (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={handleQuickCreateAndLogin}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] text-xs font-bold hover:brightness-110 flex items-center gap-1"
                >
                  <span>⚡ Create & Sign In Now</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1A1A1C] text-gray-300 hover:text-white border border-gray-700 text-xs font-semibold"
                >
                  Switch to Sign Up Tab
                </button>
              </div>
            )}
            {errorMsg.includes('already exists') && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className="mt-1 self-start px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 text-[11px] font-bold flex items-center gap-1"
              >
                <span>Switch to Sign In Tab</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {successNotice ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce mb-3" />
            <h4 className="font-bold text-sm text-white">
              {successNotice}
            </h4>
            <p className="text-xs text-gray-400 mt-1">Decentralized balance & gaming permissions unlocked.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                {mode === 'register' ? 'Email Address or Phone / User ID' : 'Registered Email or Username'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={mode === 'register' ? 'player@example.com or cryptoking' : 'Enter your registered account'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-medium"
                />
                <Mail className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                  Player Display Name (Optional)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. SatoshiWinner"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-medium"
                  />
                  <User className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-mono"
                />
                <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-[11px] text-emerald-300">
                  <span>💎 Real Crypto Play:</span>
                  <span className="font-mono font-bold text-emerald-400">Min. Deposit 1.00 USDT (TRC-20)</span>
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="termsCheck"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-gray-700 bg-gray-900 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label htmlFor="termsCheck" className="text-[11px] text-gray-400 leading-tight cursor-pointer">
                    I confirm I am 18+ and access this international crypto platform from an authorized jurisdiction. Data will be saved securely.
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all mt-4 cursor-pointer"
            >
              {mode === 'login' ? 'Sign In & Load Balance' : 'Complete Sign Up & Save Account'}
            </button>

            {/* Master Admin Portal Trigger */}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleAdminPortalShortcut}
                className="text-[11px] text-gray-500 hover:text-emerald-400 font-mono transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <Key className="w-3 h-3 text-emerald-400" />
                <span>Super Admin Portal Login</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-3 pt-3 border-t border-gray-800 flex items-center justify-between text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Local Database Synced ({registeredUsersCount} Saved {registeredUsersCount === 1 ? 'User' : 'Users'})</span>
          </span>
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

        {/* Google Identity Services & Account Chooser Modal */}
        <GoogleAccountModal
          isOpen={googleModalOpen}
          onClose={() => setGoogleModalOpen(false)}
          onSuccess={handleGoogleSuccess}
          mode={mode}
        />
      </div>
    </div>
  );
};
