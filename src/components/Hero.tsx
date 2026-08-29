import React, { useEffect, useState } from 'react';
import { AuthMode } from '../types';
import { Download, Sparkles, Trophy, Users, ShieldCheck, Flame } from 'lucide-react';

interface HeroProps {
  onOpenAuth: (mode: AuthMode) => void;
  onOpenDownload: () => void;
  onExploreGames: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenAuth,
  onOpenDownload,
  onExploreGames,
}) => {
  // Real countdown timer initial: 2 hrs 45 mins 18 secs
  const [totalSeconds, setTotalSeconds] = useState(2 * 3600 + 45 * 60 + 18);

  useEffect(() => {
    const timer = setInterval(() => {
      setTotalSeconds((prev) => (prev > 0 ? prev - 1 : 2 * 3600 + 45 * 60 + 18));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="relative pt-20 pb-8 px-2 sm:px-4 text-center overflow-hidden">
      {/* Hero Master Container with Elegant Dark Styling */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0a2a4a] via-[#081b30] to-[#051525] border border-gray-800 p-6 sm:p-10 shadow-[0_10px_40px_rgba(0,0,0,0.6)] flex flex-col items-center">
        {/* Ambient Glows */}
        <div className="absolute right-[-20px] top-[-20px] w-96 h-96 bg-[#00E5FF] opacity-10 blur-[100px] pointer-events-none" />
        <div className="absolute left-[-20px] bottom-[-20px] w-80 h-80 bg-[#FFD700] opacity-5 blur-[90px] pointer-events-none" />
        <div className="absolute right-6 bottom-4 text-[120px] sm:text-[160px] opacity-10 rotate-12 select-none pointer-events-none">🎰</div>

        <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center">
          {/* Top Badge */}
          <div 
            id="hero-badge-platform"
            className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#00e5ff]/10 border border-[#00e5ff]/30 text-[#00e5ff] text-[11px] font-bold uppercase tracking-wider rounded-full mb-4 shadow-[0_0_15px_rgba(0,229,255,0.2)]"
          >
            <Flame className="w-3.5 h-3.5 text-[#ffd700]" />
            <span>नेपालको #१ गेमिङ प्लेटफर्म</span>
          </div>

          {/* Main Title */}
          <h1 
            id="hero-main-title"
            className="text-3xl sm:text-5xl font-black mb-3 leading-tight tracking-tight text-white animate-fade-up"
          >
            जेति खेल्नुहोस्,<br />
            <span className="text-[#ffd700]">उति जित्नुहोस्</span>
          </h1>

          {/* Subtitle */}
          <p className="text-gray-400 text-xs sm:text-sm max-w-md mb-6 leading-relaxed animate-fade-up">
            १७,०००+ खेलहरू र तत्काल भुक्तानी। अहिले दर्ता गर्नुहोस् र ५००% सम्म स्वागत बोनस पाउनुहोस्।
          </p>

          {/* Bonus Countdown Box */}
          <div 
            id="hero-timer-box"
            className="w-full max-w-xs p-3.5 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 shadow-lg mb-5 animate-fade-up"
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#ffd700] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
              <span>🎁 स्वागत बोनस सकिन बाँकी</span>
            </div>

            <div className="flex justify-center items-center gap-2">
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="hours-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(hours)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">घण्टा</span>
              </div>
              <span className="text-sm font-bold text-[#00e5ff]/60">:</span>
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="minutes-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(minutes)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">मिनेट</span>
              </div>
              <span className="text-sm font-bold text-[#00e5ff]/60">:</span>
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="seconds-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(seconds)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">सेकेन्ड</span>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 my-2 w-full py-2.5 px-4 rounded-xl bg-[#111113]/80 border border-gray-800">
            <div>
              <div className="text-sm sm:text-base font-black text-[#ffd700]">५.६ लाख+</div>
              <div className="text-[10px] text-gray-500">सक्रिय खेलाडी</div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-sm sm:text-base font-black text-[#ffd700]">१७ हजार+</div>
              <div className="text-[10px] text-gray-500">खेलहरू</div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-sm sm:text-base font-black text-[#ffd700]">२४/७</div>
              <div className="text-[10px] text-gray-500">सपोर्ट</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs mt-4">
            <button
              id="hero-cta-start"
              onClick={() => onOpenAuth('register')}
              className="w-full py-3 px-6 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span>अहिले नै खेल्नुहोस्</span>
            </button>
            <button
              id="hero-cta-download"
              onClick={onOpenDownload}
              className="w-full py-3 px-6 rounded-xl font-bold text-xs sm:text-sm border border-gray-700 text-gray-200 bg-[#1A1A1C] hover:bg-gray-800 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-[#00e5ff]" />
              <span>एप डाउनलोड</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
