import React from 'react';
import { INTERNATIONAL_FEATURES } from '../data/games';
import { ShieldCheck, Zap, Globe, Sparkles } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-10 px-4 bg-[#111113] border-y border-gray-800 rounded-3xl my-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-black text-center text-white mb-2 flex items-center justify-center gap-2">
          <span className="w-1.5 h-5 bg-gradient-to-b from-[#00e5ff] to-[#10b981] rounded-full"></span>
          <span>Why Global Players Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">clipbetX</span></span>
        </h2>
        <p className="text-xs text-gray-400 text-center mb-8 max-w-lg mx-auto">
          Licensed offshore crypto architecture designed for instantaneous settlements, zero banking friction, and complete mathematical transparency.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {INTERNATIONAL_FEATURES.map((feat, i) => (
            <div
              key={i}
              className="bg-[#161618] border border-gray-800 hover:border-emerald-500/40 hover:bg-[#1A1A1C] rounded-2xl p-4 text-center transition-all flex flex-col items-center justify-start shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-[#111113] flex items-center justify-center text-2xl mb-3 border border-gray-800 shadow-inner">
                {feat.icon}
              </div>
              <h3 className="font-extrabold text-xs sm:text-sm text-white mb-1.5">
                {feat.title}
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
