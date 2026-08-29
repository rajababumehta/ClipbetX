import React, { useState, useEffect, useRef } from 'react';
import { GameItem } from '../types';
import { X, Play, RotateCcw, Volume2, VolumeX, Trophy, Zap, AlertCircle, ArrowUp } from 'lucide-react';

interface DemoPlayModalProps {
  game: GameItem | null;
  demoBalance: number;
  onClose: () => void;
  onUpdateBalance: (amount: number) => void;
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
  demoBalance,
  onClose,
  onUpdateBalance,
  onOpenDeposit,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ===== AVIATOR STATE =====
  const [aviRunning, setAviRunning] = useState(false);
  const [aviMulti, setAviMulti] = useState(1.00);
  const [aviCrashed, setAviCrashed] = useState(false);
  const [aviResult, setAviResult] = useState<{ text: string; win: boolean } | null>(null);
  const [planePos, setPlanePos] = useState({ x: 16, y: 18 });
  const aviIntervalRef = useRef<any>(null);
  const aviCrashAtRef = useRef<number>(1.5);
  const aviBet = 50;

  // ===== CHICKEN ROAD STATE =====
  const [chickenLane, setChickenLane] = useState(4); // 0 (top goal) to 4 (bottom start)
  const [chickenScore, setChickenScore] = useState(0);
  const [chickenRunning, setChickenRunning] = useState(false);
  const [chickenResult, setChickenResult] = useState<{ text: string; win: boolean } | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const chickenIntervalRef = useRef<any>(null);
  const chickenLaneRef = useRef<number>(4);
  const carIdCounter = useRef(1);
  const chickenBet = 30;

  // ===== LUCKY DICE STATE =====
  const [diceRolling, setDiceRolling] = useState(false);
  const [diceFace, setDiceFace] = useState('🎲');
  const [diceResult, setDiceResult] = useState<{ text: string; win: boolean } | null>(null);
  const diceBet = 40;

  // ===== FORTUNE TIGER SLOTS STATE =====
  const [slotSpinning, setSlotSpinning] = useState(false);
  const slotSymbols = ['🍒', '🍋', '🍊', '🍇', '7️⃣', '💎', '🐯', '🔔'];
  const [reels, setReels] = useState(['🐯', '7️⃣', '🐯']);
  const [slotResult, setSlotResult] = useState<{ text: string; win: boolean } | null>(null);
  const slotBet = 50;

