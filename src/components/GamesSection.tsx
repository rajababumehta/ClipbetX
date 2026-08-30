import React, { useState } from 'react';
import { GameItem } from '../types';
import { POPULAR_GAMES } from '../data/games';
import { Play, Zap, Star, Users, Lock, ShieldCheck, UserPlus, Flame, Award, Radio } from 'lucide-react';

interface GamesSectionProps {
  isLoggedIn: boolean;
  onSelectGame: (game: GameItem) => void;
  onRequireAuth: () => void;
}

export const GamesSection: React.FC<GamesSectionProps> = ({ 
  isLoggedIn, 
  onSelectGame, 
  onRequireAuth 
}) => {
  const [isLiked, setIsLiked] = useState(true);
  const aviatorGame = POPULAR_GAMES[0];

  const handleLaunch = () => {
    if (!isLoggedIn) {
      onRequireAuth();
    } else if (aviatorGame) {
      onSelectGame(aviatorGame);
    }
  };

  if (!aviatorGame) return null;

  return (
    <section id="games-section" className="py-8 px-2 sm:px-4 max-w-6xl mx-auto">
      {/* Title with Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide flex items-center gap-2">
            <span className="w-1.5 h-6 bg-gradient-to-b from-[#00e5ff] to-[#10b981] rounded-full"></span>
            <span>Aviator Crypto Crash Arena</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#1A1A1C] text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>USDT TRC-20</span>
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time radar flight simulation • Instant cashouts • SHA-256 cryptographic provably fair verification.
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff]" />
          <span>Curacao Regulated • 97.0% Certified RTP</span>
        </div>
      </div>

      {/* Guest Warning Banner if Not Logged In */}
      {!isLoggedIn && (
        <div className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-[#161618] to-emerald-950/40 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <span>Sign Up or Log In to Play Aviator</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] uppercase font-mono">
                  Locked
                </span>
              </h4>
              <p className="text-[11px] text-gray-400">
                To place USDT bets and access the real-time flight radar cockpit, please First Sign Up or Sign In.
              </p>
            </div>
          </div>
          <button
            onClick={onRequireAuth}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(0,229,255,0.25)] flex-shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>1. First Sign Up / Login</span>
          </button>
        </div>
      )}

      {/* Main Aviator Showcase Card Arena */}
      <div 
        id="aviator-main-arena-card"
        onClick={handleLaunch}
        className="relative group bg-gradient-to-b from-[#161618] via-[#111113] to-[#0a0a0c] rounded-3xl p-5 sm:p-8 border border-gray-800 hover:border-[#00e5ff]/50 shadow-[0_10px_35px_rgba(0,0,0,0.6)] cursor-pointer transition-all duration-300 overflow-hidden"
      >
        {/* Radar Backdrop Ambient Lines */}
        <div className="absolute inset-0 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />
        <div className="absolute right-[-40px] top-[-40px] w-80 h-80 bg-rose-500/10 blur-[90px] pointer-events-none" />
        <div className="absolute left-[-40px] bottom-[-40px] w-80 h-80 bg-[#00e5ff]/10 blur-[90px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left Column: Game Title, Description & Badges */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold mb-3">
              <Radio className="w-3.5 h-3.5 animate-pulse text-rose-400" />
              <span>LIVE FLIGHT RADAR ENGINE</span>
            </div>

            <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight flex items-center justify-center lg:justify-start gap-3">
              <span className="text-4xl sm:text-5xl animate-bounce">✈️</span>
              <span>Aviator Crypto Crash</span>
            </h3>

            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl leading-relaxed">
              Watch the plane ascend in real-time as the flight multiplier climbs up to <strong className="text-[#00e5ff]">10,000x</strong>. 
              Cash out before the plane flies away to lock in your USDT profits!
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mt-4">
              <span className="px-3 py-1 rounded-xl bg-[#1d1d22] border border-gray-700 text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>SHA-256 Provably Fair</span>
              </span>
              <span className="px-3 py-1 rounded-xl bg-[#1d1d22] border border-gray-700 text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Dual Mode: Bet & Free Watch</span>
              </span>
              <span className="px-3 py-1 rounded-xl bg-[#1d1d22] border border-gray-700 text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-cyan-400" />
                <span>Min $1.00 USDT • Instant Exit</span>
              </span>
            </div>

            {/* Key Specs Grid */}
            <div className="grid grid-cols-3 gap-3 mt-6 max-w-md mx-auto lg:mx-0 text-center">
              <div className="p-2.5 rounded-2xl bg-[#18181c] border border-gray-800">
                <span className="block text-[10px] text-gray-400 font-semibold uppercase">RTP</span>
                <span className="text-sm sm:text-base font-black text-emerald-400 font-mono">97.0%</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#18181c] border border-gray-800">
                <span className="block text-[10px] text-gray-400 font-semibold uppercase">Max Payout</span>
                <span className="text-sm sm:text-base font-black text-[#00e5ff] font-mono">10,000x</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#18181c] border border-gray-800">
                <span className="block text-[10px] text-gray-400 font-semibold uppercase">Active Pilots</span>
                <span className="text-sm sm:text-base font-black text-[#ffd700] font-mono">18.4k</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Launch Preview Visual */}
          <div className="w-full lg:w-96 flex flex-col items-center">
            <div className="relative w-full h-48 sm:h-56 rounded-2xl bg-gradient-to-b from-[#061524] to-[#020a12] border-2 border-gray-800 group-hover:border-[#00e5ff]/60 overflow-hidden flex flex-col items-center justify-center shadow-2xl transition-all">
              {/* Radar Grid Lines */}
              <div className="absolute inset-0 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

              {/* Ascending Red Curve Simulator Visual */}
              <div className="absolute bottom-6 left-6 text-rose-500 font-mono text-xs opacity-60">
                ↗ Trajectory Active
              </div>

              <div className="text-center z-10 select-none">
                <div className="text-5xl sm:text-6xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-500 to-[#00e5ff] tracking-tight animate-pulse">
                  5.42x
                </div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1 block">
                  Live Flight Multiplier
                </span>
              </div>

              {/* Glowing Jet Icon */}
              <div className="absolute top-6 right-8 text-3xl filter drop-shadow-[0_0_15px_rgba(244,63,94,0.8)] animate-bounce">
                ✈️
              </div>

              {/* Hover Launch Trigger Overlay */}
              <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-200">
                <div className="px-5 py-2.5 rounded-full font-black text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_25px_rgba(0,229,255,0.6)] flex items-center gap-2">
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isLoggedIn ? 'ENTER FLIGHT RADAR' : 'SIGN UP TO PLAY'}</span>
                </div>
              </div>
            </div>

            {/* Big Launch CTA Button */}
            <button
              onClick={handleLaunch}
              className="w-full mt-4 py-4 px-6 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#00e5ff] text-[#001018] shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{isLoggedIn ? 'LAUNCH AVIATOR ARENA ($1.00 USDT)' : '1. FIRST SIGN UP TO PLAY AVIATOR'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

