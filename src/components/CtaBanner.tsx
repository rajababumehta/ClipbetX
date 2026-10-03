import React from 'react';
import { Gift, ArrowRight, Zap, ShieldCheck } from 'lucide-react';
import { GoogleGIcon } from './GoogleAuthButton';

interface CtaBannerProps {
  onOpenRegister: () => void;
  onOpenDeposit: () => void;
  onLaunchAviator?: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ onOpenRegister, onOpenDeposit, onLaunchAviator }) => {
  return (
    <div className="py-6 px-2 sm:px-4 max-w-5xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071d2b] via-[#081829] to-[#04121d] border border-emerald-500/30 p-8 sm:p-10 text-center shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 opacity-10 blur-[80px] pointer-events-none" />
        
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-3">
          <Zap className="w-3.5 h-3.5 text-emerald-400" />
          <span>Global Crypto Welcome Offer</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black text-white mb-2 tracking-tight">
          Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">clipbetX Global</span> Today!
        </h2>
        <p className="text-xs sm:text-sm text-gray-300 max-w-lg mx-auto mb-6 leading-relaxed">
          Create your decentralized crypto betting account in 30 seconds. Deposit with <strong className="text-emerald-400">USDT (TRC-20)</strong> and claim your 200% match bonus up to $1,000 USDT.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
          <button
            id="cta-google-register-button"
            onClick={onOpenRegister}
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl font-extrabold text-sm bg-white hover:bg-gray-100 text-[#3c4043] border border-[#dadce0] shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_20px_rgba(66,133,244,0.35)] active:scale-95 transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <GoogleGIcon className="w-5 h-5" />
            </div>
            <span>Continue with Google</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-black">
              200% BONUS
            </span>
          </button>

          {onLaunchAviator && (
            <button
              onClick={onLaunchAviator}
              className="w-full sm:w-auto py-3.5 px-6 rounded-xl font-extrabold text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>✈️ Play Aviator Crash</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onOpenDeposit}
            className="w-full sm:w-auto py-3.5 px-6 rounded-xl font-bold text-sm bg-[#161618] border border-gray-700 text-gray-200 hover:text-white hover:border-gray-600 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>USDT Cashier</span>
          </button>
        </div>
      </div>
    </div>
  );
};
