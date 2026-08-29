import React from 'react';
import { PAYMENT_METHODS } from '../data/games';
import { ShieldCheck, Lock } from 'lucide-react';

export const PaymentPartners: React.FC = () => {
  return (
    <div className="py-6 px-2 sm:px-4 max-w-4xl mx-auto">
      <div className="p-5 rounded-2xl bg-[#111113] border border-gray-800 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-3 font-semibold">
          <Lock className="w-3.5 h-3.5 text-[#00e5ff]" />
          <span>नेपालमा लोकप्रिय भुक्तानी विधिहरू (सुरक्षित तथा द्रुत)</span>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-2.5 sm:gap-3">
          {PAYMENT_METHODS.map((method, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#161618] border border-gray-800 text-xs font-bold text-gray-200 hover:border-gray-700 hover:bg-[#1A1A1C] transition-colors"
            >
              <span className="text-base">{method.icon}</span>
              <span>{method.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
