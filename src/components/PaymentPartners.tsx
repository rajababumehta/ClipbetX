import React from 'react';
import { ShieldCheck, Lock, Zap } from 'lucide-react';

export const PaymentPartners: React.FC = () => {
  const cryptoMethods = [
    { name: 'USDT TRC-20', icon: '₮', badge: 'Fastest / Low Fee', color: 'text-emerald-400 border-emerald-500/30' },
    { name: 'USDT BEP-20', icon: '🟡', badge: 'BNB Chain', color: 'text-yellow-400 border-yellow-500/30' },
    { name: 'USDT ERC-20', icon: '🔵', badge: 'Ethereum', color: 'text-blue-400 border-blue-500/30' },
    { name: 'Polygon USDT', icon: '🟣', badge: 'Polygon PoS', color: 'text-purple-400 border-purple-500/30' },
    { name: 'Bitcoin (BTC)', icon: '₿', badge: 'Layer 1', color: 'text-amber-400 border-amber-500/30' },
    { name: 'Ethereum (ETH)', icon: 'Ξ', badge: 'Smart Contract', color: 'text-indigo-400 border-indigo-500/30' },
    { name: 'Solana (SOL)', icon: '◎', badge: 'Instant Finality', color: 'text-teal-400 border-teal-500/30' },
    { name: 'MoonPay / On-Ramp', icon: '💳', badge: 'Cards to Crypto', color: 'text-cyan-400 border-cyan-500/30' },
  ];

  return (
    <div className="py-6 px-2 sm:px-4 max-w-5xl mx-auto">
      <div className="p-6 rounded-3xl bg-[#111113] border border-gray-800 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4 font-semibold">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Supported International Crypto Networks & 60-Second Cashier Gateways</span>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-2.5 sm:gap-3">
          {cryptoMethods.map((method, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#161618] border ${method.color} text-xs font-bold text-gray-200 hover:bg-[#1A1A1C] transition-all`}
            >
              <span className="text-sm font-black">{method.icon}</span>
              <span>{method.name}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/40 text-gray-400 font-mono">
                {method.badge}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-gray-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Automated 1-Block Confirmations via TronScan & Etherscan RPC Nodes</span>
        </div>
      </div>
    </div>
  );
};
