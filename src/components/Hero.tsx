import React, { useEffect, useState } from 'react';
import { AuthMode } from '../types';
import { Sparkles, ShieldCheck, Zap, Globe, ArrowRight, Play } from 'lucide-react';
import { GoogleGIcon } from './GoogleAuthButton';

interface HeroProps {
  isLoggedIn?: boolean;
  onOpenAuth: (mode: AuthMode) => void;
  onOpenDeposit: () => void;
  onExploreGames: () => void;
  onOpenCompliance: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  isLoggedIn = false,
  onOpenAuth,
  onOpenDeposit,
  onExploreGames,
  onOpenCompliance,
}) => {
  // Bonus countdown timer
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
    <section className="relative pt-14 sm:pt-16 pb-6 px-2 sm:px-4 text-center overflow-hidden">
      {/* Hero Master Container */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#071d2b] via-[#081726] to-[#04121d] border border-gray-800 p-6 sm:p-10 shadow-[0_10px_40px_rgba(0,0,0,0.6)] flex flex-col items-center">
        {/* Ambient Glows */}
        <div className="absolute right-[-20px] top-[-20px] w-96 h-96 bg-[#00E5FF] opacity-10 blur-[100px] pointer-events-none" />
        <div className="absolute left-[-20px] bottom-[-20px] w-80 h-80 bg-[#10B981] opacity-10 blur-[90px] pointer-events-none" />
        <div className="absolute right-6 bottom-4 text-[120px] sm:text-[160px] opacity-10 rotate-12 select-none pointer-events-none">₮</div>

        <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
          {/* Top International License Badge */}
          <div 
            id="hero-badge-platform"
            onClick={onOpenCompliance}
            className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider rounded-full mb-4 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:bg-emerald-500/20 transition-all"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Curacao Licensed Aviator Arena</span>
            <span className="text-[9px] bg-emerald-400/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
              TRC-20 USDT
            </span>
          </div>

          {/* Main Title */}
          <h1 
            id="hero-main-title"
            className="text-3xl sm:text-5xl font-black mb-3 leading-tight tracking-tight text-white animate-fade-up"
          >
            Aviator Crypto Crash<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">
              Up to 10,000x Flight Multipliers
            </span>
          </h1>

          {/* Subtitle & Jurisdiction Notice */}
          <p className="text-gray-300 text-xs sm:text-sm max-w-lg mb-6 leading-relaxed animate-fade-up font-normal">
            Real-time radar flight simulator with instant automated cashouts. Deposit zero-fee <strong className="text-emerald-400">USDT (TRC-20)</strong> and verify every round with SHA-256 provably fair seeds.
          </p>

          {/* Bonus Countdown Box */}
          <div 
            id="hero-timer-box"
            className="w-full max-w-sm p-3.5 rounded-2xl bg-black/50 backdrop-blur-md border border-emerald-500/20 shadow-lg mb-5 animate-fade-up"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#ffd700] mb-2 px-1">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#ffd700]" />
                <span>🎁 200% First USDT Deposit Bonus</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">Up to $1,000 USDT</span>
            </div>

            <div className="flex justify-center items-center gap-2">
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="hours-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(hours)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">Hours</span>
              </div>
              <span className="text-sm font-bold text-[#00e5ff]/60">:</span>
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="minutes-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(minutes)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">Mins</span>
              </div>
              <span className="text-sm font-bold text-[#00e5ff]/60">:</span>
              <div className="flex-1 py-1.5 px-1 rounded-xl bg-[#111113] border border-gray-800">
                <span id="seconds-display" className="block text-lg font-mono font-extrabold text-[#00e5ff]">
                  {pad(seconds)}
                </span>
                <span className="text-[9px] text-gray-500 uppercase font-semibold">Secs</span>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-around gap-2 sm:gap-6 my-2 w-full py-2.5 px-4 rounded-xl bg-[#111113]/80 border border-gray-800">
            <div>
              <div className="text-sm sm:text-base font-black text-emerald-400">$34.8M+</div>
              <div className="text-[10px] text-gray-400">Total Volume</div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-sm sm:text-base font-black text-[#00e5ff]">✈️ Aviator Crash</div>
              <div className="text-[10px] text-gray-400">Up to 10,000x Multiplier</div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-sm sm:text-base font-black text-[#ffd700]">SHA-256</div>
              <div className="text-[10px] text-gray-400">Provably Fair</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md mt-4">
            {!isLoggedIn ? (
              <>
                <button
                  id="hero-cta-google-signup"
                  onClick={() => onOpenAuth('register')}
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-sm bg-white hover:bg-gray-100 text-[#3c4043] border border-[#dadce0] shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_20px_rgba(66,133,244,0.35)] active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <GoogleGIcon className="w-5 h-5" />
                  </div>
                  <span>Sign up with Google</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-extrabold tracking-wide uppercase">
                    +200%
                  </span>
                </button>
                <button
                  id="hero-cta-google-signin"
                  onClick={() => onOpenAuth('login')}
                  className="w-full sm:w-auto sm:min-w-[120px] py-3.5 px-5 rounded-xl font-bold text-sm border border-gray-700 text-gray-200 bg-[#1A1A1C] hover:bg-gray-800 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 text-[#00e5ff]" />
                </button>
              </>
            ) : (
              <>
                <button
                  id="hero-cta-deposit"
                  onClick={onOpenDeposit}
                  className="w-full py-3 px-6 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Deposit USDT (TRC-20)</span>
                </button>
                <button
                  id="hero-cta-explore"
                  onClick={onExploreGames}
                  className="w-full py-3 px-6 rounded-xl font-bold text-xs sm:text-sm border border-gray-700 text-gray-200 bg-[#1A1A1C] hover:bg-gray-800 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-[#00e5ff] text-[#00e5ff]" />
                  <span>Launch Aviator Crash</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
