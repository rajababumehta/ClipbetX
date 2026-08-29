import React from 'react';
import { FEATURES_DATA } from '../data/games';
import { Shield, Zap, Sparkles, Trophy } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-10 px-4 bg-[#111113] border-y border-gray-800 rounded-2xl my-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-black text-center text-white mb-8 flex items-center justify-center gap-2">
          <span className="w-1.5 h-5 bg-[#00e5ff] rounded-full"></span>
          <span>किन <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] to-[#ffd700]">clipbetX</span> ?</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {FEATURES_DATA.map((feat, i) => (
            <div
              key={i}
              className="bg-[#161618] border border-gray-800 hover:border-gray-700 hover:bg-[#1A1A1C] rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-[#1A1A1C] flex items-center justify-center text-2xl mb-3 border border-gray-800">
                {feat.icon}
              </div>
              <h3 className="font-extrabold text-sm text-[#00e5ff] mb-1">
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
