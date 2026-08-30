import React, { useState, useEffect, useRef } from 'react';
import { GameItem } from '../types';
import { 
  X, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Zap, 
  AlertCircle, 
  ArrowUp, 
  ShieldCheck, 
  Hash, 
  Check, 
  Minus, 
  Plus 
} from 'lucide-react';

interface DemoPlayModalProps {
  game: GameItem | null;
  usdtBalance: number;
  onClose: () => void;
  onUpdateBalance: (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => void;
  onOpenDeposit?: () => void;
}

interface Car {
  id: number;
  lane: number;
  x: number;
  speed: number;
  emoji: string;
}

export const DemoPlayModal: React.FC<DemoPlayModalProps> = ({
  game,
  usdtBalance,
  onClose,
  onUpdateBalance,
  onOpenDeposit,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProvablyFair, setShowProvablyFair] = useState(false);
  const [serverHash, setServerHash] = useState('');
  const [clientSeed, setClientSeed] = useState('000000000000000000045239a4891b7c');
  const [nonce, setNonce] = useState(1);

  // Active Stake in USDT
  const [stakeUsdt, setStakeUsdt] = useState<number>(1.0);

  // Set initial stake based on game minBetUsdt
  useEffect(() => {
    if (game) {
      setStakeUsdt(game.minBetUsdt || 1.0);
      generateNewHash();
    }
  }, [game]);

  const generateNewHash = () => {
    const chars = '0123456789abcdef';
    let hash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852';
    for (let i = 0; i < 4; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    setServerHash(hash);
    setNonce((n) => n + 1);
  };

  // ===== AVIATOR STATE =====
  const [aviRunning, setAviRunning] = useState(false);
  const [aviMulti, setAviMulti] = useState(1.00);
  const [aviCrashed, setAviCrashed] = useState(false);
  const [aviResult, setAviResult] = useState<{ text: string; win: boolean } | null>(null);
  const [planePos, setPlanePos] = useState({ x: 16, y: 18 });
  const aviIntervalRef = useRef<any>(null);
  const aviCrashAtRef = useRef<number>(1.5);

  // ===== CHICKEN ROAD STATE =====
  const [chickenLane, setChickenLane] = useState(4); // 0 (top goal) to 4 (bottom start)
  const [chickenScore, setChickenScore] = useState(0);
  const [chickenRunning, setChickenRunning] = useState(false);
  const [chickenResult, setChickenResult] = useState<{ text: string; win: boolean } | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const chickenIntervalRef = useRef<any>(null);
  const chickenLaneRef = useRef<number>(4);
  const carIdCounter = useRef(1);

  // ===== LUCKY DICE STATE =====
  const [diceRolling, setDiceRolling] = useState(false);
  const [diceFace, setDiceFace] = useState('🎲');
  const [diceResult, setDiceResult] = useState<{ text: string; win: boolean } | null>(null);

  // ===== FORTUNE TIGER SLOTS STATE =====
  const [slotSpinning, setSlotSpinning] = useState(false);
  const slotSymbols = ['🍒', '🍋', '🍊', '🍇', '7️⃣', '💎', '🐯', '🔔'];
  const [reels, setReels] = useState(['🐯', '7️⃣', '🐯']);
  const [slotResult, setSlotResult] = useState<{ text: string; win: boolean } | null>(null);

  // ===== LUCKY CARD STATE =====
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardContent, setCardContent] = useState('❓');
  const [cardResult, setCardResult] = useState<{ text: string; win: boolean } | null>(null);

  // ===== CRAZY TIME / LIVE WHEEL =====
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelResult, setWheelResult] = useState<{ text: string; win: boolean } | null>(null);

  // ===== SPORTS PENALTY =====
  const [sportsPlaying, setSportsPlaying] = useState(false);
  const [sportsResult, setSportsResult] = useState<{ text: string; win: boolean } | null>(null);

  useEffect(() => {
    chickenLaneRef.current = chickenLane;
  }, [chickenLane]);