  // ===== LUCKY CARD STATE =====
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardContent, setCardContent] = useState('❓');
  const [cardResult, setCardResult] = useState<{ text: string; win: boolean } | null>(null);
  const cardBet = 60;

  // ===== CRAZY TIME / LIVE WHEEL =====
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelResult, setWheelResult] = useState<{ text: string; win: boolean } | null>(null);

  // ===== SPORTS PENALTY =====
  const [sportsPlaying, setSportsPlaying] = useState(false);
  const [sportsResult, setSportsResult] = useState<{ text: string; win: boolean } | null>(null);

  // Keep chickenLaneRef in sync
  useEffect(() => {
    chickenLaneRef.current = chickenLane;
  }, [chickenLane]);

  // Clean up timers on unmount / game change
  useEffect(() => {
    return () => {
      if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);
      if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);
    };
  }, [game?.id]);

  if (!game) return null;

  const showInsufficentError = () => {
    setErrorMsg('डेमो ब्यालेन्स अपर्याप्त! कृपया डिपोजिट वा ब्यालेन्स रिसेट गर्नुहोस्।');
    setTimeout(() => setErrorMsg(null), 3000);
  };

  // ==========================================
  // AVIATOR LOGIC
  // ==========================================
  const startAviator = () => {
    if (demoBalance < aviBet) return showInsufficentError();
    if (aviRunning) return;

    onUpdateBalance(-aviBet);
    setAviRunning(true);
    setAviCrashed(false);
    setAviResult(null);
    setAviMulti(1.00);
    setPlanePos({ x: 16, y: 18 });

    // Harder crash point: range 1.12x to 3.85x mostly
    const crashThreshold = 1.12 + Math.pow(Math.random(), 1.5) * 2.8;
    aviCrashAtRef.current = crashThreshold;

    let currentMulti = 1.00;
    let progress = 0;

    if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);

    aviIntervalRef.current = setInterval(() => {
      currentMulti += 0.015 + currentMulti * 0.012;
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
          text: `💥 CRASHED at ${currentMulti.toFixed(2)}x (-Rs.${aviBet})`,
          win: false,
        });
      }
    }, 45);
  };

  const cashOutAviator = () => {
    if (!aviRunning || aviCrashed) return;
    clearInterval(aviIntervalRef.current);
    setAviRunning(false);

    const winAmount = Math.floor(aviBet * aviMulti);
    onUpdateBalance(winAmount);
    setAviResult({
      text: `🎉 क्याश आउट सफल! +Rs. ${winAmount.toLocaleString()} (${aviMulti.toFixed(2)}x)`,
      win: true,
    });
  };

  // ==========================================
  // CHICKEN ROAD LOGIC
  // ==========================================
  const startChickenGame = () => {
    if (demoBalance < chickenBet) return showInsufficentError();
    if (chickenRunning) return;

    onUpdateBalance(-chickenBet);
    setChickenLane(4);
    chickenLaneRef.current = 4;
    setChickenScore(0);
    setCars([]);
    setChickenResult(null);
    setChickenRunning(true);

    if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);

    chickenIntervalRef.current = setInterval(() => {
      // Spawn oncoming cars with higher frequency in Hard Mode
      if (Math.random() < 0.12) {
        const carLane = Math.floor(Math.random() * 4); // lanes 0, 1, 2, 3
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

      // Update positions & check collisions
      setCars((prev) => {
        const updated: Car[] = [];
        for (const car of prev) {
          const newX = car.x + car.speed;
          // Collision box check against chicken in middle (130px to 210px)
          if (car.lane === chickenLaneRef.current && newX > 120 && newX < 210) {
            clearInterval(chickenIntervalRef.current);
            setChickenRunning(false);
            setChickenResult({
              text: `💥 गाडीले ठक्कर दियो! हार (-Rs.${chickenBet})`,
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
      // Reached goal lane!
      clearInterval(chickenIntervalRef.current);
      setChickenRunning(false);
      const winAmount = chickenBet * 5;
      onUpdateBalance(winAmount);
      setChickenResult({
        text: `🎉 बधाई छ! सडक पार भयो! +Rs. ${winAmount.toLocaleString()}`,
        win: true,
      });
    }
  };

  // ==========================================
  // LUCKY DICE LOGIC
  // ==========================================
  const rollDiceAction = () => {
    if (demoBalance < diceBet) return showInsufficentError();
    if (diceRolling) return;

    onUpdateBalance(-diceBet);
    setDiceRolling(true);
    setDiceResult(null);

    const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    let count = 0;

    const interval = setInterval(() => {
      setDiceFace(diceFaces[Math.floor(Math.random() * 6)]);
      count++;

      if (count > 14) {
        clearInterval(interval);
        const finalNum = Math.floor(Math.random() * 6) + 1; // 1 to 6
        setDiceFace(diceFaces[finalNum - 1]);
        setDiceRolling(false);

        if (finalNum >= 5) {
          const winAmount = 120; // 3x payout on 5 or 6
          onUpdateBalance(winAmount);
          setDiceResult({
            text: `🎉 ${finalNum} आयो! +Rs. ${winAmount}`,
            win: true,
          });
        } else {
          setDiceResult({
            text: `😞 ${finalNum} आयो! (-Rs. ${diceBet})`,
            win: false,
          });
        }
      }
    }, 55);
  };

  // ==========================================
  // FORTUNE TIGER SLOTS LOGIC
  // ==========================================
  const spinSlotAction = () => {
    if (demoBalance < slotBet) return showInsufficentError();
    if (slotSpinning) return;

    onUpdateBalance(-slotBet);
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

        // Hard Mode Jackpot / Match probability
        const isJackpot = Math.random() < 0.18;
        const isMatch2 = !isJackpot && Math.random() < 0.35;

        let finalReels = [r1, r2, r3];
        if (isJackpot) {
          finalReels = ['🐯', '🐯', '🐯'];
        } else if (isMatch2) {
          finalReels = [r1, r1, r3 === r1 ? '7️⃣' : r3];
        }

        setReels(finalReels);
        setSlotSpinning(false);

        if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
          const winAmount = 300; // Jackpot
          onUpdateBalance(winAmount);
          setSlotResult({
            text: `🎉 JACKPOT! ३ वटै मिल्यो! +Rs. ${winAmount}`,
            win: true,
          });
        } else if (
          finalReels[0] === finalReels[1] ||
          finalReels[1] === finalReels[2] ||
          finalReels[0] === finalReels[2]
        ) {
          const winAmount = 80;
          onUpdateBalance(winAmount);
          setSlotResult({
            text: `✅ जोडी मिल्यो! +Rs. ${winAmount}`,
            win: true,
          });
        } else {
          setSlotResult({
            text: `😞 कुनै जोडी मिलेन (-Rs. ${slotBet})`,
            win: false,
          });
        }
      }
    }, 65);
  };

  // ==========================================
  // LUCKY CARD LOGIC
  // ==========================================
  const flipCardAction = () => {
    if (cardFlipped) {
      setCardFlipped(false);
      setCardContent('❓');
      setCardResult(null);
      return;
    }

    if (demoBalance < cardBet) return showInsufficentError();

    onUpdateBalance(-cardBet);
    setCardFlipped(true);

    setTimeout(() => {
      // Harder ~32% win rate
      const isWin = Math.random() < 0.32;
      if (isWin) {
        setCardContent('👑');
        const winAmount = 150;
        onUpdateBalance(winAmount);
        setCardResult({
          text: `🎉 👑 जित्नुभयो! +Rs. ${winAmount}`,
          win: true,
        });
      } else {
        setCardContent('💀');
        setCardResult({
          text: `😞 💀 हार भयो! (-Rs. ${cardBet})`,
          win: false,
        });
      }
    }, 300);
  };

  // ==========================================
  // CRAZY TIME WHEEL LOGIC
  // ==========================================
  const spinWheelAction = () => {
    const bet = 50;
    if (demoBalance < bet) return showInsufficentError();
    if (wheelSpinning) return;

    onUpdateBalance(-bet);
    setWheelSpinning(true);
    setWheelResult(null);

    const extraRot = 1440 + Math.floor(Math.random() * 360);
    setWheelRotation((prev) => prev + extraRot);

    setTimeout(() => {
      setWheelSpinning(false);
      const isWin = Math.random() > 0.45;
      if (isWin) {
        const winAmount = bet * 3;
        onUpdateBalance(winAmount);
        setWheelResult({ text: `🎉 व्हिल मल्टिप्लायर जित! +Rs. ${winAmount}`, win: true });
      } else {
        setWheelResult({ text: `😞 यसपटक परेन (-Rs. ${bet})`, win: false });
      }
    }, 2200);
  };

  // ==========================================
  // SPORTS PENALTY LOGIC
  // ==========================================
  const kickPenaltyAction = () => {
    const bet = 20;
    if (demoBalance < bet) return showInsufficentError();
    if (sportsPlaying) return;

    onUpdateBalance(-bet);
    setSportsPlaying(true);
    setSportsResult(null);

    setTimeout(() => {
      setSportsPlaying(false);
      const isGoal = Math.random() > 0.45;
      if (isGoal) {
        const winAmount = bet * 2.5;
        onUpdateBalance(winAmount);
        setSportsResult({ text: `⚽ गोल भयो! (GOAL!) +Rs. ${winAmount}`, win: true });
      } else {
        setSportsResult({ text: `🧤 किपरले रोक्यो! (SAVED!) (-Rs. ${bet})`, win: false });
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
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/30 font-bold">
                  {game.isHardMode ? 'Hard Mode' : 'डेमो'}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400">{game.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenDeposit && (
              <button
                onClick={onOpenDeposit}
                className="px-2.5 py-1 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 text-[#00e5ff] text-xs font-bold hover:bg-[#00e5ff]/20 transition-colors"
              >
                + डिपोजिट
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

        {/* Balance Status Banner */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#161618] border border-gray-800 text-xs mb-2">
          <span className="text-gray-400">डेमो ब्यालेन्स:</span>
          <span className="text-[#ffd700] font-black text-sm">
            रु {demoBalance.toLocaleString()}
          </span>
        </div>

        {errorMsg && (
          <div className="mb-2 p-2 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 1. AVIATOR HARD MODE GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'aviator' && (
          <div className="flex flex-col gap-2">
            <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-gradient-to-b from-[#071525] to-[#030b14] border-2 border-gray-800 overflow-hidden flex items-center justify-center">
              {/* Runway & Grid lines */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#00e5ff08_1px,transparent_1px),linear-gradient(to_bottom,#00e5ff08_1px,transparent_1px)] bg-[size:28px_28px]" />

              {/* Multiplier / Crash Overlay */}
              {!aviCrashed ? (
                <div className="absolute text-center z-10 select-none">
                  <div className="text-4xl sm:text-5xl font-black text-[#ffd700] tracking-wider drop-shadow-[0_0_20px_rgba(255,215,0,0.4)]">
                    {aviMulti.toFixed(2)}x
                  </div>
                  {aviRunning && (
                    <span className="text-[10px] text-[#00e5ff] font-bold tracking-widest uppercase animate-pulse">
                      उड्दैछ...
                    </span>
                  )}
                </div>
              ) : (
                <div className="absolute text-center z-10 animate-bounce">
                  <div className="text-3xl sm:text-4xl font-black text-red-500 tracking-wider">
                    💥 CRASHED!
                  </div>
                  <span className="text-xs text-gray-400">प्लेन क्र्यास भयो</span>
                </div>
              )}

              {/* Plane Icon */}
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

            {/* Bet and Info */}
            <div className="text-center text-xs text-gray-400">
              बेट: <strong className="text-white">Rs. {aviBet}</strong> | सम्भावित नाफा:{' '}
              <strong className="text-[#ffd700]">Rs. {Math.floor(aviBet * aviMulti)}</strong>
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

            {/* Control Buttons */}
            <div className="flex gap-2 mt-1">
              <button
                onClick={startAviator}
                disabled={aviRunning}
                className="flex-1 py-3 rounded-xl font-extrabold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
              >
                {aviRunning ? 'उड्दैछ...' : `उडाउनुहोस् (Rs.${aviBet})`}
              </button>

              <button
                onClick={cashOutAviator}
                disabled={!aviRunning || aviCrashed}
                className="flex-1 py-3 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md hover:brightness-110 active:scale-95 disabled:opacity-40 transition-all"
              >
                Cash Out ({Math.floor(aviBet * aviMulti)})
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. CHICKEN ROAD HARD MODE GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'chicken-road' && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-gray-300 px-1">
              <span>
                स्कोर: <strong className="text-[#ffd700]">{chickenScore} / 4</strong>
              </span>
              <span>
                बेट: <strong className="text-white">Rs. {chickenBet}</strong>
              </span>
            </div>

            {/* Road Canvas with 5 Lanes */}
            <div
              onClick={moveChickenForward}
              className="relative w-full h-64 sm:h-72 rounded-2xl bg-[#161616] border-2 border-gray-800 overflow-hidden cursor-pointer"
            >
              {/* Goal Finish Line (Lane 0) */}
              <div className="absolute top-0 w-full h-[20%] bg-emerald-950/40 border-b-2 border-dashed border-emerald-500/50 flex items-center justify-center text-[10px] font-bold text-emerald-400 tracking-wider">
                🏁 GOAL LINE (विजेता क्षेत्र) 🏁
              </div>

              {/* Road Lanes 1, 2, 3, 4 */}
              <div className="absolute top-[20%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[40%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[60%] w-full h-[20%] border-b border-dashed border-gray-700" />
              <div className="absolute top-[80%] w-full h-[20%] bg-gray-900/60 flex items-center justify-center text-[10px] text-gray-500">
                सुरुवाती विन्दु (START)
              </div>

              {/* Oncoming Cars */}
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

              {/* Player Chicken */}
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
              सडकमा ट्याप गर्नुहोस् वा तलको बटन थिचेर कुखुरालाई अगाडि बढाउनुहोस्।
            </p>

            <div className="flex gap-2 mt-1">
              {!chickenRunning ? (
                <button
                  onClick={startChickenGame}
                  className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] hover:brightness-110 active:scale-95 transition-all"
                >
                  खेल सुरु गर्नुहोस् (Rs. {chickenBet})
                </button>
              ) : (
                <button
                  onClick={moveChickenForward}
                  className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-emerald-500 text-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>अगाडि बढ्नुहोस् (Tap)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. LUCKY DICE HARD MODE GAME ARENA */}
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
                नियम: <strong className="text-[#ffd700]">५ वा ६</strong> आएमा मात्र{' '}
                <strong className="text-emerald-400">Rs. 120</strong> जित्नुहुन्छ! (बेट: Rs.{diceBet})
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
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {diceRolling ? 'फ्याँक्दैछ...' : `पासा फ्याँक्नुहोस् (Rs. ${diceBet})`}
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
                बेट: <strong className="text-white">Rs. {slotBet}</strong> | ज्याकपोट (३ वटा Tiger):{' '}
                <strong className="text-[#ffd700]">Rs. 300</strong>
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
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {slotSpinning ? (
                <div className="flex items-center justify-center gap-2">
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  <span>घुम्दैछ...</span>
                </div>
              ) : (
                `SPIN (Rs. ${slotBet})`
              )}
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. LUCKY CARD HARD MODE GAME ARENA */}
        {/* ========================================================================= */}
        {game.id === 'lucky-card' && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2">
              <div
                onClick={flipCardAction}
                className="w-28 h-36 rounded-2xl bg-gradient-to-br from-[#1A1A1C] to-[#111113] border-2 border-gray-700 flex items-center justify-center text-6xl shadow-2xl cursor-pointer active:scale-95 hover:border-[#00e5ff] transition-all"
              >
                {cardContent}
              </div>

              <div className="mt-4 text-xs text-gray-400 text-center">
                कार्डमा ट्याप गरेर पल्टाउनुहोस् | 👑 आएमा{' '}
                <strong className="text-emerald-400">Rs. 150</strong> (बेट: Rs.{cardBet})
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
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              {cardFlipped ? 'फेरि खेल्नुहोस्' : `कार्ड खोल्नुहोस् (Rs. ${cardBet})`}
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
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {wheelSpinning ? 'व्हिल घुम्दैछ...' : 'व्हिल घुमाउनुहोस् (Rs. 50)'}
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
                पेनाल्टी हान्न "किक" बटन थिच्नुहोस्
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
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
            >
              {sportsPlaying ? 'पेनाल्टी हान्दैछ...' : 'पेनाल्टी किक (Rs. 20)'}
            </button>
          </div>
        )}

        {/* Fallback generic simulator if other game is selected */}
        {!['aviator', 'chicken-road', 'lucky-dice', 'fortune-tiger', 'lucky-card', 'crazy-time', 'sports-bet'].includes(game.id) && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-full p-8 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2 text-center">
              <div className="text-5xl mb-3">{game.icon}</div>
              <h4 className="font-bold text-sm text-white">{game.title} सिमुलेटर</h4>
              <p className="text-xs text-gray-400 mt-1">
                तत्काल डेमो खेल्न "सुरु गर्नुहोस्" थिच्नुहोस्।
              </p>
            </div>

            <button
              onClick={() => {
                const bet = game.minBet || 20;
                if (demoBalance < bet) return showInsufficentError();
                onUpdateBalance(-bet);
                setTimeout(() => {
                  const isWin = Math.random() > 0.45;
                  if (isWin) {
                    onUpdateBalance(bet * 2.5);
                    alert(`🎉 बधाई छ! तपाईंले रु ${bet * 2.5} जित्नुभयो!`);
                  } else {
                    alert(`😞 यसपटक परेन (-रु ${bet})`);
                  }
                }, 500);
              }}
              className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-[#00e5ff] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              सुरु गर्नुहोस् (Rs. {game.minBet || 20})
            </button>
          </div>
        )}

        <p className="text-[10px] text-center text-gray-500 mt-3">
          ⚠️ यो केवल डेमो सिमुलेटर हो। नेपालमा अनलाइन जुवा गैरकानूनी छ। कुनै वास्तविक पैसा प्रयोग हुँदैन।
        </p>
      </div>
    </div>
  );
};
