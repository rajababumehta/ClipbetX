import React, { useState } from 'react';
import { X, Globe, ShieldCheck, AlertTriangle, CheckCircle2, Zap, Lock, Info, Search } from 'lucide-react';
import { JURISDICTIONS_DATA } from '../data/games';

interface JurisdictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDeposit: () => void;
}

export const JurisdictionModal: React.FC<JurisdictionModalProps> = ({
  isOpen,
  onClose,
  onOpenDeposit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredJurisdictions = JURISDICTIONS_DATA.filter((j) =>
    j.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.status.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.license.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      id="jurisdictionModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-5 sm:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>International Legal & Jurisdiction Hub</span>
              </h3>
              <p className="text-[11px] text-gray-400">
                Global Crypto Licensing • USDT TRC-20 Compliance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Licensing Highlight Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#071b26] to-[#0a2333] border border-emerald-500/30 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Curaçao eGaming Authorized (#8048/JAZ2021-048)</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Operating internationally under standard offshore digital asset gaming regulations with mandatory 18+ age verification, AML compliance, and Provably Fair RNG cryptographic audits.
            </p>
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenDeposit();
            }}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] font-extrabold text-xs flex items-center gap-1.5 shadow-md flex-shrink-0 active:scale-95 hover:brightness-110 transition-all"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Deposit TRC-20</span>
          </button>
        </div>

        {/* Legal Disclaimer Box regarding Nepal & Restricted Territories */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs mb-5 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold block text-amber-300">
              Jurisdictional Notice regarding Nepal (नेपालको लागि सूचना):
            </span>
            <p className="text-gray-300 text-[11px] leading-relaxed">
              Domestic real-money online betting is strictly prohibited in Nepal under national laws. clipbetX is an international platform licensed in overseas jurisdictions (Curaçao / Costa Rica) and accepts global players using decentralized <strong>USDT TRC-20</strong> in countries where permitted. Players residing in restricted jurisdictions must adhere to their local laws.
            </p>
          </div>
        </div>

        {/* Why USDT TRC-20 Section */}
        <div className="mb-5 p-4 rounded-2xl bg-[#161618] border border-gray-800">
          <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Why USDT (TRC-20) is the Global Standard for International Players:</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-gray-400">
            <div className="p-2.5 rounded-xl bg-[#111113] border border-gray-800/80">
              <span className="font-bold text-white block mb-0.5">⚡ ~60-Second Settlement</span>
              <span>Tron blockchain confirms transactions within 1-2 blocks worldwide.</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#111113] border border-gray-800/80">
              <span className="font-bold text-emerald-400 block mb-0.5">💰 Zero Platform Fees</span>
              <span>Enjoy lowest network gas fees (~$1) compared to expensive Ethereum mainnet.</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#111113] border border-gray-800/80">
              <span className="font-bold text-[#00e5ff] block mb-0.5">🌐 Borderless P2P</span>
              <span>Direct wallet-to-wallet transactions without local banking barriers.</span>
            </div>
          </div>
        </div>

        {/* Country & Jurisdiction Directory */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Jurisdictions & Permitted Regions Directory</span>
            </h4>
            <div className="relative w-44 sm:w-56">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter country..."
                className="w-full pl-7 pr-3 py-1.5 rounded-lg bg-[#161618] border border-gray-800 text-[11px] text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#00e5ff]"
              />
              <Search className="w-3 h-3 text-gray-500 absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {filteredJurisdictions.map((j) => (
              <div
                key={j.country}
                className={`p-3 rounded-xl border transition-all ${
                  j.allowed
                    ? 'bg-[#161618] border-gray-800 hover:border-emerald-500/40'
                    : 'bg-red-950/20 border-red-900/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{j.icon}</span>
                    <span className="text-xs font-bold text-white">{j.country}</span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      j.allowed
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/15 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {j.allowed ? (
                      <>
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>{j.status}</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-2.5 h-2.5" />
                        <span>{j.status}</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#00e5ff] mb-1">{j.license}</div>
                <p className="text-[11px] text-gray-400 leading-normal">{j.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-5 pt-3 border-t border-gray-800 flex items-center justify-between text-[10px] text-gray-500">
          <span>Anti-Money Laundering (AML) & KYC Tier 1 Compliant</span>
          <span>18+ Strictly Enforced</span>
        </div>
      </div>
    </div>
  );
};
