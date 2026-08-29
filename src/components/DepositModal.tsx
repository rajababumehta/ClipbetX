import React, { useState } from 'react';
import { X, PlusCircle, CheckCircle2, Wallet, ArrowRight, ShieldCheck } from 'lucide-react';
import { PAYMENT_METHODS } from '../data/games';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeposit: (amount: number) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onDeposit,
}) => {
  const [amount, setAmount] = useState<number>(500);
  const [selectedMethod, setSelectedMethod] = useState('eSewa');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const quickAmounts = [100, 300, 500, 1000, 2500, 5000];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    onDeposit(amount);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      id="depositModal"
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
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">डिपोजिट (Demo Simulator)</h3>
              <p className="text-[10px] text-gray-400">डेमो ब्यालेन्स तत्काल थप्नुहोस्</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 animate-bounce mb-3" />
            <h4 className="font-bold text-base text-white">
              रु {amount.toLocaleString()} सफलतापूर्वक थपियो!
            </h4>
            <p className="text-xs text-gray-400 mt-1">डेमो वालेट अपडेट भयो।</p>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4">
            {/* Quick Amounts */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2">
                रकम छान्नुहोस् (रु):
              </label>
              <div className="grid grid-cols-3 gap-2">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt)}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border ${
                      amount === amt
                        ? 'bg-[#00e5ff] text-[#001018] border-[#00e5ff] shadow-sm'
                        : 'bg-[#161618] text-gray-300 border-gray-800 hover:border-gray-700 hover:bg-[#1A1A1C]'
                    }`}
                  >
                    + रु {amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                वा आफै रकम लेख्नुहोस् (रु)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="10"
                  max="100000"
                  value={amount || ''}
                  onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                  placeholder="५००"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#161618] border border-gray-800 text-lg font-black text-white placeholder-gray-500 focus:outline-none focus:border-[#00e5ff] text-center"
                />
                <span className="absolute left-3.5 top-3.5 text-sm font-bold text-gray-500">रु</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2">
                सिमुलेटर भुक्तानी विधि
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setSelectedMethod(m.name)}
                    className={`p-2 rounded-xl border text-left flex items-center gap-1.5 transition-colors ${
                      selectedMethod === m.name
                        ? 'bg-[#1A1A1C] border-[#00e5ff] text-[#00e5ff]'
                        : 'bg-[#161618] border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <span className="text-sm">{m.icon}</span>
                    <span className="text-[11px] font-bold truncate">{m.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4"
            >
              <span>रु {amount.toLocaleString()} डिपोजिट गर्नुहोस्</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>डेमो सिमुलेटर • कुनै वास्तविक कारोबार हुँदैन</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
