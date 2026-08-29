import React, { useState } from 'react';
import { AuthMode, UserProfile } from '../types';
import { X, Lock, Phone, User, CheckCircle2, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (phone: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      setErrorMsg('कृपया फोन नम्बर वा इमेल प्रविष्ट गर्नुहोस्।');
      return;
    }

    if (password.length < 4) {
      setErrorMsg('पासवर्ड कम्तिमा ४ अक्षरको हुनुपर्दछ।');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg('पासवर्ड र पुष्टि पासवर्ड मिलेन।');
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
    }, 1000);
  };

  return (
    <div 
      id="authModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <Lock className="w-4 h-4" />
            </div>
            <h3 id="modalTitle" className="text-lg font-black text-white">
              {mode === 'login' ? 'लगइन गर्नुहोस्' : 'नयाँ खाता दर्ता'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-[#161618] border border-gray-800 mb-5">
          <button
            id="tabLogin"
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-[#00e5ff] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            लगइन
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
                ? 'bg-[#00e5ff] text-[#001018] shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            दर्ता
          </button>
        </div>

        {/* Demo Notice */}
        <div className="mb-4 p-2.5 rounded-xl bg-[#00e5ff]/10 border border-[#00e5ff]/20 text-[11px] text-[#00e5ff] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>यो डेमो वातावरण हो। कुनै पनि परीक्षण नम्बर प्रयोग गर्नुहोस् (उदा. 9841000000)।</span>
        </div>

        {errorMsg && (
          <div className="mb-4 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successNotice ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-[#00e5ff] animate-bounce mb-3" />
            <h4 className="font-bold text-sm text-white">
              {mode === 'login' ? 'लगइन सफल भयो!' : 'दर्ता सफल भयो! स्वागत छ!'}
            </h4>
            <p className="text-xs text-gray-400 mt-1">डेमो खाता तयार गरिँदैछ...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                फोन नम्बर / इमेल
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="उदा. 98XXXXXXXX वा user@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#00e5ff]"
                />
                <Phone className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                पासवर्ड
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#00e5ff]"
                />
                <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                  पासवर्ड पुष्टि गर्नुहोस्
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#00e5ff]"
                  />
                  <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all mt-4"
            >
              {mode === 'login' ? 'लगइन गर्नुहोस्' : 'दर्ता गर्नुहोस्'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
