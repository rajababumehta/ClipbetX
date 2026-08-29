import React from 'react';
import { AuthMode } from '../types';
import { Gift, ArrowRight } from 'lucide-react';

interface CtaBannerProps {
  onOpenRegister: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ onOpenRegister }) => {
  return (
    <div className="py-6 px-2 sm:px-4 max-w-4xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0a2a4a] via-[#081b30] to-[#051525] border border-gray-800 p-8 sm:p-10 text-center shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00e5ff] opacity-10 blur-[80px] pointer-events-none" />
        
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ffd700]/10 border border-[#ffd700]/30 text-[#ffd700] text-xs font-bold mb-3">
          <Gift className="w-3.5 h-3.5 text-[#ffd700]" />
          <span>विशेष सीमित अफर</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">
          आजै <span className="text-[#ffd700]">सामेल हुनुहोस्!</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-400 max-w-md mx-auto mb-6 leading-relaxed">
          दर्ता गरेर तुरुन्त ५००% सम्म स्वागत डेमो बोनस र दैनिक निःशुल्क स्पिन्स पाउनुहोस्
        </p>

        <button
          id="cta-register-button"
          onClick={onOpenRegister}
          className="w-full max-w-xs py-3.5 px-6 rounded-xl font-extrabold text-sm bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all inline-flex items-center justify-center gap-2 mx-auto"
        >
          <span>निःशुल्क खाता खोल्नुहोस्</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
