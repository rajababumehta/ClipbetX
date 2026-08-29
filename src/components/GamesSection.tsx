import React, { useState } from 'react';
import { GameCategory, GameItem } from '../types';
import { POPULAR_GAMES } from '../data/games';
import { Play, Search, Zap, Star, Users, Flame } from 'lucide-react';

interface GamesSectionProps {
  onSelectGame: (game: GameItem) => void;
}

export const GamesSection: React.FC<GamesSectionProps> = ({ onSelectGame }) => {
  const [activeCategory, setActiveCategory] = useState<GameCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedGames, setLikedGames] = useState<Record<string, boolean>>({});

  const categories: { id: GameCategory; label: string; icon: string }[] = [
    { id: 'all', label: 'सबै खेल', icon: '🌟' },
    { id: 'hard', label: 'Hard Mode', icon: '🔥' },
    { id: 'slots', label: 'स्लट', icon: '🎰' },
    { id: 'live', label: 'लाइभ', icon: '🎥' },
    { id: 'sports', label: 'स्पोर्ट्स', icon: '⚽' },
    { id: 'cards', label: 'कार्ड', icon: '🃏' },
  ];

  const filteredGames = POPULAR_GAMES.filter((game) => {
    let matchesCategory = true;
    if (activeCategory === 'hard') {
      matchesCategory = !!game.isHardMode;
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

  return (
    <section id="games-section" className="py-8 px-2 sm:px-4 max-w-5xl mx-auto">
      {/* Title with Indicator */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide flex items-center gap-2">
          <span className="w-1.5 h-6 bg-[#00e5ff] rounded-full"></span>
          <span>खेल छान्नुहोस् (Hard Mode)</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#1A1A1C] text-[#00e5ff] border border-gray-800 font-semibold">
            {filteredGames.length}
          </span>
        </h2>
        <span className="text-xs text-gray-400 hidden sm:inline-block">
          ठूलो स्क्रिन + गाह्रो खेलहरू (Demo)
        </span>
      </div>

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
                  ? cat.id === 'hard'
                    ? 'bg-red-500 text-white border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                    : 'bg-[#00e5ff] text-[#001018] border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.25)]'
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
          placeholder="खेल खोज्नुहोस् (उदा. Aviator, Chicken, Dice, Tiger, Card)..."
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

      {/* Games Grid (Grid 2 on mobile, 3/4 on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4" id="gamesGrid">
        {filteredGames.map((game, index) => {
          const isLiked = !!likedGames[game.id];
          return (
            <div
              key={game.id}
              id={`game-card-${game.id}`}
              data-cat={game.category}
              onClick={() => onSelectGame(game)}
              className="group relative bg-[#161618] rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 hover:shadow-[0_8px_25px_rgba(0,0,0,0.5)] active:scale-[0.97] transition-all cursor-pointer flex flex-col"
              style={{ animationDelay: `${index * 0.08}s` }}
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
                    className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 backdrop-blur-sm border ${
                      game.isHardMode
                        ? 'bg-red-950/80 border-red-500/40 text-red-400'
                        : 'bg-[#111113]/85 border-gray-700 text-[#00e5ff]'
                    }`}
                  >
                    {game.isHardMode ? (
                      <Flame className="w-2.5 h-2.5 text-red-400" />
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
                  <div className="px-3 py-1.5 rounded-full bg-[#00e5ff] text-[#001018] font-bold text-xs flex items-center gap-1 shadow-lg">
                    <Play className="w-3 h-3 fill-current" />
                    <span>खेल्नुहोस्</span>
                  </div>
                </div>
              </div>

              {/* Game Info Details */}
              <div className="p-3 flex-1 flex flex-col justify-between bg-[#161618]">
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-gray-200 group-hover:text-[#00e5ff] transition-colors truncate">
                    {game.title}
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
                  <span className="text-[#ffd700] font-bold">
                    बेट Rs.{game.minBet || 20}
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
          <p className="text-sm text-gray-400">कुनै खेल फेला परेन।</p>
          <button
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1A1A1C] text-[#00e5ff] border border-gray-800 hover:border-gray-700"
          >
            सबै खेलहरू हेर्नुहोस्
          </button>
        </div>
      )}
    </section>
  );
};