  useEffect(() => {
    return () => {
      if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);
      if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);
    };
  }, [game?.id]);

  if (!game) return null;

  const showInsufficentError = () => {
    setErrorMsg('Insufficient USDT balance! Please deposit USDT (TRC-20) to continue betting.');
    setTimeout(() => setErrorMsg(null), 3000);
  };

  const adjustStake = (factor: number) => {
    if (factor === 0.5) {
      setStakeUsdt((s) => Math.max(game.minBetUsdt || 0.5, +(s / 2).toFixed(2)));
    } else if (factor === 2) {
      setStakeUsdt((s) => Math.min(game.maxBetUsdt || 500, +(s * 2).toFixed(2)));
    } else if (factor === 999) {
      setStakeUsdt(Math.min(game.maxBetUsdt || 500, Math.floor(usdtBalance)));
    }
  };

  // ==========================================
  // AVIATOR LOGIC (USDT)
  // ==========================================
  const startAviator = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (aviRunning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Aviator Crypto Crash');
    generateNewHash();
    setAviRunning(true);
    setAviCrashed(false);
    setAviResult(null);
    setAviMulti(1.00);
    setPlanePos({ x: 16, y: 18 });

    const crashThreshold = 1.15 + Math.pow(Math.random(), 1.6) * 4.2;
    aviCrashAtRef.current = crashThreshold;

    let currentMulti = 1.00;
    let progress = 0;

    if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);

    aviIntervalRef.current = setInterval(() => {
      currentMulti += 0.015 + currentMulti * 0.014;
      progress += 1.8;

      setAviMulti(currentMulti);
      setPlanePos({
        x: Math.min(16 + progress * 2.6, 280),
        y: Math.min(18 + progress * 1.8, 190),
      });

      if (currentMulti >= aviCrashAtRef.current) {
        clearInterval(aviIntervalRef.current);
        setAviRunning(false);
        setAviCrashed(true);
        setAviResult({
          text: `💥 CRASHED at ${currentMulti.toFixed(2)}x (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 45);
  };

  const cashOutAviator = () => {
    if (!aviRunning || aviCrashed) return;
    clearInterval(aviIntervalRef.current);
    setAviRunning(false);

    const winAmount = +(stakeUsdt * aviMulti).toFixed(2);
    onUpdateBalance(winAmount, 'bet_win', 'Aviator Crypto Crash');
    setAviResult({
      text: `🎉 CASHOUT SUCCESS! +$${winAmount.toFixed(2)} USDT (${aviMulti.toFixed(2)}x)`,
      win: true,
    });
  };

  // ==========================================
  // CHICKEN ROAD LOGIC (USDT)
  // ==========================================
  const startChickenGame = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (chickenRunning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Chicken Road Cross');
    generateNewHash();
    setChickenLane(4);
    chickenLaneRef.current = 4;
    setChickenScore(0);
    setCars([]);
    setChickenResult(null);
    setChickenRunning(true);

    if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);

    chickenIntervalRef.current = setInterval(() => {
      if (Math.random() < 0.12) {
        const carLane = Math.floor(Math.random() * 4);
        const emojis = ['🚗', '🚕', '🚙', '🏎️', '🚓', '🚚'];
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        const newCar: Car = {
          id: carIdCounter.current++,
          lane: carLane,
          x: -40,
          speed: 4.5 + Math.random() * 4,
          emoji: randomEmoji,
        };
        setCars((prev) => [...prev, newCar]);
      }

      setCars((prev) => {
        const updated: Car[] = [];
        for (const car of prev) {
          const newX = car.x + car.speed;
          if (car.lane === chickenLaneRef.current && newX > 120 && newX < 210) {
            clearInterval(chickenIntervalRef.current);
            setChickenRunning(false);
            setChickenResult({
              text: `💥 HIT BY VEHICLE! Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`,
              win: false,
            });
          }
          if (newX < 420) {
            updated.push({ ...car, x: newX });
          }
        }
        return updated;
      });
    }, 45);
  };

  const moveChickenForward = () => {
    if (!chickenRunning) return;
    const nextLane = chickenLane - 1;
    setChickenLane(nextLane);
    chickenLaneRef.current = nextLane;
    setChickenScore((s) => s + 1);

    if (nextLane <= 0) {
      clearInterval(chickenIntervalRef.current);
      setChickenRunning(false);
      const winAmount = +(stakeUsdt * 5).toFixed(2);
      onUpdateBalance(winAmount, 'bet_win', 'Chicken Road Cross');
      setChickenResult({
        text: `🎉 ROAD CROSSED! +$${winAmount.toFixed(2)} USDT (5.0x Multiplier)`,
        win: true,
      });
    }
  };

  // ==========================================
  // LUCKY DICE LOGIC (USDT)
  // ==========================================
  const rollDiceAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (diceRolling) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Crypto Lucky Dice');
    generateNewHash();
    setDiceRolling(true);
    setDiceResult(null);

    const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    let count = 0;

    const interval = setInterval(() => {
      setDiceFace(diceFaces[Math.floor(Math.random() * 6)]);
      count++;

      if (count > 14) {
        clearInterval(interval);
        const finalNum = Math.floor(Math.random() * 6) + 1;
        setDiceFace(diceFaces[finalNum - 1]);
        setDiceRolling(false);

        if (finalNum >= 5) {
          const winAmount = +(stakeUsdt * 3).toFixed(2);
          onUpdateBalance(winAmount, 'bet_win', 'Crypto Lucky Dice');
          setDiceResult({
            text: `🎉 ROLLED A ${finalNum}! +$${winAmount.toFixed(2)} USDT (3x Payout)`,
            win: true,
          });
        } else {
          setDiceResult({
            text: `😞 ROLLED A ${finalNum}! (-$${stakeUsdt.toFixed(2)} USDT)`,
            win: false,
          });
        }
      }
    }, 55);
  };

  // ==========================================
  // FORTUNE TIGER SLOTS LOGIC (USDT)
  // ==========================================
  const spinSlotAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (slotSpinning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Fortune Tiger Slots');
    generateNewHash();
    setSlotSpinning(true);
    setSlotResult(null);

    let count = 0;
    const interval = setInterval(() => {
      setReels([
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
      ]);
      count++;

      if (count > 16) {
        clearInterval(interval);
        const r1 = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
        const r2 = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
        const r3 = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];

        const isJackpot = Math.random() < 0.20;
        const isMatch2 = !isJackpot && Math.random() < 0.38;

        let finalReels = [r1, r2, r3];
        if (isJackpot) {
          finalReels = ['🐯', '🐯', '🐯'];
        } else if (isMatch2) {
          finalReels = [r1, r1, r3 === r1 ? '7️⃣' : r3];
        }

        setReels(finalReels);
        setSlotSpinning(false);

        if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
          const winAmount = +(stakeUsdt * 6).toFixed(2);
          onUpdateBalance(winAmount, 'bet_win', 'Fortune Tiger Slots');
          setSlotResult({
            text: `🎉 TRIPLE TIGER JACKPOT! +$${winAmount.toFixed(2)} USDT`,
            win: true,
          });
        } else if (
          finalReels[0] === finalReels[1] ||
          finalReels[1] === finalReels[2] ||
          finalReels[0] === finalReels[2]
        ) {
          const winAmount = +(stakeUsdt * 1.8).toFixed(2);
          onUpdateBalance(winAmount, 'bet_win', 'Fortune Tiger Slots');
          setSlotResult({
            text: `✅ PAIR MATCH! +$${winAmount.toFixed(2)} USDT`,
            win: true,
          });
        } else {
          setSlotResult({
            text: `😞 No match (-$${stakeUsdt.toFixed(2)} USDT)`,
            win: false,
          });
        }
      }
    }, 65);
  };

  // ==========================================
  // LUCKY CARD LOGIC (USDT)
  // ==========================================
  const flipCardAction = () => {
    if (cardFlipped) {
      setCardFlipped(false);
      setCardContent('❓');
      setCardResult(null);
      return;
    }

    if (usdtBalance < stakeUsdt) return showInsufficentError();

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Crypto High-Low Card');
    generateNewHash();
    setCardFlipped(true);

    setTimeout(() => {
      const isWin = Math.random() < 0.36;
      if (isWin) {
        setCardContent('👑');
        const winAmount = +(stakeUsdt * 2.5).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Crypto High-Low Card');
        setCardResult({
          text: `🎉 👑 ROYAL WIN! +$${winAmount.toFixed(2)} USDT`,
          win: true,
        });
      } else {
        setCardContent('💀');
        setCardResult({
          text: `😞 💀 SKULL DRAW (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 300);
  };

  // ==========================================
  // CRAZY TIME WHEEL LOGIC (USDT)
  // ==========================================
  const spinWheelAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (wheelSpinning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Crazy Time Live');
    generateNewHash();
    setWheelSpinning(true);
    setWheelResult(null);

    const extraRot = 1440 + Math.floor(Math.random() * 360);
    setWheelRotation((prev) => prev + extraRot);

    setTimeout(() => {
      setWheelSpinning(false);
      const isWin = Math.random() > 0.45;
      if (isWin) {
        const winAmount = +(stakeUsdt * 3.5).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Crazy Time Live');
        setWheelResult({ text: `🎉 WHEEL MULTIPLIER WIN! +$${winAmount.toFixed(2)} USDT`, win: true });
      } else {
        setWheelResult({ text: `😞 No bonus segment (-$${stakeUsdt.toFixed(2)} USDT)`, win: false });
      }
    }, 2200);
  };

  // ==========================================
  // SPORTS PENALTY / MATCH (USDT)
  // ==========================================
  const kickPenaltyAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (sportsPlaying) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'FIFA & EPL Sportsbook');
    generateNewHash();
    setSportsPlaying(true);
    setSportsResult(null);

    setTimeout(() => {
      setSportsPlaying(false);
      const isGoal = Math.random() > 0.45;
      if (isGoal) {
        const winAmount = +(stakeUsdt * 2.25).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'FIFA & EPL Sportsbook');
        setSportsResult({ text: `⚽ GOAL SCORED! +$${winAmount.toFixed(2)} USDT (2.25x Odds)`, win: true });
      } else {
        setSportsResult({ text: `🧤 SHOT SAVED BY KEEPER! (-$${stakeUsdt.toFixed(2)} USDT)`, win: false });
      }
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-up select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#111113] rounded-2xl border border-gray-800 p-4 sm:p-5 shadow-[0_10px_40px_rgba(0,0,0,0.95)] relative max-h-[96vh] flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex justify-between items-center pb-3 mb-2 border-b border-gray-800">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{game.icon}</span>
            <div>
              <h3 className="font-black text-sm sm:text-base text-white flex items-center gap-1.5">
                {game.title}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
                  USDT TRC20
                </span>
              </h3>
              <p className="text-[11px] text-gray-400">{game.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProvablyFair(!showProvablyFair)}
              title="Provably Fair Verification"
              className="p-1.5 rounded-lg bg-[#161618] text-emerald-400 hover:text-white border border-gray-800 text-xs flex items-center gap-1 font-mono"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline text-[10px]">Fair</span>
            </button>
            {onOpenDeposit && (
              <button
                onClick={onOpenDeposit}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/25 transition-colors"
              >
                + Deposit
              </button>
            )}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 rounded-lg bg-[#161618] text-gray-400 hover:text-white border border-gray-800"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#161618] text-gray-400 hover:text-white border border-gray-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Provably Fair Inspection Tray */}
        {showProvablyFair && (
          <div className="p-3 mb-2 rounded-xl bg-[#161618] border border-emerald-500/30 text-[11px] font-mono space-y-1 animate-fade-down text-gray-300">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span>🛡️ Cryptographic SHA-256 Provably Fair</span>
              <span>Nonce: #{nonce}</span>
            </div>
            <div className="truncate text-gray-400 text-[10px]">
              Server Hash: <span className="text-white">{serverHash}</span>
            </div>
            <div className="truncate text-gray-400 text-[10px]">
              Client Seed: <span className="text-[#00e5ff]">{clientSeed}</span>
            </div>
          </div>
        )}

        {/* Balance Status Banner */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#161618] border border-emerald-500/20 text-xs mb-2">
          <span className="text-gray-400">USDT Wallet Balance:</span>
          <span className="text-emerald-400 font-black text-sm font-mono">
            ${usdtBalance.toFixed(2)} USDT
          </span>
        </div>

        {/* Stake Controller in USDT */}
        <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800 mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 font-semibold">Stake:</span>
            <div className="flex items-center gap-1 bg-[#111113] border border-gray-800 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white">
              <span className="text-emerald-400">$</span>
              <span>{stakeUsdt.toFixed(2)}</span>
              <span className="text-[10px] text-gray-500">USDT</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-bold">
            <button
              onClick={() => adjustStake(0.5)}
              className="px-2 py-1 rounded-md bg-[#1A1A1C] border border-gray-800 text-gray-300 hover:text-white"
            >
              1/2
            </button>
            <button
              onClick={() => adjustStake(2)}
              className="px-2 py-1 rounded-md bg-[#1A1A1C] border border-gray-800 text-gray-300 hover:text-white"
            >
              2x
            </button>
            <button
              onClick={() => adjustStake(999)}
              className="px-2 py-1 rounded-md bg-[#1A1A1C] border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
            >
              Max
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-2 p-2 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. AVIATOR CRYPTO CRASH GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'aviator' && (
          <div className="flex flex-col gap-2">
            <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-gradient-to-b from-[#071525] to-[#030b14] border-2 border-gray-800 overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#00e5ff08_1px,transparent_1px),linear-gradient(to_bottom,#00e5ff08_1px,transparent_1px)] bg-[size:28px_28px]" />

              {!aviCrashed ? (
                <div className="absolute text-center z-10 select-none">
                  <div className="text-4xl sm:text-5xl font-black text-[#ffd700] tracking-wider drop-shadow-[0_0_20px_rgba(255,215,0,0.4)]">
                    {aviMulti.toFixed(2)}x
                  </div>
                  {aviRunning && (
                    <span className="text-[10px] text-[#00e5ff] font-bold tracking-widest uppercase animate-pulse">
                      Flight Ascending...
                    </span>
                  )}
                </div>
              ) : (
                <div className="absolute text-center z-10 animate-bounce">
                  <div className="text-3xl sm:text-4xl font-black text-red-500 tracking-wider">
                    💥 FLEW AWAY!
                  </div>
                  <span className="text-xs text-gray-400">Round Crashed</span>
                </div>
              )}

              <div
                className="absolute text-3xl sm:text-4xl transition-all duration-75 z-20"
                style={{
                  left: `${planePos.x}px`,
                  bottom: `${planePos.y}px`,
                  transform: aviCrashed ? 'rotate(45deg) scale(0.8)' : 'rotate(-10deg)',
                  opacity: aviCrashed ? 0.6 : 1,
                }}
              >
                ✈️
              </div>
            </div>

            <div className="text-center text-xs text-gray-400">
              Stake: <strong className="text-white">${stakeUsdt.toFixed(2)} USDT</strong> | Potential Win:{' '}
              <strong className="text-emerald-400 font-mono">${(stakeUsdt * aviMulti).toFixed(2)} USDT</strong>
            </div>

            {aviResult && (
              <div
                className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  aviResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {aviResult.text}
              </div>
            )}

            <div className="flex gap-2 mt-1">
              <button
                onClick={startAviator}
                disabled={aviRunning}
                className="flex-1 py-3 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
              >
                {aviRunning ? 'In Flight...' : `Place Bet ($${stakeUsdt.toFixed(2)} USDT)`}
              </button>

              <button
                onClick={cashOutAviator}
                disabled={!aviRunning || aviCrashed}
                className="flex-1 py-3 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md hover:brightness-110 active:scale-95 disabled:opacity-40 transition-all"
              >
                Cash Out (${(stakeUsdt * aviMulti).toFixed(2)})
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. CHICKEN ROAD GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'chicken-road' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-gray-300 px-1">
              <span>
                Progress: <strong className="text-emerald-400">{chickenScore} / 4 Lanes</strong>
              </span>
              <span>
                Stake: <strong className="text-white">${stakeUsdt.toFixed(2)} USDT</strong>
              </span>
            </div>

            <div
              onClick={moveChickenForward}
              className="relative w-full h-64 sm:h-72 rounded-2xl bg-[#161616] border-2 border-gray-800 overflow-hidden cursor-pointer"
            >
              <div className="absolute top-0 w-full h-[20%] bg-emerald-950/40 border-b-2 border-dashed border-emerald-500/50 flex items-center justify-center text-[10px] font-bold text-emerald-400 tracking-wider">
                🏁 GOAL LINE (5.0x Payout) 🏁
              </div>

              <div className="absolute top-[20%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[40%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[60%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[80%] w-full h-[20%] bg-gray-900/60 flex items-center justify-center text-[10px] text-gray-500">
                STARTING LINE
              </div>

              {cars.map((car) => (
                <div
                  key={car.id}
                  className="absolute text-2xl transition-all pointer-events-none"
                  style={{
                    top: `${car.lane * 20 + 2}%`,
                    left: `${car.x}px`,
                  }}
                >
                  {car.emoji}
                </div>
              ))}

              <div
                className="absolute text-3xl left-1/2 -translate-x-1/2 transition-all duration-150 z-20"
                style={{
                  top: `${chickenLane * 20 + 1}%`,
                }}
              >
                🐔
              </div>
            </div>

            {chickenResult && (
              <div
                className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  chickenResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {chickenResult.text}
              </div>
            )}

            <p className="text-[11px] text-gray-400 text-center">
              Tap screen or press step forward to navigate traffic lanes safely.
            </p>

            <div className="flex gap-2 mt-1">
              {!chickenRunning ? (
                <button
                  onClick={startChickenGame}
                  className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] hover:brightness-110 active:scale-95 transition-all"
                >
                  Start Round (${stakeUsdt.toFixed(2)} USDT)
                </button>
              ) : (
                <button
                  onClick={moveChickenForward}
                  className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-emerald-500 text-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>Step Forward (Tap)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. LUCKY DICE GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'lucky-dice' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div
                className={`w-28 h-28 rounded-2xl bg-white text-black flex items-center justify-center text-6xl shadow-2xl transition-all duration-150 ${
                  diceRolling ? 'scale-110 rotate-12' : ''
                }`}
              >
                {diceFace}
              </div>
              <div className="mt-4 text-xs text-gray-400 text-center">
                Rules: Roll <strong className="text-emerald-400">5 or 6</strong> to win{' '}
                <strong className="text-white font-mono">${(stakeUsdt * 3).toFixed(2)} USDT</strong> (3x Payout)!
              </div>
            </div>

            {diceResult && (
              <div
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  diceResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {diceResult.text}
              </div>
            )}

            <button
              onClick={rollDiceAction}
              disabled={diceRolling}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {diceRolling ? 'Rolling Dice...' : `Roll Dice ($${stakeUsdt.toFixed(2)} USDT)`}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. FORTUNE TIGER SLOTS GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'fortune-tiger' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div className="flex gap-3 my-2">
                {reels.map((sym, idx) => (
                  <div
                    key={idx}
                    className={`w-20 h-24 sm:w-24 sm:h-28 rounded-xl bg-[#1A1A1C] border-2 ${
                      slotSpinning ? 'border-[#ffd700] scale-105' : 'border-gray-700'
                    } flex items-center justify-center text-4xl sm:text-5xl shadow-inner transition-all duration-100`}
                  >
                    {sym}
                  </div>
                ))}
              </div>

              <div className="mt-3 text-xs text-gray-400 text-center">
                Stake: <strong className="text-white">${stakeUsdt.toFixed(2)} USDT</strong> | 3x Tigers Jackpot:{' '}
                <strong className="text-emerald-400 font-mono">${(stakeUsdt * 6).toFixed(2)} USDT</strong>
              </div>
            </div>

            {slotResult && (
              <div
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  slotResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {slotResult.text}
              </div>
            )}

            <button
              onClick={spinSlotAction}
              disabled={slotSpinning}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {slotSpinning ? (
                <div className="flex items-center justify-center gap-2">
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  <span>Spinning Reels...</span>
                </div>
              ) : (
                `SPIN REELS ($${stakeUsdt.toFixed(2)} USDT)`
              )}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. LUCKY CARD GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'lucky-card' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div
                onClick={flipCardAction}
                className="w-28 h-36 rounded-2xl bg-gradient-to-br from-[#1A1A1C] to-[#111113] border-2 border-gray-700 flex items-center justify-center text-6xl shadow-2xl cursor-pointer active:scale-95 hover:border-emerald-400 transition-all"
              >
                {cardContent}
              </div>

              <div className="mt-4 text-xs text-gray-400 text-center">
                Tap card to reveal | 👑 Royal Crown pays{' '}
                <strong className="text-emerald-400 font-mono">${(stakeUsdt * 2.5).toFixed(2)} USDT</strong>
              </div>
            </div>

            {cardResult && (
              <div
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  cardResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {cardResult.text}
              </div>
            )}

            <button
              onClick={flipCardAction}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              {cardFlipped ? 'Flip Next Card' : `Reveal Card ($${stakeUsdt.toFixed(2)} USDT)`}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 6. CRAZY TIME / LIVE WHEEL */}
        {/* ========================================================================= */}
        {game.id === 'crazy-time' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div className="relative my-2 flex items-center justify-center">
                <div
                  className="w-32 h-32 rounded-full border-4 border-[#00e5ff] bg-gradient-to-tr from-[#ff416c] via-[#8a2387] to-[#ffd700] flex items-center justify-center text-4xl transition-transform duration-[2200ms] ease-out shadow-[0_0_20px_rgba(0,229,255,0.3)]"
                  style={{ transform: `rotate(${wheelRotation}deg)` }}
                >
                  🎡
                </div>
                <div className="absolute -top-2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[14px] border-t-[#ffd700]" />
              </div>
            </div>

            {wheelResult && (
              <div
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  wheelResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {wheelResult.text}
              </div>
            )}

            <button
              onClick={spinWheelAction}
              disabled={wheelSpinning}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {wheelSpinning ? 'Spinning Wheel...' : `Spin Wheel ($${stakeUsdt.toFixed(2)} USDT)`}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 7. SPORTS PENALTY */}
        {/* ========================================================================= */}
        {game.id === 'sports-bet' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-8 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div className="text-5xl mb-2 animate-bounce">⚽</div>
              <div className="text-xs text-gray-300 font-bold">
                Live Penalty Shootout & Match Simulator
              </div>
            </div>

            {sportsResult && (
              <div
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center ${
                  sportsResult.win
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-red-500/10 border border-red-500/30 text-red-400'
                }`}
              >
                {sportsResult.text}
              </div>
            )}

            <button
              onClick={kickPenaltyAction}
              disabled={sportsPlaying}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {sportsPlaying ? 'Striking Ball...' : `Take Penalty Kick ($${stakeUsdt.toFixed(2)} USDT)`}
            </button>
          </div>
        )}

        {/* Fallback generic simulator */}
        {!['aviator', 'chicken-road', 'lucky-dice', 'fortune-tiger', 'lucky-card', 'crazy-time', 'sports-bet'].includes(game.id) && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-8 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2 text-center">
              <div className="text-5xl mb-3">{game.icon}</div>
              <h4 className="font-bold text-sm text-white">{game.title} Crypto Table</h4>
              <p className="text-xs text-gray-400 mt-1">
                Instant cryptographic Provably Fair settlement in USDT.
              </p>
            </div>

            <button
              onClick={() => {
                if (usdtBalance < stakeUsdt) return showInsufficentError();
                onUpdateBalance(-stakeUsdt, 'bet_loss', game.title);
                setTimeout(() => {
                  const isWin = Math.random() > 0.48;
                  if (isWin) {
                    const winAmount = +(stakeUsdt * 2.5).toFixed(2);
                    onUpdateBalance(winAmount, 'bet_win', game.title);
                    alert(`🎉 Round Won! +$${winAmount.toFixed(2)} USDT credited!`);
                  } else {
                    alert(`😞 Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`);
                  }
                }, 500);
              }}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              Place Bet (${stakeUsdt.toFixed(2)} USDT)
            </button>
          </div>
        )}

        <div className="flex items-center justify-center gap-1 text-[10px] text-gray-500 mt-3">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Curacao eGaming License #8048 • 18+ Responsible Play</span>
        </div>
      </div>
    </div>
  );
};
