import React, { useState } from 'react';
import { X, Gift, Sparkles, CheckCircle2, Trophy, Copy, Zap, ShieldCheck } from 'lucide-react';

interface BonusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaimBonus: (amount: number) => void;
  onOpenDeposit?: () => void;
  bonusClaimed: boolean;
}

export const BonusModal: React.FC<BonusModalProps> = ({
  isOpen,
  onClose,
  onClaimBonus,
  onOpenDeposit,
  bonusClaimed,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [promoSuccess, setPromoSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleClaim = () => {
    onClaimBonus(0);
    if (onOpenDeposit) {
      onOpenDeposit();
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = promoCode.trim().toUpperCase();
    if (cleanCode === 'CRYPTO2026' || cleanCode === 'TRC20BONUS' || cleanCode === 'CLIPBET') {
      setPromoSuccess(true);
      setPromoCode('');
    } else {
      alert('Invalid code! Try "CRYPTO2026" or "TRC20BONUS" to unlock extra deposit match.');
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <div className="w-8 h-8 rounded-lg bg-[#ffd700]/15 border border-[#ffd700]/30 flex items-center justify-center text-[#ffd700]">
              <Gift className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-black text-white">VIP & Crypto Rewards Vault</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Featured Bonus Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#071c29] to-[#04111a] border border-emerald-500/30 text-center mb-4 relative overflow-hidden">
          <div className="text-3xl mb-1">🎁</div>
          <h4 className="font-extrabold text-base text-white">
            200% First Deposit Crypto Match
          </h4>
          <p className="text-xs text-gray-300 mt-0.5">
            Deposit min. 1.00 USDT (TRC-20) to unlock 200% match on your real crypto deposit
          </p>

          <button
            onClick={handleClaim}
            className={`w-full py-3 rounded-xl font-extrabold text-xs mt-3 flex items-center justify-center gap-1.5 transition-all ${
              bonusClaimed
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:brightness-110 cursor-pointer'
                : 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 cursor-pointer'
            }`}
          >
            {bonusClaimed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>200% Match Active • Deposit USDT to Play</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Deposit USDT & Activate 200% Match</span>
              </>
            )}
          </button>
        </div>

        {/* Promo code redemption */}
        <div className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 mb-4">
          <div className="text-xs font-bold text-gray-200 mb-2 flex items-center justify-between">
            <span>Redeem Crypto Voucher Code</span>
            <button
              onClick={() => copyCode('CRYPTO2026')}
              className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copied ? 'Copied!' : 'Code: CRYPTO2026'}</span>
            </button>
          </div>

          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="e.g. CRYPTO2026 or TRC20BONUS"
              className="flex-1 px-3 py-2 rounded-xl bg-[#111113] border border-gray-800 text-xs text-white uppercase placeholder-gray-500 focus:outline-none focus:border-emerald-400 font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] font-bold text-xs hover:brightness-110 cursor-pointer"
            >
              Apply
            </button>
          </form>

          {promoSuccess && (
            <div className="mt-2.5 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Voucher Activated: +25% Extra Match on Next Deposit!</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenDeposit) onOpenDeposit();
                }}
                className="w-full py-1.5 rounded-lg bg-emerald-500 text-[#001018] font-black text-[10px] hover:brightness-110"
              >
                Deposit USDT Now (Min. $1.00 TRC-20)
              </button>
            </div>
          )}
        </div>

        {/* VIP rewards track */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-400">VIP High-Roller Tiers</div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800">
              <div className="text-lg">🥉</div>
              <div className="font-bold text-gray-200 mt-1 text-[11px]">Bronze</div>
              <div className="text-[9px] text-gray-400">5% TRC20 Rakeback</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800">
              <div className="text-lg">🥈</div>
              <div className="font-bold text-gray-200 mt-1 text-[11px]">Silver</div>
              <div className="text-[9px] text-gray-400">10% Weekly Lossback</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#161618] border border-emerald-500/30 bg-gradient-to-b from-emerald-500/10 to-transparent">
              <div className="text-lg">🥇</div>
              <div className="font-bold text-emerald-400 mt-1 text-[11px]">Gold VIP</div>
              <div className="text-[9px] text-emerald-300">20% Instant Rakeback</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
