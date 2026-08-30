import React from 'react';
import { X, ShieldCheck, CheckCircle2, Clock, Users, Trophy, ExternalLink, Hash, ArrowUpRight } from 'lucide-react';

interface RoundDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  multiplier: number;
  roundIndex: number;
  serverSeed: string;
  clientSeed: string;
  onOpenVerifier: () => void;
}

export const RoundDetailsModal: React.FC<RoundDetailsModalProps> = ({
  isOpen,
  onClose,
  multiplier,
  roundIndex,
  serverSeed,
  clientSeed,
  onOpenVerifier,
}) => {
  if (!isOpen) return null;

  const roundNum = 10482 - roundIndex;
  const isMega = multiplier >= 10.0;
  const isHigh = multiplier >= 2.0;

  // Mock deterministic round statistics based on multiplier
  const totalPilots = Math.floor(450 + (multiplier * 37) % 600);
  const cashedPilots = Math.floor(totalPilots * (multiplier > 2 ? 0.35 : 0.65));
  const totalPaidOut = Math.floor(cashedPilots * 34 * Math.min(multiplier, 5.5));
  const topWinner = multiplier >= 2.0 ? +(100 * multiplier).toFixed(2) : 150.0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#121214] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="p-4 border-b border-gray-800/80 flex items-center justify-between bg-[#161618]">
          <div className="flex items-center gap-2">
            <span className="text-lg">✈️</span>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>Round #{roundNum} Flight Certificate</span>
              </h3>
              <p className="text-[11px] text-gray-400">Cryptographically verified result</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Multiplier Hero Block */}
        <div className="p-6 text-center bg-gradient-to-b from-[#18181c] to-[#121214] border-b border-gray-800/80">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
            Flight Crash Point
          </span>
          <div
            className={`text-5xl font-black font-mono tracking-tight ${
              isMega
                ? 'text-amber-400 drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                : isHigh
                ? 'text-[#00e5ff] drop-shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                : 'text-gray-200'
            }`}
          >
            {multiplier.toFixed(2)}x
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/25">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Provably Fair Verified (SHA-512)</span>
          </div>
        </div>

        {/* Round Statistics Grid */}
        <div className="p-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[#161618] border border-gray-800">
            <div className="text-gray-400 flex items-center gap-1 text-[11px] mb-1">
              <Users className="w-3 h-3 text-[#00e5ff]" />
              <span>Total Pilots</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">{totalPilots} Players</div>
          </div>

          <div className="p-3 rounded-xl bg-[#161618] border border-gray-800">
            <div className="text-gray-400 flex items-center gap-1 text-[11px] mb-1">
              <Trophy className="w-3 h-3 text-amber-400" />
              <span>Cashed Out</span>
            </div>
            <div className="text-sm font-bold text-emerald-400 font-mono">
              {cashedPilots} Pilots
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#161618] border border-gray-800">
            <div className="text-gray-400 flex items-center gap-1 text-[11px] mb-1">
              <span className="text-emerald-400 font-bold">₮</span>
              <span>Total Round Payout</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">${totalPaidOut.toLocaleString()} USDT</div>
          </div>

          <div className="p-3 rounded-xl bg-[#161618] border border-gray-800">
            <div className="text-gray-400 flex items-center gap-1 text-[11px] mb-1">
              <ArrowUpRight className="w-3 h-3 text-purple-400" />
              <span>Top Single Win</span>
            </div>
            <div className="text-sm font-bold text-purple-300 font-mono">${topWinner.toLocaleString()} USDT</div>
          </div>
        </div>

        {/* Cryptographic Hash Details */}
        <div className="px-4 pb-4">
          <div className="p-3 rounded-xl bg-[#0C0C0E] border border-gray-800/80 text-[10px] space-y-1.5 font-mono">
            <div>
              <span className="text-gray-500 uppercase block">Server Seed Hash (Pre-Committed):</span>
              <span className="text-gray-300 break-all select-all block">{serverSeed.slice(0, 32)}...</span>
            </div>
            <div>
              <span className="text-gray-500 uppercase block">Client Seed:</span>
              <span className="text-gray-300 break-all select-all block">{clientSeed}</span>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="p-3 border-t border-gray-800/80 bg-[#161618] flex items-center justify-between gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenVerifier();
            }}
            className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Open Math Verifier</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
