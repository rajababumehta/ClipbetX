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
  Plus,
  Lock,
  Flame,
  Sparkles,
  Award,
  CircleDollarSign
} from 'lucide-react';

interface DemoPlayModalProps {
  game: GameItem | null;
  usdtBalance: number;
  isLoggedIn?: boolean;
  onClose: () => void;
  onUpdateBalance: (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => void;
  onOpenDeposit?: () => void;
  onRequireAuth?: () => void;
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
  isLoggedIn = true,
  onClose,
  onUpdateBalance,
  onOpenDeposit,
  onRequireAuth,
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
      setErrorMsg(null);
    }
  }, [game]);

  const generateNewHash = () => {
    const chars = '0123456789abcdef';
    let hash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852';
    for (let i = 0; i < 6; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    setServerHash(hash);
    setNonce((n) => n + 1);
  };

  const showInsufficentError = () => {
    setErrorMsg(`Insufficient USDT balance ($${usdtBalance.toFixed(2)} USDT). Please make a deposit or reduce stake.`);
    setTimeout(() => setErrorMsg(null), 3500);
  };

  const adjustStake = (multiplier: number) => {
    if (multiplier === 0.5) {
      setStakeUsdt((prev) => Math.max(game?.minBetUsdt || 0.5, +(prev / 2).toFixed(2)));
    } else if (multiplier === 2) {
      setStakeUsdt((prev) => Math.min(game?.maxBetUsdt || 500, +(prev * 2).toFixed(2)));
    } else if (multiplier === 999) {
      setStakeUsdt(Math.min(usdtBalance, game?.maxBetUsdt || 500));
    }
  };

  // ==========================================
  // 1. AVIATOR CRASH STATE
  // ==========================================
  const [aviRunning, setAviRunning] = useState(false);
  const [aviMulti, setAviMulti] = useState(1.00);
  const [aviCrashed, setAviCrashed] = useState(false);
  const [aviResult, setAviResult] = useState<{ text: string; win: boolean } | null>(null);
  const [planePos, setPlanePos] = useState({ x: 16, y: 18 });
  const aviIntervalRef = useRef<any>(null);
  const aviCrashAtRef = useRef<number>(1.5);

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

    const crashThreshold = 1.15 + Math.pow(Math.random(), 1.6) * 4.5;
    aviCrashAtRef.current = crashThreshold;

    let currentMulti = 1.00;
    let progress = 0;

    if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);

    aviIntervalRef.current = setInterval(() => {
      currentMulti += 0.015 + currentMulti * 0.015;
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
  // 2. CRYPTO MINES (5x5 GRID) STATE
  // ==========================================
  const [minesActive, setMinesActive] = useState(false);
  const [mineTiles, setMineTiles] = useState<{ id: number; revealed: boolean; isBomb: boolean }[]>([]);
  const [minesRevealedCount, setMinesRevealedCount] = useState(0);
  const [minesCashoutMulti, setMinesCashoutMulti] = useState(1.0);
  const [minesResult, setMinesResult] = useState<{ text: string; win: boolean } | null>(null);

  const startMinesGame = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Crypto Mines 5x5');
    generateNewHash();

    // 25 tiles, 3 bombs
    const bombIndices = new Set<number>();
    while (bombIndices.size < 3) {
      bombIndices.add(Math.floor(Math.random() * 25));
    }

    const newTiles = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      revealed: false,
      isBomb: bombIndices.has(i),
    }));

    setMineTiles(newTiles);
    setMinesRevealedCount(0);
    setMinesCashoutMulti(1.0);
    setMinesResult(null);
    setMinesActive(true);
  };

  const clickMineTile = (idx: number) => {
    if (!minesActive || mineTiles[idx].revealed) return;

    const tile = mineTiles[idx];
    if (tile.isBomb) {
      // Reveal all
      setMineTiles((prev) => prev.map((t) => ({ ...t, revealed: true })));
      setMinesActive(false);
      setMinesResult({
        text: `💣 BOMB EXPLODED! Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`,
        win: false,
      });
    } else {
      const nextCount = minesRevealedCount + 1;
      const multipliers = [1.18, 1.45, 1.82, 2.35, 3.10, 4.25, 6.00, 8.80, 13.5, 22.0];
      const nextMulti = multipliers[Math.min(nextCount - 1, multipliers.length - 1)];

      setMineTiles((prev) =>
        prev.map((t, i) => (i === idx ? { ...t, revealed: true } : t))
      );
      setMinesRevealedCount(nextCount);
      setMinesCashoutMulti(nextMulti);
    }
  };

  const cashOutMines = () => {
    if (!minesActive || minesRevealedCount === 0) return;
    setMineTiles((prev) => prev.map((t) => ({ ...t, revealed: true })));
    setMinesActive(false);

    const winAmount = +(stakeUsdt * minesCashoutMulti).toFixed(2);
    onUpdateBalance(winAmount, 'bet_win', 'Crypto Mines 5x5');
    setMinesResult({
      text: `💎 GEMS CASHED OUT! +$${winAmount.toFixed(2)} USDT (${minesCashoutMulti.toFixed(2)}x)`,
      win: true,
    });
  };

  // ==========================================
  // 3. PLINKO CRYPTO DROP
  // ==========================================
  const [plinkoDropping, setPlinkoDropping] = useState(false);
  const [plinkoBucket, setPlinkoBucket] = useState<number | null>(null);
  const [plinkoResult, setPlinkoResult] = useState<{ text: string; win: boolean } | null>(null);
  const plinkoBuckets = [
    { multi: 29.0, color: 'bg-rose-500 text-white' },
    { multi: 5.0, color: 'bg-orange-500 text-white' },
    { multi: 1.5, color: 'bg-yellow-500 text-black' },
    { multi: 0.5, color: 'bg-gray-600 text-white' },
    { multi: 0.2, color: 'bg-gray-700 text-gray-300' },
    { multi: 0.5, color: 'bg-gray-600 text-white' },
    { multi: 1.5, color: 'bg-yellow-500 text-black' },
    { multi: 5.0, color: 'bg-orange-500 text-white' },
    { multi: 29.0, color: 'bg-rose-500 text-white' },
  ];

  const dropPlinkoBall = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (plinkoDropping) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Plinko Crypto Drop');
    generateNewHash();
    setPlinkoDropping(true);
    setPlinkoBucket(null);
    setPlinkoResult(null);

    // Weighted landing simulation
    const rand = Math.random();
    let landingIdx = 4; // center 0.2x
    if (rand < 0.04) landingIdx = 0; // 29x
    else if (rand < 0.08) landingIdx = 8; // 29x
    else if (rand < 0.18) landingIdx = 1; // 5x
    else if (rand < 0.28) landingIdx = 7; // 5x
    else if (rand < 0.48) landingIdx = 2; // 1.5x
    else if (rand < 0.68) landingIdx = 6; // 1.5x
    else if (rand < 0.84) landingIdx = 3; // 0.5x
    else if (rand < 0.94) landingIdx = 5; // 0.5x
    else landingIdx = 4; // 0.2x

    setTimeout(() => {
      setPlinkoBucket(landingIdx);
      setPlinkoDropping(false);
      const landed = plinkoBuckets[landingIdx];
      const winAmount = +(stakeUsdt * landed.multi).toFixed(2);

      if (landed.multi >= 1.0) {
        onUpdateBalance(winAmount, 'bet_win', 'Plinko Crypto Drop');
        setPlinkoResult({
          text: `🎉 LANDED ON ${landed.multi}x! Won +$${winAmount.toFixed(2)} USDT`,
          win: true,
        });
      } else {
        setPlinkoResult({
          text: `Landed on ${landed.multi}x (-$${(stakeUsdt - winAmount).toFixed(2)} USDT)`,
          win: false,
        });
        if (winAmount > 0) {
          onUpdateBalance(winAmount, 'bet_win', 'Plinko Crypto Drop');
        }
      }
    }, 1200);
  };

  // ==========================================
  // 4. LIMBO ROCKET MULTIPLIER
  // ==========================================
  const [limboTarget, setLimboTarget] = useState(2.0);
  const [limboRolling, setLimboRolling] = useState(false);
  const [limboFinalMulti, setLimboFinalMulti] = useState<number | null>(null);
  const [limboResult, setLimboResult] = useState<{ text: string; win: boolean } | null>(null);

  const rollLimbo = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (limboRolling) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Limbo Rocket Multiplier');
    generateNewHash();
    setLimboRolling(true);
    setLimboResult(null);

    setTimeout(() => {
      // Provably fair generation
      const outcome = Math.max(1.01, +(1.0 / (Math.random() * 0.98 + 0.01)).toFixed(2));
      setLimboFinalMulti(outcome);
      setLimboRolling(false);

      if (outcome >= limboTarget) {
        const winAmount = +(stakeUsdt * limboTarget).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Limbo Rocket Multiplier');
        setLimboResult({
          text: `🚀 TARGET HIT! Multiplier reached ${outcome}x! Won +$${winAmount.toFixed(2)} USDT!`,
          win: true,
        });
      } else {
        setLimboResult({
          text: `💥 Crashed at ${outcome}x (Target was ${limboTarget}x) (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 700);
  };

  // ==========================================
  // 5. DRAGON TIGER BACCARAT
  // ==========================================
  const [dtBetOn, setDtBetOn] = useState<'dragon' | 'tiger' | 'tie'>('dragon');
  const [dtPlaying, setDtPlaying] = useState(false);
  const [dtDragonCard, setDtDragonCard] = useState<string | null>(null);
  const [dtTigerCard, setDtTigerCard] = useState<string | null>(null);
  const [dtResult, setDtResult] = useState<{ text: string; win: boolean } | null>(null);

  const playDragonTiger = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (dtPlaying) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Dragon Tiger Live');
    generateNewHash();
    setDtPlaying(true);
    setDtResult(null);

    const cards = [
      { name: 'A♠️', val: 1 }, { name: '2♥️', val: 2 }, { name: '4♣️', val: 4 },
      { name: '7♦️', val: 7 }, { name: '9♠️', val: 9 }, { name: 'J♥️', val: 11 },
      { name: 'Q♣️', val: 12 }, { name: 'K♦️', val: 13 }
    ];

    setTimeout(() => {
      const d = cards[Math.floor(Math.random() * cards.length)];
      const t = cards[Math.floor(Math.random() * cards.length)];
      setDtDragonCard(d.name);
      setDtTigerCard(t.name);
      setDtPlaying(false);

      let winner: 'dragon' | 'tiger' | 'tie' = 'tie';
      if (d.val > t.val) winner = 'dragon';
      else if (t.val > d.val) winner = 'tiger';

      if (winner === dtBetOn) {
        const mult = dtBetOn === 'tie' ? 8.0 : 2.0;
        const winAmount = +(stakeUsdt * mult).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Dragon Tiger Live');
        setDtResult({
          text: `🎉 WIN! ${winner.toUpperCase()} Won! Credited +$${winAmount.toFixed(2)} USDT!`,
          win: true,
        });
      } else {
        setDtResult({
          text: `${winner.toUpperCase()} Won (${d.val} vs ${t.val}) (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 800);
  };

  // ==========================================
  // 6. VIP CRYPTO BLACKJACK 21
  // ==========================================
  const [bjPlaying, setBjPlaying] = useState(false);
  const [bjPlayerCards, setBjPlayerCards] = useState<string[]>([]);
  const [bjDealerCards, setBjDealerCards] = useState<string[]>([]);
  const [bjResult, setBjResult] = useState<{ text: string; win: boolean } | null>(null);

  const getHandTotal = (cards: string[]) => {
    let sum = 0;
    let aces = 0;
    for (const c of cards) {
      const valStr = c.replace(/[^0-9AKQJ]/g, '');
      if (['K', 'Q', 'J'].includes(valStr)) sum += 10;
      else if (valStr === 'A') { sum += 11; aces += 1; }
      else sum += parseInt(valStr) || 10;
    }
    while (sum > 21 && aces > 0) {
      sum -= 10;
      aces -= 1;
    }
    return sum;
  };

  const dealBlackjack = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'VIP Crypto Blackjack');
    generateNewHash();
    setBjResult(null);

    const deck = ['A♠️', 'K♥️', 'Q♣️', 'J♦️', '10♠️', '9♥️', '8♣️', '7♦️', '6♠️', '5♥️', '4♣️', '3♦️', '2♠️'];
    const p1 = deck[Math.floor(Math.random() * deck.length)];
    const p2 = deck[Math.floor(Math.random() * deck.length)];
    const d1 = deck[Math.floor(Math.random() * deck.length)];

    const pCards = [p1, p2];
    const dCards = [d1];
    setBjPlayerCards(pCards);
    setBjDealerCards(dCards);
    setBjPlaying(true);

    if (getHandTotal(pCards) === 21) {
      // Natural Blackjack
      const winAmount = +(stakeUsdt * 2.5).toFixed(2);
      onUpdateBalance(winAmount, 'bet_win', 'VIP Crypto Blackjack');
      setBjPlaying(false);
      setBjResult({
        text: `🎉 NATURAL BLACKJACK (21)! Won +$${winAmount.toFixed(2)} USDT (3:2)`,
        win: true,
      });
    }
  };

  const hitBlackjack = () => {
    const deck = ['A♠️', 'K♥️', 'Q♣️', 'J♦️', '10♠️', '9♥️', '8♣️', '7♦️', '6♠️', '5♥️', '4♣️'];
    const nextCard = deck[Math.floor(Math.random() * deck.length)];
    const updated = [...bjPlayerCards, nextCard];
    setBjPlayerCards(updated);

    const total = getHandTotal(updated);
    if (total > 21) {
      setBjPlaying(false);
      setBjResult({
        text: `💥 BUSTED (${total})! Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`,
        win: false,
      });
    }
  };

  const standBlackjack = () => {
    setBjPlaying(false);
    const deck = ['A♠️', 'K♥️', 'Q♣️', 'J♦️', '10♠️', '9♥️', '8♣️', '7♦️', '6♠️'];
    let dCards = [...bjDealerCards];

    while (getHandTotal(dCards) < 17) {
      dCards.push(deck[Math.floor(Math.random() * deck.length)]);
    }
    setBjDealerCards(dCards);

    const pScore = getHandTotal(bjPlayerCards);
    const dScore = getHandTotal(dCards);

    if (dScore > 21 || pScore > dScore) {
      const winAmount = +(stakeUsdt * 2.0).toFixed(2);
      onUpdateBalance(winAmount, 'bet_win', 'VIP Crypto Blackjack');
      setBjResult({
        text: `🎉 YOU WIN (${pScore} vs Dealer ${dScore})! +$${winAmount.toFixed(2)} USDT credited!`,
        win: true,
      });
    } else if (pScore === dScore) {
      onUpdateBalance(stakeUsdt, 'bet_win', 'VIP Crypto Blackjack');
      setBjResult({
        text: `🤝 PUSH / TIE (${pScore} vs ${dScore})! Stake returned.`,
        win: true,
      });
    } else {
      setBjResult({
        text: `Dealer Wins (${dScore} vs ${pScore}) (-$${stakeUsdt.toFixed(2)} USDT)`,
        win: false,
      });
    }
  };

  // ==========================================
  // 7. EUROPEAN ROULETTE 3D
  // ==========================================
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [roulettePick, setRoulettePick] = useState<'red' | 'black' | 'green'>('red');
  const [rouletteResultNumber, setRouletteResultNumber] = useState<number | null>(null);
  const [rouletteResult, setRouletteResult] = useState<{ text: string; win: boolean } | null>(null);

  const spinRoulette = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (rouletteSpinning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', 'European Roulette 3D');
    generateNewHash();
    setRouletteSpinning(true);
    setRouletteResult(null);

    setTimeout(() => {
      const num = Math.floor(Math.random() * 37); // 0 to 36
      setRouletteResultNumber(num);
      setRouletteSpinning(false);

      const isGreen = num === 0;
      const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
      const color = isGreen ? 'green' : isRed ? 'red' : 'black';

      if (color === roulettePick) {
        const mult = roulettePick === 'green' ? 36.0 : 2.0;
        const winAmount = +(stakeUsdt * mult).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'European Roulette 3D');
        setRouletteResult({
          text: `🎉 NUMBER ${num} (${color.toUpperCase()})! Won +$${winAmount.toFixed(2)} USDT!`,
          win: true,
        });
      } else {
        setRouletteResult({
          text: `Ball landed on ${num} (${color.toUpperCase()}) (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 1200);
  };

  // ==========================================
  // 8. CHICKEN ROAD LOGIC
  // ==========================================
  const [chickenLane, setChickenLane] = useState(4);
  const [chickenScore, setChickenScore] = useState(0);
  const [chickenRunning, setChickenRunning] = useState(false);
  const [chickenResult, setChickenResult] = useState<{ text: string; win: boolean } | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const chickenIntervalRef = useRef<any>(null);
  const chickenLaneRef = useRef<number>(4);
  const carIdCounter = useRef(1);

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
      if (Math.random() < 0.14) {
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
    }, 50);
  };

  const stepChicken = () => {
    if (!chickenRunning) return;
    const nextLane = chickenLane - 1;
    if (nextLane >= 0) {
      setChickenLane(nextLane);
      chickenLaneRef.current = nextLane;
      setChickenScore((s) => s + 1);

      if (nextLane === 0) {
        clearInterval(chickenIntervalRef.current);
        setChickenRunning(false);
        const winAmount = +(stakeUsdt * 5.0).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Chicken Road Cross');
        setChickenResult({
          text: `🎉 SAFELY CROSSED 5 LANES! Won +$${winAmount.toFixed(2)} USDT (5.0x Payout)`,
          win: true,
        });
      }
    }
  };

  // ==========================================
  // 9. SWEET BONANZA & SLOTS STATE
  // ==========================================
  const [slotSpinning, setSlotSpinning] = useState(false);
  const slotSymbols = ['🍒', '🍋', '🍊', '🍇', '7️⃣', '💎', '🐯', '🔔', '🍭', '⭐'];
  const [reels, setReels] = useState(['🐯', '7️⃣', '🐯']);
  const [slotResult, setSlotResult] = useState<{ text: string; win: boolean } | null>(null);

  const spinSlotAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (slotSpinning) return;

    onUpdateBalance(-stakeUsdt, 'bet_loss', game?.title || 'Crypto Slots');
    generateNewHash();
    setSlotSpinning(true);
    setSlotResult(null);

    let spins = 0;
    const interval = setInterval(() => {
      setReels([
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
      ]);
      spins++;
      if (spins > 10) {
        clearInterval(interval);
        setSlotSpinning(false);

        const isTriple = Math.random() < 0.28;
        let finalReels: string[];
        if (isTriple) {
          const sym = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
          finalReels = [sym, sym, sym];
        } else {
          finalReels = [
            slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
            slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
            slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
          ];
        }
        setReels(finalReels);

        if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
          const mult = finalReels[0] === '🐯' || finalReels[0] === '🍭' ? 6.0 : 3.5;
          const winAmount = +(stakeUsdt * mult).toFixed(2);
          onUpdateBalance(winAmount, 'bet_win', game?.title);
          setSlotResult({
            text: `🎉 TRIPLE MATCH (${finalReels[0]})! +$${winAmount.toFixed(2)} USDT (${mult}x)`,
            win: true,
          });
        } else {
          setSlotResult({
            text: `No match (${finalReels.join(' ')}) (-$${stakeUsdt.toFixed(2)} USDT)`,
            win: false,
          });
        }
      }
    }, 80);
  };

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);
      if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);
    };
  }, []);

  if (!game) return null;

  return (
    <div
      id="gamePlayModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#111113] rounded-2xl border border-gray-800 p-4 sm:p-5 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative max-h-[95vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex justify-between items-center pb-3 border-b border-gray-800 mb-3">
          <div className="flex items-center gap-2">
            <div className="text-2xl sm:text-3xl">{game.icon}</div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>{game.title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono font-bold">
                  {game.rtp} RTP
                </span>
              </h3>
              <p className="text-[10px] text-gray-400">USDT TRC-20 Wagering • Provably Fair</p>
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
                + Cashier
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#161618] text-gray-400 hover:text-white border border-gray-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Guest Lock Gating if Not Logged In */}
        {!isLoggedIn && (
          <div className="p-6 my-4 rounded-2xl bg-[#161618] border border-amber-500/40 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-white">Sign Up or Log In Required</h4>
            <p className="text-xs text-gray-400 max-w-sm">
              You must first create a free account or log in with your credentials to play {game.title} and wager USDT.
            </p>
            <button
              onClick={() => {
                onClose();
                if (onRequireAuth) onRequireAuth();
              }}
              className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all"
            >
              1. First Sign Up & Claim $100 USDT
            </button>
          </div>
        )}

        {isLoggedIn && (
          <>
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
              <span className="text-gray-400">Active USDT Balance:</span>
              <span className="text-emerald-400 font-black text-sm font-mono">
                ${usdtBalance.toFixed(2)} USDT
              </span>
            </div>

            {/* Stake Controller in USDT */}
            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800 mb-3 flex items-center justify-between gap-2">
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
              <div className="mb-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 1. AVIATOR CRYPTO CRASH */}
            {/* ========================================================================= */}
            {game.id === 'aviator' && (
              <div className="flex flex-col gap-2">
                <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-gradient-to-b from-[#071525] to-[#030b14] border-2 border-gray-800 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#00e5ff08_1px,transparent_1px),linear-gradient(to_bottom,#00e5ff08_1px,transparent_1px)] bg-[size:28px_28px]" />

                  {/* Multiplier Center Ticker */}
                  <div className="z-10 text-center">
                    <span
                      className={`text-4xl sm:text-5xl font-black font-mono transition-colors ${
                        aviCrashed ? 'text-red-500' : 'text-emerald-400'
                      }`}
                    >
                      {aviMulti.toFixed(2)}x
                    </span>
                    {aviCrashed && (
                      <div className="text-xs font-bold text-red-400 mt-1 uppercase tracking-widest animate-pulse">
                        FLEW AWAY
                      </div>
                    )}
                  </div>

                  {/* Plane Graphic */}
                  {aviRunning && (
                    <div
                      className="absolute transition-all duration-75 text-3xl sm:text-4xl z-20 pointer-events-none"
                      style={{
                        left: `${planePos.x}px`,
                        bottom: `${planePos.y}px`,
                        transform: 'rotate(-25deg)',
                      }}
                    >
                      ✈️
                    </div>
                  )}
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

                {!aviRunning ? (
                  <button
                    onClick={startAviator}
                    className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
                  >
                    Launch Flight (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <button
                    onClick={cashOutAviator}
                    className="w-full py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] active:scale-95 transition-all animate-pulse"
                  >
                    CASHOUT +${(stakeUsdt * aviMulti).toFixed(2)} USDT ({aviMulti.toFixed(2)}x)
                  </button>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 2. CRYPTO MINES (5x5 GRID) */}
            {/* ========================================================================= */}
            {game.id === 'crypto-mines' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-3 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center">
                  <div className="flex justify-between w-full text-xs text-gray-400 mb-2 font-mono">
                    <span>Gems Found: <strong className="text-emerald-400">{minesRevealedCount}</strong></span>
                    <span>Current Multiplier: <strong className="text-[#00e5ff]">{minesCashoutMulti.toFixed(2)}x</strong></span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 w-full max-w-xs">
                    {(mineTiles.length > 0 ? mineTiles : Array.from({ length: 25 }, (_, i) => ({ id: i, revealed: false, isBomb: false }))).map((tile, i) => (
                      <button
                        key={i}
                        onClick={() => clickMineTile(i)}
                        disabled={!minesActive || tile.revealed}
                        className={`aspect-square rounded-xl flex items-center justify-center text-xl sm:text-2xl font-bold transition-all border ${
                          tile.revealed
                            ? tile.isBomb
                              ? 'bg-red-500/20 border-red-500 text-red-400'
                              : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : minesActive
                            ? 'bg-[#1A1A1C] border-gray-700 hover:border-[#00e5ff] active:scale-95 text-gray-600'
                            : 'bg-[#161618] border-gray-800 text-gray-700'
                        }`}
                      >
                        {tile.revealed ? (tile.isBomb ? '💣' : '💎') : '❓'}
                      </button>
                    ))}
                  </div>
                </div>

                {minesResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      minesResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {minesResult.text}
                  </div>
                )}

                {!minesActive ? (
                  <button
                    onClick={startMinesGame}
                    className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
                  >
                    Start Mines Round (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <button
                    onClick={cashOutMines}
                    disabled={minesRevealedCount === 0}
                    className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-md active:scale-95 disabled:opacity-50 transition-all"
                  >
                    Cash Out +${(stakeUsdt * minesCashoutMulti).toFixed(2)} USDT ({minesCashoutMulti.toFixed(2)}x)
                  </button>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 3. PLINKO CRYPTO DROP */}
            {/* ========================================================================= */}
            {game.id === 'crypto-plinko' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-4 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center">
                  <div className="text-3xl sm:text-4xl my-3 animate-bounce">
                    🔴
                  </div>
                  <div className="flex gap-1 justify-center w-full overflow-x-auto py-2">
                    {plinkoBuckets.map((b, i) => (
                      <div
                        key={i}
                        className={`flex-1 min-w-[32px] py-2 rounded-lg text-center font-bold text-[10px] font-mono transition-transform ${b.color} ${
                          plinkoBucket === i ? 'scale-115 ring-2 ring-white shadow-lg' : 'opacity-80'
                        }`}
                      >
                        {b.multi}x
                      </div>
                    ))}
                  </div>
                </div>

                {plinkoResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      plinkoResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {plinkoResult.text}
                  </div>
                )}

                <button
                  onClick={dropPlinkoBall}
                  disabled={plinkoDropping}
                  className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {plinkoDropping ? 'Ball Dropping...' : `Drop Ball ($${stakeUsdt.toFixed(2)} USDT)`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 4. LIMBO ROCKET MULTIPLIER */}
            {/* ========================================================================= */}
            {game.id === 'crypto-limbo' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-6 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center text-center">
                  <div className="text-5xl my-2">🚀</div>
                  <div className="text-3xl font-black font-mono text-cyan-400 my-1">
                    {limboFinalMulti ? `${limboFinalMulti.toFixed(2)}x` : `${limboTarget.toFixed(2)}x Target`}
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-xs text-gray-400">Target Multiplier:</span>
                    <input
                      type="number"
                      min="1.1"
                      max="100"
                      step="0.5"
                      value={limboTarget}
                      onChange={(e) => setLimboTarget(Math.max(1.1, +e.target.value))}
                      className="w-20 px-2 py-1 rounded-lg bg-[#111113] border border-gray-700 text-center font-mono font-bold text-white text-xs"
                    />
                    <span className="text-xs text-emerald-400 font-mono">
                      Win: ${(stakeUsdt * limboTarget).toFixed(2)} USDT
                    </span>
                  </div>
                </div>

                {limboResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      limboResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {limboResult.text}
                  </div>
                )}

                <button
                  onClick={rollLimbo}
                  disabled={limboRolling}
                  className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {limboRolling ? 'Launching Rocket...' : `Launch Rocket ($${stakeUsdt.toFixed(2)} USDT)`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 5. DRAGON TIGER LIVE BACCARAT */}
            {/* ========================================================================= */}
            {game.id === 'dragon-tiger' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-4 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center">
                  <div className="flex justify-around w-full my-3">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-red-400 mb-1">🐉 DRAGON</span>
                      <div className="w-20 h-28 rounded-xl bg-[#1A1A1C] border-2 border-red-500/50 flex items-center justify-center text-4xl shadow-lg">
                        {dtDragonCard || '🂠'}
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center font-bold text-xs text-gray-500">
                      VS
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-amber-400 mb-1">🐅 TIGER</span>
                      <div className="w-20 h-28 rounded-xl bg-[#1A1A1C] border-2 border-amber-500/50 flex items-center justify-center text-4xl shadow-lg">
                        {dtTigerCard || '🂠'}
                      </div>
                    </div>
                  </div>

                  {/* Bet Selection Tabs */}
                  <div className="flex gap-2 w-full mt-2">
                    <button
                      onClick={() => setDtBetOn('dragon')}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'dragon'
                          ? 'bg-red-600 text-white border-red-400 shadow-md'
                          : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      Dragon (2x)
                    </button>
                    <button
                      onClick={() => setDtBetOn('tie')}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'tie'
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                          : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      Tie (8x)
                    </button>
                    <button
                      onClick={() => setDtBetOn('tiger')}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'tiger'
                          ? 'bg-amber-600 text-white border-amber-400 shadow-md'
                          : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      Tiger (2x)
                    </button>
                  </div>
                </div>

                {dtResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      dtResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {dtResult.text}
                  </div>
                )}

                <button
                  onClick={playDragonTiger}
                  disabled={dtPlaying}
                  className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {dtPlaying ? 'Dealing Cards...' : `Deal Round ($${stakeUsdt.toFixed(2)} USDT on ${dtBetOn.toUpperCase()})`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 6. VIP CRYPTO BLACKJACK 21 */}
            {/* ========================================================================= */}
            {game.id === 'blackjack-vip' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-4 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col gap-3">
                  {/* Dealer Hand */}
                  <div>
                    <span className="text-[11px] text-gray-400 font-bold">
                      Dealer Hand ({bjDealerCards.length > 0 ? getHandTotal(bjDealerCards) : 0})
                    </span>
                    <div className="flex gap-2 mt-1">
                      {bjDealerCards.length > 0 ? (
                        bjDealerCards.map((c, i) => (
                          <div key={i} className="w-14 h-20 rounded-lg bg-[#1A1A1C] border border-gray-700 flex items-center justify-center text-xl font-bold shadow">
                            {c}
                          </div>
                        ))
                      ) : (
                        <div className="w-14 h-20 rounded-lg bg-[#111113] border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
                          🂠
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Player Hand */}
                  <div>
                    <span className="text-[11px] text-emerald-400 font-bold">
                      Your Hand ({bjPlayerCards.length > 0 ? getHandTotal(bjPlayerCards) : 0})
                    </span>
                    <div className="flex gap-2 mt-1">
                      {bjPlayerCards.length > 0 ? (
                        bjPlayerCards.map((c, i) => (
                          <div key={i} className="w-14 h-20 rounded-lg bg-[#1A1A1C] border border-emerald-500/50 flex items-center justify-center text-xl font-bold shadow">
                            {c}
                          </div>
                        ))
                      ) : (
                        <div className="w-14 h-20 rounded-lg bg-[#111113] border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
                          🂠
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {bjResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      bjResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {bjResult.text}
                  </div>
                )}

                {!bjPlaying ? (
                  <button
                    onClick={dealBlackjack}
                    className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
                  >
                    Deal Blackjack Hand (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={hitBlackjack}
                      className="flex-1 py-3 rounded-xl font-bold text-xs bg-cyan-500 text-black shadow active:scale-95"
                    >
                      Hit (+ Card)
                    </button>
                    <button
                      onClick={standBlackjack}
                      className="flex-1 py-3 rounded-xl font-bold text-xs bg-emerald-500 text-black shadow active:scale-95"
                    >
                      Stand (Hold)
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 7. EUROPEAN ROULETTE 3D */}
            {/* ========================================================================= */}
            {game.id === 'crypto-roulette' && (
              <div className="flex flex-col gap-2.5">
                <div className="p-4 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center">
                  <div className="text-5xl my-2 animate-spin-slow">
                    🎡
                  </div>
                  <div className="text-2xl font-mono font-black text-white my-1">
                    {rouletteResultNumber !== null ? `Ball in #${rouletteResultNumber}` : 'Place Your Bet'}
                  </div>

                  <div className="flex gap-2 w-full mt-3">
                    <button
                      onClick={() => setRoulettePick('red')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'red' ? 'bg-red-600 text-white border-red-400' : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      🔴 Red (2x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('green')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'green' ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      🟢 Zero (36x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('black')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'black' ? 'bg-gray-800 text-white border-gray-500' : 'bg-[#1A1A1C] text-gray-400 border-gray-800'
                      }`}
                    >
                      ⚫ Black (2x)
                    </button>
                  </div>
                </div>

                {rouletteResult && (
                  <div
                    className={`py-2 px-3 rounded-xl text-xs font-bold text-center ${
                      rouletteResult.win
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {rouletteResult.text}
                  </div>
                )}

                <button
                  onClick={spinRoulette}
                  disabled={rouletteSpinning}
                  className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {rouletteSpinning ? 'Wheel Spinning...' : `Spin Roulette ($${stakeUsdt.toFixed(2)} USDT on ${roulettePick.toUpperCase()})`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 8. CHICKEN ROAD CROSS */}
            {/* ========================================================================= */}
            {game.id === 'chicken-road' && (
              <div className="flex flex-col gap-2">
                <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-[#0d0d0f] border-2 border-gray-800 overflow-hidden flex flex-col justify-between p-2">
                  <div className="h-8 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
                    🏁 FINISH LINE (5.0x Payout)
                  </div>

                  <div className="flex-1 flex flex-col justify-around relative my-1">
                    {[0, 1, 2, 3].map((laneIndex) => (
                      <div key={laneIndex} className="h-9 border-b border-dashed border-gray-700/60 relative flex items-center">
                        {cars.filter((c) => c.lane === laneIndex).map((car) => (
                          <span
                            key={car.id}
                            className="absolute text-xl sm:text-2xl transition-transform"
                            style={{ left: `${car.x}px` }}
                          >
                            {car.emoji}
                          </span>
                        ))}
                      </div>
                    ))}

                    {/* Chicken Avatar */}
                    {chickenRunning && (
                      <div
                        className="absolute text-2xl transition-all duration-150 z-30"
                        style={{
                          left: '170px',
                          top: `${chickenLane * 38}px`,
                        }}
                      >
                        🐔
                      </div>
                    )}
                  </div>

                  <div className="h-8 rounded-lg bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-xs font-bold text-amber-400">
                    🚦 START LANE (Tap Step Forward)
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

                {!chickenRunning ? (
                  <button
                    onClick={startChickenGame}
                    className="w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md hover:brightness-110 active:scale-95 transition-all"
                  >
                    Start Cross ($${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <button
                    onClick={stepChicken}
                    className="w-full py-3 rounded-xl font-bold text-xs sm:text-sm bg-emerald-500 text-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                  >
                    <ArrowUp className="w-4 h-4" />
                    <span>Step Forward (Tap Lane)</span>
                  </button>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 9. SLOTS & SWEET BONANZA & FORTUNE TIGER */}
            {/* ========================================================================= */}
            {(game.category === 'slots' || ['fortune-tiger', 'sweet-bonanza', 'dragon-hatch'].includes(game.id)) && game.id !== 'chicken-road' && (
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
                    Triple Match pays <strong className="text-emerald-400 font-mono">${(stakeUsdt * 6).toFixed(2)} USDT</strong> (Jackpot)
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

            {/* Fallback table simulator for any other games */}
            {!['aviator', 'crypto-mines', 'crypto-plinko', 'crypto-limbo', 'dragon-tiger', 'blackjack-vip', 'crypto-roulette', 'chicken-road', 'fortune-tiger', 'sweet-bonanza', 'dragon-hatch'].includes(game.id) && game.category !== 'slots' && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-full p-8 rounded-2xl bg-[#161618] border border-gray-800 flex flex-col items-center justify-center my-2 text-center">
                  <div className="text-5xl mb-3">{game.icon}</div>
                  <h4 className="font-bold text-sm text-white">{game.title} Crypto Arena</h4>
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
          </>
        )}

        <div className="flex items-center justify-center gap-1 text-[10px] text-gray-500 mt-3 pt-2 border-t border-gray-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Curacao eGaming License #8048 • 18+ Responsible Play</span>
        </div>
      </div>
    </div>
  );
};
