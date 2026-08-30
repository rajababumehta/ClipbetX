import React from 'react';
import { AlertTriangle, ShieldCheck, HeartHandshake, Globe, Lock } from 'lucide-react';

interface DisclaimerFooterProps {
  onOpenCompliance?: () => void;
}

export const DisclaimerFooter: React.FC<DisclaimerFooterProps> = ({ onOpenCompliance }) => {
  return (
    <footer className="pt-4 pb-28 px-4 max-w-5xl mx-auto text-center">
      {/* International Regulatory & Nepal Notice Banner */}
      <div className="bg-[#161618] border border-emerald-500/20 p-4 rounded-2xl text-xs text-gray-300 leading-relaxed mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-left">
        <ShieldCheck className="w-6 h-6 text-emerald-400 flex-shrink-0" />
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <strong className="font-bold text-white">International Regulatory Compliance & Licensing:</strong>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
              Curacao #8048/JAZ
            </span>
          </div>
          <p className="text-[11px] text-gray-400">
            clipbetX is an international crypto casino and sportsbook operated offshore. Online domestic gambling is not permitted in certain jurisdictions including Nepal. Users from restricted territories must respect national laws and not engage in prohibited real-money gaming activities.
          </p>
        </div>
        {onOpenCompliance && (
          <button
            onClick={onOpenCompliance}
            className="px-3 py-1.5 rounded-lg bg-[#1A1A1C] border border-gray-700 text-[#00e5ff] text-xs font-bold hover:text-white flex-shrink-0"
          >
            View Jurisdictions
          </button>
        )}
      </div>

      {/* Trust & Safety Badges */}
      <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-400 mb-6">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          18+ Age Restriction
        </span>
        <span className="text-gray-600">•</span>
        <span className="flex items-center gap-1.5">
          <Lock className="w-4 h-4 text-[#00e5ff]" />
          Provably Fair SHA-256
        </span>
        <span className="text-gray-600">•</span>
        <span className="flex items-center gap-1.5">
          <Globe className="w-4 h-4 text-[#ffd700]" />
          TRC-20 USDT Global Settlement
        </span>
        <span className="text-gray-600">•</span>
        <span className="flex items-center gap-1.5">
          <HeartHandshake className="w-4 h-4 text-rose-400" />
          Responsible Gaming
        </span>
      </div>

      {/* Copyright & Licensing Details */}
      <div className="text-[11px] text-gray-500 leading-relaxed border-t border-gray-800 pt-4">
        <p className="font-medium text-gray-400">
          © 2026 clipbetX Global Entertainment N.V. — Licensed & Regulated by the Government of Curaçao
        </p>
        <p className="text-[10px] mt-1 text-gray-600">
          Decentralized Crypto Architecture • Tron TRC-20 • BSC BEP-20 • Ethereum ERC-20
        </p>
      </div>
    </footer>
  );
};
