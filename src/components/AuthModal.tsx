import React, { useState } from 'react';
import { AuthMode } from '../types';
import { X, Lock, Mail, ShieldCheck, CheckCircle2, AlertCircle, Zap, Globe } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (identifier: string) => void;
  onOpenCompliance?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
  onOpenCompliance,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState(false);

  // Sync mode when initialMode changes
  React.useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!identifier.trim()) {
      setErrorMsg('Please enter your email or Telegram / Phone handle.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (mode === 'register' && !agreeTerms) {
      setErrorMsg('Please confirm you are 18+ and reside in a permitted jurisdiction.');
      return;
    }

    // Success simulation
    setSuccessNotice(true);
    setTimeout(() => {
      onSuccess(identifier);
      setSuccessNotice(false);
      setIdentifier('');
      setPassword('');
      setConfirmPassword('');
      onClose();
    }, 800);
  };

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
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 id="modalTitle" className="text-base sm:text-lg font-black text-white">
                {mode === 'login' ? 'Crypto Account Sign In' : 'Register Global Account'}
              </h3>
              <p className="text-[10px] text-gray-400">USDT TRC-20 • Provably Fair Access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-[#161618] border border-gray-800 mb-4">
          <button
            id="tabLogin"
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            id="tabRegister"
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'register'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successNotice ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce mb-3" />
            <h4 className="font-bold text-sm text-white">
              {mode === 'login' ? 'Authentication Successful!' : 'Account Created! Welcome to clipbetX.'}
            </h4>
            <p className="text-xs text-gray-400 mt-1">Decentralized USDT wallet initializing...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Email Address or Phone / Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="player@example.com or +1XXXXXXXXXX"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-medium"
                />
                <Mail className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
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
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
                  </div>
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="termsCheck"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-gray-700 bg-gray-900 text-emerald-500 focus:ring-emerald-500"
                  />
                  <label htmlFor="termsCheck" className="text-[11px] text-gray-400 leading-tight">
                    I confirm I am 18+ and access this international crypto platform from a permitted jurisdiction.
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all mt-4"
            >
              {mode === 'login' ? 'Sign In to Account' : 'Create Free Account & Claim Bonus'}
            </button>
          </form>
        )}

        <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Encrypted Session</span>
          </span>
          {onOpenCompliance && (
            <button
              type="button"
              onClick={onOpenCompliance}
              className="text-[#00e5ff] hover:underline"
            >
              Check Allowed Regions
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
