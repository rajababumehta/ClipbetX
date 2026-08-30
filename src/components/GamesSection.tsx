import React, { useState } from 'react';
import { GameCategory, GameItem } from '../types';
import { POPULAR_GAMES } from '../data/games';
import { Play, Search, Zap, Star, Users, Lock, ShieldCheck, UserPlus } from 'lucide-react';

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
  const [activeCategory, setActiveCategory] = useState<GameCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedGames, setLikedGames] = useState<Record<string, boolean>>({});

  const categories: { id: GameCategory; label: string; icon: string }[] = [
    { id: 'all', label: 'All Games', icon: '🌟' },
    { id: 'crypto', label: 'Crypto Originals', icon: '⚡' },
    { id: 'hard', label: 'Provably Fair', icon: '🛡️' },
    { id: 'slots', label: 'Crypto Slots', icon: '🎰' },
    { id: 'live', label: 'Live 4K Dealer', icon: '🎥' },
    { id: 'cards', label: 'Table & Cards', icon: '🃏' },
    { id: 'sports', label: 'Sportsbook', icon: '⚽' },
  ];

  const filteredGames = POPULAR_GAMES.filter((game) => {
    let matchesCategory = true;
    if (activeCategory === 'hard') {
      matchesCategory = !!game.isHardMode || !!game.provablyFair;
    } else if (activeCategory !== 'all') {
      matchesCategory = game.category === activeCategory;
    }

    const matchesSearch =
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setLikedGames((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCardClick = (game: GameItem) => {
    if (!isLoggedIn) {
      onRequireAuth();
    } else {
      onSelectGame(game);
    }
  };

  return (
    <section id="games-section" className="py-8 px-2 sm:px-4 max-w-6xl mx-auto">
      {/* Title with Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide flex items-center gap-2">
            <span className="w-1.5 h-6 bg-gradient-to-b from-[#00e5ff] to-[#10b981] rounded-full"></span>
            <span>Crypto Gaming Hub</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#1A1A1C] text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>USDT TRC-20</span>
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {POPULAR_GAMES.length} Interactive Games • Instant crypto settlement & cryptographic SHA-256 verification.
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff]" />
          <span>Curacao Regulated • 96.0% - 99.5% RTP</span>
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
                <span>Sign Up or Log In to Play Games</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] uppercase font-mono">
                  Locked
                </span>
              </h4>
              <p className="text-[11px] text-gray-400">
                To place USDT bets and access real-time game engines, please First Sign Up or Sign In.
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

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`tab-${cat.id}`}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] border-transparent shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'bg-[#161618] text-gray-400 border-gray-800 hover:bg-[#1A1A1C] hover:text-white'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Filter Bar */}
      <div className="relative mb-5">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search 15+ games (e.g. Aviator, Mines, Plinko, Chicken, Tiger, Blackjack, Roulette, Limbo)..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-[#00e5ff] transition-all"
        />
        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-2 text-xs text-gray-500 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4" id="gamesGrid">
        {filteredGames.map((game, index) => {
          const isLiked = !!likedGames[game.id];
          return (
            <div
              key={game.id}
              id={`game-card-${game.id}`}
              data-cat={game.category}
              onClick={() => handleCardClick(game)}
              className="group relative bg-[#161618] rounded-xl overflow-hidden border border-gray-800 hover:border-[#00e5ff]/50 hover:shadow-[0_8px_25px_rgba(0,229,255,0.15)] active:scale-[0.97] transition-all cursor-pointer flex flex-col"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Top Card Banner Visual */}
              <div
                className={`relative h-24 sm:h-32 bg-gradient-to-br ${game.accentColor} flex items-center justify-center overflow-hidden`}
              >
                {/* Visual Icon */}
                <div className="text-4xl sm:text-5xl filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] group-hover:scale-110 transition-transform duration-300">
                  {game.icon}
                </div>

                {/* Badge Tag */}
                {game.badge && (
                  <div
                    className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 backdrop-blur-sm border bg-[#111113]/85 border-gray-700 text-[#00e5ff]"
                  >
                    {game.provablyFair ? (
                      <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                    ) : (
                      <Zap className="w-2.5 h-2.5 text-[#ffd700]" />
                    )}
                    <span>{game.badge}</span>
                  </div>
                )}

                {/* Favorite Button */}
                <button
                  onClick={(e) => toggleLike(e, game.id)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-[#111113]/70 hover:bg-[#111113] border border-gray-800 text-[#ffd700] transition-colors"
                >
                  <Star
                    className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#ffd700]' : 'opacity-70'}`}
                  />
                </button>

                {/* Hover Play Overlay */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200">
                  <div className={`px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1 shadow-lg ${
                    isLoggedIn 
                      ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018]' 
                      : 'bg-amber-500 text-black'
                  }`}>
                    {isLoggedIn ? (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Play in USDT</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Sign Up to Play</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Game Info Details */}
              <div className="p-3 flex-1 flex flex-col justify-between bg-[#161618]">
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-gray-200 group-hover:text-[#00e5ff] transition-colors truncate flex items-center justify-between">
                    <span className="truncate">{game.title}</span>
                    {!isLoggedIn && (
                      <Lock className="w-3 h-3 text-amber-400 flex-shrink-0 ml-1 opacity-75" />
                    )}
                  </h4>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[10px] text-gray-400 uppercase truncate">
                      {game.subtitle}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold flex-shrink-0">
                      {game.rtp} RTP
                    </span>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-[10px]">
                  <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                    <span>Min ${game.minBetUsdt.toFixed(2)} USDT</span>
                  </span>
                  <span className="text-gray-400 flex items-center gap-1">
                    <Users className="w-2.5 h-2.5 text-gray-500" />
                    {game.playersCount}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredGames.length === 0 && (
        <div className="text-center py-12 bg-[#161618] rounded-2xl border border-gray-800">
          <p className="text-sm text-gray-400">No games matched your search.</p>
          <button
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1A1A1C] text-[#00e5ff] border border-gray-800 hover:border-gray-700"
          >
            Show All Games
          </button>
        </div>
      )}
    </section>
  );
};
