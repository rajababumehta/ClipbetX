import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Flame, Sparkles, Smile, ShieldCheck, Heart, ThumbsUp, Rocket } from 'lucide-react';
import { UserProfile } from '../types';
import { triggerTelegramHaptic } from '../utils/telegram';

interface ChatMessage {
  id: string;
  sender: string;
  avatar?: string;
  text: string;
  time: string;
  isSystem?: boolean;
  isWin?: boolean;
  winAmount?: number;
  multiplier?: number;
  isMe?: boolean;
}

interface LiveGameChatProps {
  user: UserProfile;
  currentMultiplier: number;
  phase: 'countdown' | 'flying' | 'crashed';
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sender: 'Satoshi_Pilot',
    text: 'Let’s go for 10x today pilots! 🚀',
    time: '12:01',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&auto=format&fit=crop&q=80',
  },
  {
    id: '2',
    sender: 'System_Radar',
    text: 'Round #10482 launched with Provably Fair SHA-512 enabled.',
    time: '12:02',
    isSystem: true,
  },
  {
    id: '3',
    sender: 'Elena_Crypto',
    text: 'Cashed out 5.40x on panel 2!! 💰💰',
    time: '12:03',
    isWin: true,
    multiplier: 5.4,
    winAmount: 270,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&auto=format&fit=crop&q=80',
  },
  {
    id: '4',
    sender: 'Dubai_Whale',
    text: 'Holding for 20x 💎🙌',
    time: '12:04',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=60&auto=format&fit=crop&q=80',
  },
];

const RANDOM_CHAT_SNIPPETS = [
  'Nice run! ✈️',
  'Cashed @ 2.5x safe game',
  'Let it fly to the moon! 🌙',
  'Who is holding past 10x? 🔥',
  'GG everyone 🚀',
  'Auto-cashout saved my stake haha',
  'Tron instant payout arrived in 2s ⚡',
  'Next round going big!',
  'Aviator algorithm is on fire today',
  'LFG pilots! 🛫',
];

export const LiveGameChat: React.FC<LiveGameChatProps> = ({ user, currentMultiplier, phase }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputMsg, setInputMsg] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Simulate incoming community chat messages periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.45) {
        const randomText = RANDOM_CHAT_SNIPPETS[Math.floor(Math.random() * RANDOM_CHAT_SNIPPETS.length)];
        const names = ['Alex_TRC20', 'Maria_VIP', 'Kavita_Win', 'Trader_Max', 'AlphaPilot', 'Zack_88'];
        const randomName = names[Math.floor(Math.random() * names.length)];

        const newMsg: ChatMessage = {
          id: Date.now().toString(),
          sender: randomName,
          text: randomText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev.slice(-40), newMsg]);
      }
    }, 5500);

    return () => clearInterval(interval);
  }, []);

  // Announce big crash in chat when flight ends
  useEffect(() => {
    if (phase === 'crashed') {
      const crashMsg: ChatMessage = {
        id: `crash_${Date.now()}`,
        sender: 'Radar Bot',
        text: `💥 Plane flew away at ${currentMultiplier.toFixed(2)}x`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSystem: true,
      };
      setMessages((prev) => [...prev.slice(-40), crashMsg]);
    }
  }, [phase]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    triggerTelegramHaptic('light');

    const myMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: user.name || (user.googleEmail ? user.googleEmail.split('@')[0] : 'You'),
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
      avatar: user.googlePhotoUrl || user.avatarUrl,
    };

    setMessages((prev) => [...prev.slice(-40), myMsg]);
    setInputMsg('');
  };

  const handleQuickEmoji = (emoji: string) => {
    triggerTelegramHaptic('selection');
    setInputMsg((prev) => prev + emoji);
  };

  return (
    <div className="flex flex-col h-[380px] bg-[#121214] border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Chat Header */}
      <div className="px-3.5 py-2.5 bg-[#161618] border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-[#00e5ff]" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Live Pilot Radio</span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-semibold">
                1,429 Online
              </span>
            </h4>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-[10px] text-gray-400 font-mono">TG Sync</span>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.isMe ? 'items-end' : m.isSystem ? 'items-center my-1' : 'items-start'
            }`}
          >
            {m.isSystem ? (
              <div className="px-2.5 py-1 rounded-full bg-gray-800/60 border border-gray-700/50 text-[10px] text-gray-300 font-mono flex items-center gap-1.5">
                <span>{m.text}</span>
              </div>
            ) : (
              <div
                className={`max-w-[85%] rounded-2xl p-2.5 ${
                  m.isMe
                    ? 'bg-gradient-to-r from-red-600/90 to-rose-700 text-white rounded-br-none shadow-md shadow-red-900/20'
                    : m.isWin
                    ? 'bg-emerald-950/40 border border-emerald-500/40 text-gray-100 rounded-bl-none'
                    : 'bg-[#1A1A1D] border border-gray-800 text-gray-200 rounded-bl-none'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5">
                    {m.avatar && (
                      <img src={m.avatar} alt="" className="w-4 h-4 rounded-full object-cover" />
                    )}
                    <span
                      className={`text-[10px] font-bold ${
                        m.isMe
                          ? 'text-amber-200'
                          : m.isWin
                          ? 'text-emerald-400'
                          : 'text-[#00e5ff]'
                      }`}
                    >
                      {m.sender}
                    </span>
                  </div>
                  <span className="text-[9px] text-gray-400 font-mono">{m.time}</span>
                </div>
                <div className="text-[11px] leading-relaxed break-words">{m.text}</div>
                {m.isWin && m.multiplier && (
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-400 font-mono font-bold">
                    <Sparkles className="w-3 h-3" />
                    <span>Won +${m.winAmount} USDT @ {m.multiplier.toFixed(2)}x</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Emojis Bar */}
      <div className="px-3 py-1 bg-[#161618]/80 border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {['🚀', '🔥', '💰', '👑', '💎', '🎉', '✈️', '⚡'].map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => handleQuickEmoji(emoji)}
            className="px-2 py-0.5 rounded-lg bg-[#1F1F23] hover:bg-gray-700 text-xs transition-colors shrink-0 active:scale-90"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Chat Input Form */}
      <form onSubmit={handleSend} className="p-2 bg-[#161618] border-t border-gray-800 flex items-center gap-2">
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Send radio message..."
          className="flex-1 px-3 py-2 rounded-xl bg-[#0C0C0E] border border-gray-800 text-gray-200 text-xs focus:outline-none focus:border-[#00e5ff] placeholder:text-gray-500"
        />
        <button
          type="submit"
          disabled={!inputMsg.trim()}
          className="p-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:hover:bg-red-600 text-white transition-all shadow-md active:scale-95 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
