import React, { useState } from 'react';
import { X, Gift, Sparkles, CheckCircle2, Trophy, Copy } from 'lucide-react';

interface BonusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaimBonus: (amount: number) => void;
  bonusClaimed: boolean;
}

export const BonusModal: React.FC<BonusModalProps> = ({
  isOpen,
  onClose,
  onClaimBonus,
  bonusClaimed,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [promoSuccess, setPromoSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleClaim = () => {
    if (!bonusClaimed) {
      onClaimBonus(2500);
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'NEPAL2026' || promoCode.trim().toUpperCase() === 'CLIPBET') {
      onClaimBonus(1000);
      setPromoSuccess(true);
      setPromoCode('');
      setTimeout(() => setPromoSuccess(false), 3000);
    } else {
      alert('अमान्य प्रोमो कोड! "NEPAL2026" वा "CLIPBET" प्रयास गर्नुहोस्।');
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up"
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
            <h3 className="text-lg font-black text-white">बोनस र उपहार केन्द्र</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Featured Bonus Banner */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-[#1A1A1C] to-[#111113] border border-gray-800 text-center mb-4 relative overflow-hidden">
          <div className="text-3xl mb-1">🎁</div>
          <h4 className="font-extrabold text-base text-[#ffd700]">१००% स्वागत डेमो बोनस</h4>
          <p className="text-xs text-gray-400 mt-0.5">
            तपाईंको डेमो खातामा तत्काल रु २,५०० थप्नुहोस्
          </p>

          <button
            onClick={handleClaim}
            disabled={bonusClaimed}
            className={`w-full py-3 rounded-xl font-extrabold text-xs mt-3 flex items-center justify-center gap-1.5 transition-all ${
              bonusClaimed
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default'
                : 'bg-[#ffd700] text-[#001018] shadow-md hover:brightness-110 active:scale-95'
            }`}
          >
            {bonusClaimed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>बोनस प्राप्त भइसक्यो (रु २,५०० थपियो)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>अहिले नै दाबी गर्नुहोस् (रु २,५००)</span>
              </>
            )}
          </button>
        </div>

        {/* Promo code redemption */}
        <div className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 mb-4">
          <div className="text-xs font-bold text-gray-200 mb-2 flex items-center justify-between">
            <span>प्रोमो कोड रिडिम</span>
            <button
              onClick={() => copyCode('NEPAL2026')}
              className="text-[10px] text-[#00e5ff] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copied ? 'कपि भयो!' : 'कोड: NEPAL2026'}</span>
            </button>
          </div>

          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="प्रोमो कोड हाल्नुहोस् (उदा. NEPAL2026)"
              className="flex-1 px-3 py-2 rounded-xl bg-[#111113] border border-gray-800 text-xs text-white uppercase placeholder-gray-500 focus:outline-none focus:border-[#00e5ff]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#00e5ff] text-[#001018] font-bold text-xs hover:brightness-110"
            >
              लागू
            </button>
          </form>

          {promoSuccess && (
            <div className="mt-2 text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>प्रोमो सफल! रु १,००० थपियो।</span>
            </div>
          )}
        </div>

        {/* VIP rewards track in Elegant Dark style */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-400">VIP क्लब तहहरू</div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800">
              <div className="text-lg">🥉</div>
              <div className="font-bold text-gray-200 mt-1 text-[11px]">कांस्य</div>
              <div className="text-[9px] text-gray-400">दैनिक ५% क्यासब्याक</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800">
              <div className="text-lg">🥈</div>
              <div className="font-bold text-gray-200 mt-1 text-[11px]">चाँदी</div>
              <div className="text-[9px] text-gray-400">दैनिक १०% क्यासब्याक</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800 bg-gradient-to-b from-[#ffd700]/10 to-transparent">
              <div className="text-lg">🥇</div>
              <div className="font-bold text-[#ffd700] mt-1 text-[11px]">सुन</div>
              <div className="text-[9px] text-[#ffd700]">दैनिक २०% + VIP</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
