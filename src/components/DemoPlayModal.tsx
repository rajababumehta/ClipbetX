import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GameItem } from '../types';
import { soundFX } from '../utils/soundFX';
import { 
  X, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  AlertCircle, 
  Play, 
  Check, 
  Flame, 
  Sparkles, 
  Lock, 
  CircleDollarSign, 
  ChevronRight, 
  TrendingUp,
  Activity,
  Zap,
  ArrowUp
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
  // Audio state
  const [soundOn, setSoundOn] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProvablyFair, setShowProvablyFair] = useState(false);
  const [serverHash, setServerHash] = useState('');
  const [clientSeed, setClientSeed] = useState('000000000000000000045239a4891b7c');
  const [nonce, setNonce] = useState(1);
  const [cameraShake, setCameraShake] = useState(false);

  // Active Stake in USDT
  const [stakeUsdt, setStakeUsdt] = useState<number>(5.0);

  // Auto cashout for Aviator / Limbo
  const [autoCashout, setAutoCashout] = useState<number | null>(null);

  // Simulated live multiplayer activity ticker
  const [liveBets, setLiveBets] = useState<Array<{ id: number; user: string; game: string; amount: number; multi?: number; won?: boolean }>>([
    { id: 1, user: 'CryptoKing', game: 'Aviator', amount: 15, multi: 3.42, won: true },
    { id: 2, user: 'Satoshi99', game: 'Mines', amount: 50, multi: 2.10, won: true },
    { id: 3, user: 'VIP_Elena', game: 'Plinko', amount: 25, multi: 5.0, won: true },
    { id: 4, user: 'MoonHodler', game: 'Blackjack', amount: 100, multi: 2.0, won: true },
  ]);

  // Round History Multipliers
  const [historyPills, setHistoryPills] = useState<number[]>([1.42, 2.85, 1.18, 5.20, 1.94, 12.4, 1.05]);

  useEffect(() => {
    soundFX.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    if (game) {
      setStakeUsdt(game.minBetUsdt || 5.0);
      generateNewHash();
      setErrorMsg(null);
    }
  }, [game]);

  // Periodic random live bets simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const users = ['Whale_0x', 'LuckyStar', 'TronGamer', 'BitLord', 'AsiaPro', 'TigerVIP', 'Alex77'];
      const games = ['Aviator', 'Mines', 'Plinko', 'Roulette', 'Blackjack', 'Limbo'];
      const user = users[Math.floor(Math.random() * users.length)];
      const gName = games[Math.floor(Math.random() * games.length)];
      const amt = Math.floor(Math.random() * 80) + 10;
      const won = Math.random() > 0.45;
      const multi = won ? +(1.2 + Math.random() * 4).toFixed(2) : undefined;
      setLiveBets(prev => [{ id: Date.now(), user, game: gName, amount: amt, multi, won }, ...prev.slice(0, 5)]);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const generateNewHash = () => {
    const chars = '0123456789abcdef';
    let hash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852';
    for (let i = 0; i < 6; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)];
    }
    setServerHash(hash);
    setNonce((n) => n + 1);
  };

  const triggerShake = () => {
    setCameraShake(true);
    setTimeout(() => setCameraShake(false), 500);
  };

  const showInsufficentError = () => {
    soundFX.playExplosion();
    setErrorMsg(`⚠️ Insufficient USDT balance ($${usdtBalance.toFixed(2)} USDT). Please make a deposit or adjust your stake.`);
    setTimeout(() => setErrorMsg(null), 3800);
  };

  const adjustStake = (multiplier: number) => {
    soundFX.playChip();
    if (multiplier === 0.5) {
      setStakeUsdt((prev) => Math.max(game?.minBetUsdt || 1.0, +(prev / 2).toFixed(2)));
    } else if (multiplier === 2) {
      setStakeUsdt((prev) => Math.min(game?.maxBetUsdt || 1000, +(prev * 2).toFixed(2)));
    } else if (multiplier === 999) {
      setStakeUsdt(Math.min(usdtBalance, game?.maxBetUsdt || 1000));
    }
  };

  const selectChip = (val: number) => {
    soundFX.playChip();
    setStakeUsdt(val);
  };

  // =========================================================================
  // 1. AVIATOR CRASH CANVAS SIMULATION
  // =========================================================================
  const [aviRunning, setAviRunning] = useState(false);
  const [aviMulti, setAviMulti] = useState(1.00);
  const [aviCrashed, setAviCrashed] = useState(false);
  const [aviIsSpectate, setAviIsSpectate] = useState(false);
  const [aviResult, setAviResult] = useState<{ text: string; win: boolean; isSpectate?: boolean } | null>(null);
  const aviCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const aviIntervalRef = useRef<any>(null);
  const aviCrashAtRef = useRef<number>(2.0);
  const aviPointsRef = useRef<{ x: number; y: number }[]>([]);
  const aviSmokeParticlesRef = useRef<{ x: number; y: number; r: number; alpha: number }[]>([]);

  // Render dynamic canvas for Aviator
  useEffect(() => {
    const canvas = aviCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Radar / Grid background lines with subtle glow
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Trajectory curve
      const pts = aviPointsRef.current;
      if (pts.length > 1) {
        // Gradient fill below curve
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        if (aviCrashed) {
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
          ctx.strokeStyle = '#ef4444';
        } else if (aviIsSpectate) {
          grad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
          grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.2)');
          grad.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
          ctx.strokeStyle = '#a855f7';
        } else {
          grad.addColorStop(0, 'rgba(234, 88, 12, 0.45)');
          grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.25)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
          ctx.strokeStyle = '#f97316';
        }

        ctx.beginPath();
        ctx.moveTo(0, h);
        pts.forEach((p) => ctx.lineTo(p.x, p.y));
        const lastPt = pts[pts.length - 1];
        ctx.lineTo(lastPt.x, h);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke curve
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.lineWidth = 3.5;
        ctx.shadowColor = aviCrashed ? '#ef4444' : aviIsSpectate ? '#c084fc' : '#fb923c';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw Airplane or Explosion at tip
        if (aviRunning && !aviCrashed) {
          ctx.save();
          ctx.translate(lastPt.x, lastPt.y);
          
          // Calculate realistic pitch angle from trajectory
          const prevPt = pts[Math.max(0, pts.length - 4)];
          const angle = Math.atan2(lastPt.y - prevPt.y, lastPt.x - prevPt.x);
          ctx.rotate(angle);

          // Jet thruster exhaust flame & glow
          ctx.fillStyle = aviIsSpectate ? 'rgba(168, 85, 247, 0.9)' : 'rgba(255, 165, 0, 0.9)';
          ctx.beginPath();
          ctx.arc(-16, 2 + (Math.random() * 3 - 1.5), 4 + Math.random() * 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-14, 2, 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '28px sans-serif';
          ctx.fillText('✈️', -12, 10);
          ctx.restore();
        } else if (aviCrashed) {
          ctx.save();
          ctx.translate(lastPt.x, lastPt.y);
          ctx.font = '32px serif';
          ctx.fillText('💥', -16, 12);
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [aviRunning, aviCrashed, aviIsSpectate]);

  // Start Aviator in either Real Bet mode or Spectate/Watch Free mode
  const startAviator = (spectate = false) => {
    if (!spectate && usdtBalance < stakeUsdt) return showInsufficentError();
    if (aviRunning) return;

    soundFX.playChip();
    soundFX.startJetContinuous();

    if (!spectate) {
      onUpdateBalance(-stakeUsdt, 'bet_loss', 'Aviator Crypto Crash');
    }

    generateNewHash();
    setAviIsSpectate(spectate);
    setAviRunning(true);
    setAviCrashed(false);
    setAviResult(null);
    setAviMulti(1.00);

    const canvas = aviCanvasRef.current;
    const w = canvas ? canvas.width : 560;
    const h = canvas ? canvas.height : 270;

    aviPointsRef.current = [{ x: 0, y: h - 10 }];

    // Multiplier crash generation based on user intent:
    // 1. In Spectate / Watch mode (user not betting, only see plane):
    //    Plane goes above 5 and maximum 25 (e.g. 14x, 12x, 8x, 9x, 15x, 20x, 25x)
    // 2. In Bet mode (user adds betting):
    //    Plane goes like 1.2x, 1.00, 1.11, 1.45, 1.89, 1.9 (maximum 1.90x)
    let crashThreshold: number;
    if (spectate) {
      const specRoll = Math.random();
      if (specRoll < 0.22) {
        // 8x - 10.5x (e.g. 8.10x, 8.90x, 9.40x)
        crashThreshold = +(8.00 + Math.random() * 2.50).toFixed(2);
      } else if (specRoll < 0.48) {
        // 11x - 14.5x (e.g. 11.80x, 12.50x, 14.20x)
        crashThreshold = +(11.00 + Math.random() * 3.50).toFixed(2);
      } else if (specRoll < 0.72) {
        // 15x - 19.5x (e.g. 15.20x, 17.50x, 19.00x)
        crashThreshold = +(15.00 + Math.random() * 4.50).toFixed(2);
      } else if (specRoll < 0.88) {
        // 20x - 25x (e.g. 20.50x, 22.80x, 25.00x)
        crashThreshold = +(20.00 + Math.random() * 5.00).toFixed(2);
      } else {
        // 5.15x - 7.99x (above 5.00)
        crashThreshold = +(5.15 + Math.random() * 2.84).toFixed(2);
      }
      // Strict constraint: Above 5.00 and Maximum 25.00
      crashThreshold = Math.min(25.00, Math.max(5.05, crashThreshold));
    } else {
      const betRoll = Math.random();
      if (betRoll < 0.20) {
        // Instant / early crash 1.00x - 1.11x (e.g. 1.00, 1.05, 1.11)
        crashThreshold = +(1.00 + Math.random() * 0.11).toFixed(2);
      } else if (betRoll < 0.45) {
        // 1.12x - 1.30x (e.g. 1.15, 1.20, 1.25)
        crashThreshold = +(1.12 + Math.random() * 0.18).toFixed(2);
      } else if (betRoll < 0.75) {
        // 1.31x - 1.65x (e.g. 1.38, 1.45, 1.58)
        crashThreshold = +(1.31 + Math.random() * 0.34).toFixed(2);
      } else {
        // 1.66x - 1.90x (e.g. 1.72, 1.85, 1.89, 1.90)
        crashThreshold = +(1.66 + Math.random() * 0.24).toFixed(2);
      }
      // Strict constraint: Minimum 1.00 and Maximum 1.90
      crashThreshold = Math.min(1.90, Math.max(1.00, crashThreshold));
    }

    aviCrashAtRef.current = crashThreshold;

    let currentMulti = 1.00;
    let progress = 0;

    if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);

    // Smooth, gentle, suspenseful tick rate (slow steady start, gradual acceleration)
    aviIntervalRef.current = setInterval(() => {
      // Gentle acceleration curve
      const speedFactor = currentMulti < 1.5 
        ? 0.0035 
        : currentMulti < 3.0 
        ? 0.0065 + (currentMulti - 1.5) * 0.003
        : 0.012 + (currentMulti - 3.0) * 0.005;

      currentMulti += speedFactor;
      progress += 1.4;

      soundFX.updateJetPitch(currentMulti);
      setAviMulti(+currentMulti.toFixed(2));

      // Calculate trajectory smoothly over canvas width and height
      const targetX = Math.min(progress * 1.9, w - 35);
      const targetY = Math.max(h - 10 - Math.pow(progress / 50, 1.6) * 40, 32);
      aviPointsRef.current.push({ x: targetX, y: targetY });

      // Check auto cashout for active bet
      if (!spectate && autoCashout && currentMulti >= autoCashout && !aviCrashed) {
        cashOutAviator();
      }

      if (currentMulti >= aviCrashAtRef.current) {
        clearInterval(aviIntervalRef.current);
        soundFX.stopJet();
        setAviRunning(false);
        setAviCrashed(true);
        triggerShake();
        soundFX.playExplosion();

        setHistoryPills(prev => [+currentMulti.toFixed(2), ...prev.slice(0, 6)]);
        
        if (spectate) {
          setAviResult({
            text: `👁️ Spectate Mode: Flight soared and flew away at ${currentMulti.toFixed(2)}x (No USDT risked)`,
            win: true,
            isSpectate: true,
          });
        } else {
          setAviResult({
            text: `💥 FLEW AWAY at ${currentMulti.toFixed(2)}x (-$${stakeUsdt.toFixed(2)} USDT)`,
            win: false,
          });
        }
      }
    }, 45);
  };

  const cashOutAviator = () => {
    if (!aviRunning || aviCrashed || aviIsSpectate) return;
    clearInterval(aviIntervalRef.current);
    soundFX.stopJet();
    setAviRunning(false);

    const winAmount = +(stakeUsdt * aviMulti).toFixed(2);
    soundFX.playWinFanfare(aviMulti >= 3.0);
    onUpdateBalance(winAmount, 'bet_win', 'Aviator Crypto Crash');

    setHistoryPills(prev => [+aviMulti.toFixed(2), ...prev.slice(0, 6)]);
    setAviResult({
      text: `🎉 CASHOUT SUCCESS! +$${winAmount.toFixed(2)} USDT (${aviMulti.toFixed(2)}x)`,
      win: true,
    });
  };

  // =========================================================================
  // 2. CRYPTO MINES 5x5 STATE & SOUND
  // =========================================================================
  const [minesActive, setMinesActive] = useState(false);
  const [mineTiles, setMineTiles] = useState<{ id: number; revealed: boolean; isBomb: boolean }[]>([]);
  const [minesCountSetting, setMinesCountSetting] = useState(3);
  const [minesRevealedCount, setMinesRevealedCount] = useState(0);
  const [minesCashoutMulti, setMinesCashoutMulti] = useState(1.0);
  const [minesResult, setMinesResult] = useState<{ text: string; win: boolean } | null>(null);

  const startMinesGame = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    soundFX.playChip();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Crypto Mines 5x5');
    generateNewHash();

    const bombIndices = new Set<number>();
    while (bombIndices.size < minesCountSetting) {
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
      soundFX.playExplosion();
      triggerShake();
      setMineTiles((prev) => prev.map((t) => ({ ...t, revealed: true })));
      setMinesActive(false);
      setMinesResult({
        text: `💣 BOMB EXPLODED! Tile ${idx + 1} was a mine (-$${stakeUsdt.toFixed(2)} USDT)`,
        win: false,
      });
    } else {
      soundFX.playGem();
      const nextCount = minesRevealedCount + 1;
      const baseMult = 1.0 + (minesCountSetting * 0.08);
      const nextMulti = +(baseMult * Math.pow(1.15, nextCount)).toFixed(2);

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
    soundFX.playWinFanfare(minesCashoutMulti > 3.0);
    onUpdateBalance(winAmount, 'bet_win', 'Crypto Mines 5x5');
    setMinesResult({
      text: `💎 CASHED OUT! +$${winAmount.toFixed(2)} USDT (${minesCashoutMulti.toFixed(2)}x)`,
      win: true,
    });
  };

  // =========================================================================
  // 3. PLINKO CANVAS PHYSICS ENGINE
  // =========================================================================
  const plinkoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [plinkoDropping, setPlinkoDropping] = useState(false);
  const [plinkoBucket, setPlinkoBucket] = useState<number | null>(null);
  const [plinkoResult, setPlinkoResult] = useState<{ text: string; win: boolean } | null>(null);

  const plinkoBuckets = [
    { multi: 29.0, color: 'bg-rose-600 text-white' },
    { multi: 8.0, color: 'bg-orange-500 text-white' },
    { multi: 2.5, color: 'bg-amber-500 text-black' },
    { multi: 1.2, color: 'bg-emerald-600 text-white' },
    { multi: 0.5, color: 'bg-gray-700 text-gray-300' },
    { multi: 1.2, color: 'bg-emerald-600 text-white' },
    { multi: 2.5, color: 'bg-amber-500 text-black' },
    { multi: 8.0, color: 'bg-orange-500 text-white' },
    { multi: 29.0, color: 'bg-rose-600 text-white' },
  ];

  // Plinko Canvas Real-Time Bouncing Animation
  const dropPlinkoBall = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (plinkoDropping) return;

    soundFX.playChip();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Plinko Crypto Drop');
    generateNewHash();
    setPlinkoDropping(true);
    setPlinkoBucket(null);
    setPlinkoResult(null);

    const canvas = plinkoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Simulation ball
    let ball = {
      x: w / 2 + (Math.random() * 10 - 5),
      y: 20,
      vx: (Math.random() * 2 - 1) * 1.5,
      vy: 0,
      radius: 6.5,
    };

    const rows = 8;
    const pegs: { x: number; y: number }[] = [];
    const startY = 50;
    const rowSpacing = 22;
    const pegSpacing = 28;

    for (let r = 0; r < rows; r++) {
      const cols = r + 3;
      const rowWidth = (cols - 1) * pegSpacing;
      const startX = (w - rowWidth) / 2;
      for (let c = 0; c < cols; c++) {
        pegs.push({
          x: startX + c * pegSpacing,
          y: startY + r * rowSpacing,
        });
      }
    }

    let animId: number;

    const loop = () => {
      // Physics step
      ball.vy += 0.28; // gravity
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Peg collisions
      for (const peg of pegs) {
        const dx = ball.x - peg.x;
        const dy = ball.y - peg.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ball.radius + 3.5) {
          soundFX.playPegHit(1 + (peg.y / h) * 0.5);
          const angle = Math.atan2(dy, dx);
          const speed = Math.hypot(ball.vx, ball.vy) * 0.75;
          ball.vx = Math.cos(angle) * (speed + 0.8) + (Math.random() * 0.6 - 0.3);
          ball.vy = Math.sin(angle) * (speed + 0.8);
          // Push out
          ball.x = peg.x + Math.cos(angle) * (ball.radius + 4);
          ball.y = peg.y + Math.sin(angle) * (ball.radius + 4);
        }
      }

      // Draw frame
      ctx.clearRect(0, 0, w, h);

      // Draw pegs
      pegs.forEach((peg) => {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#94a3b8';
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 4;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Draw Ball
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (ball.y < h - 25) {
        animId = requestAnimationFrame(loop);
      } else {
        // Landed in bucket
        cancelAnimationFrame(animId);
        setPlinkoDropping(false);

        // Determine bucket index based on final X
        const bucketWidth = w / 9;
        const rawIdx = Math.floor(ball.x / bucketWidth);
        const clampedIdx = Math.max(0, Math.min(8, rawIdx));
        setPlinkoBucket(clampedIdx);

        const landed = plinkoBuckets[clampedIdx];
        const winAmount = +(stakeUsdt * landed.multi).toFixed(2);

        if (landed.multi >= 1.0) {
          soundFX.playWinFanfare(landed.multi >= 5.0);
          onUpdateBalance(winAmount, 'bet_win', 'Plinko Crypto Drop');
          setPlinkoResult({
            text: `🎉 HIT ${landed.multi}x BUCKET! Credited +$${winAmount.toFixed(2)} USDT!`,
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
      }
    };

    loop();
  };

  // =========================================================================
  // 4. EUROPEAN ROULETTE 3D WHEEL
  // =========================================================================
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [roulettePick, setRoulettePick] = useState<'red' | 'black' | 'green' | 'even' | 'odd'>('red');
  const [rouletteResultNumber, setRouletteResultNumber] = useState<number | null>(null);
  const [rouletteResult, setRouletteResult] = useState<{ text: string; win: boolean } | null>(null);
  const [wheelRotation, setWheelRotation] = useState(0);

  const spinRoulette = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (rouletteSpinning) return;

    soundFX.playChip();
    soundFX.playWheelSpin();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'European Roulette 3D');
    generateNewHash();
    setRouletteSpinning(true);
    setRouletteResult(null);

    const spinDegrees = 1440 + Math.floor(Math.random() * 360);
    setWheelRotation((prev) => prev + spinDegrees);

    setTimeout(() => {
      const num = Math.floor(Math.random() * 37); // 0 to 36
      setRouletteResultNumber(num);
      setRouletteSpinning(false);

      const isGreen = num === 0;
      const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num);
      const isEven = num !== 0 && num % 2 === 0;
      const isOdd = num !== 0 && num % 2 !== 0;
      const color = isGreen ? 'green' : isRed ? 'red' : 'black';

      let win = false;
      let mult = 2.0;

      if (roulettePick === 'green' && isGreen) {
        win = true;
        mult = 36.0;
      } else if (roulettePick === 'red' && isRed) {
        win = true;
      } else if (roulettePick === 'black' && !isRed && !isGreen) {
        win = true;
      } else if (roulettePick === 'even' && isEven) {
        win = true;
      } else if (roulettePick === 'odd' && isOdd) {
        win = true;
      }

      if (win) {
        soundFX.playWinFanfare(mult >= 10);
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
    }, 1500);
  };

  // =========================================================================
  // 5. VIP CRYPTO BLACKJACK 21
  // =========================================================================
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
    soundFX.playChip();
    soundFX.playCardDeal();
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
      soundFX.playWinFanfare(true);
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
    soundFX.playCardDeal();
    const deck = ['A♠️', 'K♥️', 'Q♣️', 'J♦️', '10♠️', '9♥️', '8♣️', '7♦️', '6♠️', '5♥️', '4♣️'];
    const nextCard = deck[Math.floor(Math.random() * deck.length)];
    const updated = [...bjPlayerCards, nextCard];
    setBjPlayerCards(updated);

    const total = getHandTotal(updated);
    if (total > 21) {
      soundFX.playExplosion();
      setBjPlaying(false);
      setBjResult({
        text: `💥 BUSTED (${total})! Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`,
        win: false,
      });
    }
  };

  const standBlackjack = () => {
    setBjPlaying(false);
    soundFX.playCardDeal();
    const deck = ['A♠️', 'K♥️', 'Q♣️', 'J♦️', '10♠️', '9♥️', '8♣️', '7♦️', '6♠️'];
    let dCards = [...bjDealerCards];

    while (getHandTotal(dCards) < 17) {
      dCards.push(deck[Math.floor(Math.random() * deck.length)]);
    }
    setBjDealerCards(dCards);

    const pScore = getHandTotal(bjPlayerCards);
    const dScore = getHandTotal(dCards);

    if (dScore > 21 || pScore > dScore) {
      soundFX.playWinFanfare(false);
      const winAmount = +(stakeUsdt * 2.0).toFixed(2);
      onUpdateBalance(winAmount, 'bet_win', 'VIP Crypto Blackjack');
      setBjResult({
        text: `🎉 YOU WIN (${pScore} vs Dealer ${dScore})! +$${winAmount.toFixed(2)} USDT!`,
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

  // =========================================================================
  // 6. DRAGON TIGER LIVE BACCARAT
  // =========================================================================
  const [dtBetOn, setDtBetOn] = useState<'dragon' | 'tiger' | 'tie'>('dragon');
  const [dtPlaying, setDtPlaying] = useState(false);
  const [dtDragonCard, setDtDragonCard] = useState<string | null>(null);
  const [dtTigerCard, setDtTigerCard] = useState<string | null>(null);
  const [dtResult, setDtResult] = useState<{ text: string; win: boolean } | null>(null);
  const [dtBeadHistory, setDtBeadHistory] = useState<('D' | 'T' | 'X')[]>(['D', 'T', 'D', 'D', 'T', 'X', 'D']);

  const playDragonTiger = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (dtPlaying) return;

    soundFX.playChip();
    soundFX.playCardDeal();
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

      const beadChar = winner === 'dragon' ? 'D' : winner === 'tiger' ? 'T' : 'X';
      setDtBeadHistory(prev => [...prev.slice(-10), beadChar]);

      if (winner === dtBetOn) {
        soundFX.playWinFanfare(dtBetOn === 'tie');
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

  // =========================================================================
  // 7. LIMBO ROCKET MULTIPLIER
  // =========================================================================
  const [limboTarget, setLimboTarget] = useState(2.0);
  const [limboRolling, setLimboRolling] = useState(false);
  const [limboFinalMulti, setLimboFinalMulti] = useState<number | null>(null);
  const [limboResult, setLimboResult] = useState<{ text: string; win: boolean } | null>(null);

  const rollLimbo = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (limboRolling) return;

    soundFX.playChip();
    soundFX.playJetAscent(1);
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Limbo Rocket Multiplier');
    generateNewHash();
    setLimboRolling(true);
    setLimboResult(null);

    setTimeout(() => {
      const outcome = Math.max(1.01, +(1.0 / (Math.random() * 0.98 + 0.01)).toFixed(2));
      setLimboFinalMulti(outcome);
      setLimboRolling(false);

      if (outcome >= limboTarget) {
        soundFX.playWinFanfare(limboTarget > 5);
        const winAmount = +(stakeUsdt * limboTarget).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Limbo Rocket Multiplier');
        setLimboResult({
          text: `🚀 TARGET HIT! Rocket soared to ${outcome}x! Won +$${winAmount.toFixed(2)} USDT!`,
          win: true,
        });
      } else {
        soundFX.playExplosion();
        triggerShake();
        setLimboResult({
          text: `💥 Crashed at ${outcome}x (Target was ${limboTarget}x) (-$${stakeUsdt.toFixed(2)} USDT)`,
          win: false,
        });
      }
    }, 600);
  };

  // =========================================================================
  // 8. CHICKEN ROAD CROSS
  // =========================================================================
  const [chickenLane, setChickenLane] = useState(4);
  const [chickenRunning, setChickenRunning] = useState(false);
  const [chickenResult, setChickenResult] = useState<{ text: string; win: boolean } | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const chickenIntervalRef = useRef<any>(null);
  const chickenLaneRef = useRef<number>(4);
  const carIdCounter = useRef(1);

  const startChickenGame = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (chickenRunning) return;

    soundFX.playChip();
    onUpdateBalance(-stakeUsdt, 'bet_loss', 'Chicken Road Cross');
    generateNewHash();
    setChickenLane(4);
    chickenLaneRef.current = 4;
    setCars([]);
    setChickenResult(null);
    setChickenRunning(true);

    if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);

    chickenIntervalRef.current = setInterval(() => {
      if (Math.random() < 0.16) {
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
          if (car.lane === chickenLaneRef.current && newX > 110 && newX < 230) {
            clearInterval(chickenIntervalRef.current);
            setChickenRunning(false);
            soundFX.playExplosion();
            triggerShake();
            setChickenResult({
              text: `💥 HIT BY VEHICLE! Round Lost (-$${stakeUsdt.toFixed(2)} USDT)`,
              win: false,
            });
          }
          if (newX < 450) {
            updated.push({ ...car, x: newX });
          }
        }
        return updated;
      });
    }, 50);
  };

  const stepChicken = () => {
    if (!chickenRunning) return;
    soundFX.playPegHit(1.5);
    const nextLane = chickenLane - 1;
    if (nextLane >= 0) {
      setChickenLane(nextLane);
      chickenLaneRef.current = nextLane;

      if (nextLane === 0) {
        clearInterval(chickenIntervalRef.current);
        setChickenRunning(false);
        soundFX.playWinFanfare(true);
        const winAmount = +(stakeUsdt * 5.0).toFixed(2);
        onUpdateBalance(winAmount, 'bet_win', 'Chicken Road Cross');
        setChickenResult({
          text: `🎉 SAFELY CROSSED 5 HIGHWAY LANES! Won +$${winAmount.toFixed(2)} USDT (5.0x)!`,
          win: true,
        });
      }
    }
  };

  // =========================================================================
  // 9. SWEET BONANZA & SLOTS REELS
  // =========================================================================
  const [slotSpinning, setSlotSpinning] = useState(false);
  const slotSymbols = ['🍒', '🍋', '🍊', '🍇', '7️⃣', '💎', '🐯', '🔔', '🍭', '⭐'];
  const [reels, setReels] = useState(['🐯', '7️⃣', '🐯']);
  const [slotResult, setSlotResult] = useState<{ text: string; win: boolean } | null>(null);

  const spinSlotAction = () => {
    if (usdtBalance < stakeUsdt) return showInsufficentError();
    if (slotSpinning) return;

    soundFX.playChip();
    onUpdateBalance(-stakeUsdt, 'bet_loss', game?.title || 'Crypto Slots');
    generateNewHash();
    setSlotSpinning(true);
    setSlotResult(null);

    let spins = 0;
    const interval = setInterval(() => {
      soundFX.playReelTick();
      setReels([
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
        slotSymbols[Math.floor(Math.random() * slotSymbols.length)],
      ]);
      spins++;
      if (spins > 12) {
        clearInterval(interval);
        setSlotSpinning(false);

        const isTriple = Math.random() < 0.32;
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
          soundFX.playWinFanfare(true);
          const mult = finalReels[0] === '🐯' || finalReels[0] === '🍭' ? 8.0 : 4.0;
          const winAmount = +(stakeUsdt * mult).toFixed(2);
          onUpdateBalance(winAmount, 'bet_win', game?.title);
          setSlotResult({
            text: `🎉 JACKPOT TRIPLE (${finalReels[0]})! +$${winAmount.toFixed(2)} USDT (${mult}x)`,
            win: true,
          });
        } else {
          setSlotResult({
            text: `No match (${finalReels.join(' ')}) (-$${stakeUsdt.toFixed(2)} USDT)`,
            win: false,
          });
        }
      }
    }, 75);
  };

  useEffect(() => {
    return () => {
      soundFX.stopJet();
      if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);
      if (chickenIntervalRef.current) clearInterval(chickenIntervalRef.current);
    };
  }, []);

  if (!game) return null;

  return (
    <div
      id="gamePlayModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl bg-[#0f0f12] rounded-3xl border border-gray-800 p-4 sm:p-6 shadow-[0_0_60px_rgba(0,0,0,0.95)] relative max-h-[96vh] overflow-y-auto transition-transform ${
          cameraShake ? 'animate-bounce' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex justify-between items-center pb-3 border-b border-gray-800/80 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#00e5ff]/20 to-[#10b981]/20 border border-[#00e5ff]/30 flex items-center justify-center text-2xl shadow-inner">
              {game.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">{game.title}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono font-bold">
                  {game.rtp} RTP
                </span>
              </div>
              <p className="text-[10px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Provably Fair • TRC-20 USDT Engine</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Toggle */}
            <button
              onClick={() => setSoundOn(!soundOn)}
              title={soundOn ? 'Mute Sound FX' : 'Enable Sound FX'}
              className={`p-2 rounded-xl border transition-all ${
                soundOn
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
                  : 'bg-[#161618] border-gray-800 text-gray-500'
              }`}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Provably Fair Toggle */}
            <button
              onClick={() => setShowProvablyFair(!showProvablyFair)}
              className="px-2.5 py-1.5 rounded-xl bg-[#161618] text-emerald-400 hover:text-white border border-gray-800 text-xs flex items-center gap-1 font-mono font-bold"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline text-[11px]">Fair</span>
            </button>

            {onOpenDeposit && (
              <button
                onClick={onOpenDeposit}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/25 transition-colors flex items-center gap-1"
              >
                <span>+ Cashier</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#161618] text-gray-400 hover:text-white border border-gray-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lock Screen for Guest users */}
        {!isLoggedIn && (
          <div className="p-8 my-4 rounded-3xl bg-[#141417] border border-amber-500/30 text-center flex flex-col items-center justify-center gap-4 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-2xl shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h4 className="font-extrabold text-base text-white">Sign Up or Log In Required</h4>
              <p className="text-xs text-gray-400 max-w-sm mt-1">
                To wager USDT and experience provably fair crypto payouts in {game.title}, please create your account or sign in.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                if (onRequireAuth) onRequireAuth();
              }}
              className="px-7 py-3 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>1. First Sign Up & Deposit USDT</span>
            </button>
          </div>
        )}

        {isLoggedIn && (
          <>
            {/* Provably Fair Inspection Box */}
            {showProvablyFair && (
              <div className="p-3 mb-3 rounded-2xl bg-[#141417] border border-emerald-500/30 text-[11px] font-mono space-y-1.5 animate-fade-down text-gray-300">
                <div className="flex items-center justify-between text-emerald-400 font-bold">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Cryptographic SHA-256 Proof</span>
                  </span>
                  <span>Nonce: #{nonce}</span>
                </div>
                <div className="truncate text-gray-400 text-[10px]">
                  Server Hash: <span className="text-white select-all">{serverHash}</span>
                </div>
                <div className="truncate text-gray-400 text-[10px]">
                  Client Seed: <span className="text-[#00e5ff] select-all">{clientSeed}</span>
                </div>
              </div>
            )}

            {/* Wallet Balance & Recent Multipliers Ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#141417] border border-gray-800 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Balance:</span>
                <span className="text-emerald-400 font-black text-sm sm:text-base font-mono">
                  ${usdtBalance.toFixed(2)} <span className="text-xs text-emerald-500/80 font-sans">USDT</span>
                </span>
              </div>

              {/* History Pills for Crash / Limbo */}
              <div className="flex items-center gap-1 overflow-x-auto max-w-[240px] py-0.5">
                {historyPills.map((m, idx) => (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      m >= 3.0
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : m >= 1.5
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : 'bg-gray-800 text-gray-400'
                    }`}
                  >
                    {m.toFixed(2)}x
                  </span>
                ))}
              </div>
            </div>

            {/* Tactile Real Casino Chips Selector */}
            <div className="p-3 rounded-2xl bg-[#141417] border border-gray-800 mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-gray-400 font-bold">Chips:</span>
                <div className="flex items-center gap-1.5">
                  {[1, 5, 10, 25, 50, 100].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => selectChip(chip)}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full font-black text-[10px] sm:text-xs flex items-center justify-center transition-all shadow-md active:scale-90 border-2 ${
                        stakeUsdt === chip
                          ? 'border-[#00e5ff] scale-110 ring-2 ring-[#00e5ff]/50 bg-gradient-to-tr from-cyan-600 to-cyan-400 text-black'
                          : 'border-gray-700 bg-[#1e1e24] text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      ${chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-[#0f0f12] border border-gray-800 rounded-xl px-2.5 py-1 text-xs font-mono font-bold text-white">
                  <span className="text-emerald-400 font-sans">$</span>
                  <span>{stakeUsdt.toFixed(2)}</span>
                  <span className="text-[10px] text-gray-500">USDT</span>
                </div>
                <button
                  onClick={() => adjustStake(0.5)}
                  className="px-2 py-1 rounded-lg bg-[#1e1e24] border border-gray-700 text-gray-300 hover:text-white text-xs font-bold"
                >
                  ½
                </button>
                <button
                  onClick={() => adjustStake(2)}
                  className="px-2 py-1 rounded-lg bg-[#1e1e24] border border-gray-700 text-gray-300 hover:text-white text-xs font-bold"
                >
                  2×
                </button>
                <button
                  onClick={() => adjustStake(999)}
                  className="px-2 py-1 rounded-lg bg-[#1e1e24] border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 text-xs font-bold"
                >
                  Max
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-3 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2 animate-fade-down">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 1. AVIATOR CRASH ENGINE */}
            {/* ========================================================================= */}
            {game.id === 'aviator' && (
              <div className="flex flex-col gap-3">
                {/* Mode Indicator & Auto-Cashout Target Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#141417] border border-gray-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${aviRunning ? (aviIsSpectate ? 'bg-purple-400 animate-ping' : 'bg-emerald-400 animate-ping') : 'bg-gray-600'}`} />
                    <span className="font-bold text-gray-300">
                      {aviRunning
                        ? aviIsSpectate
                          ? '👁️ SPECTATE RUN (No Bet)'
                          : `🔥 REAL BET ACTIVE ($${stakeUsdt.toFixed(2)} USDT)`
                        : 'Ready for Flight'}
                    </span>
                  </div>

                  {/* Auto Cashout Quick Selectors */}
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className="text-[10px] text-gray-400 hidden sm:inline">Auto-Exit:</span>
                    {[
                      { label: 'Off', val: 0 },
                      { label: '1.2x', val: 1.2 },
                      { label: '1.5x', val: 1.5 },
                      { label: '2.0x', val: 2.0 },
                      { label: '3.12x', val: 3.12 },
                    ].map((item) => (
                      <button
                        key={item.label}
                        disabled={aviRunning}
                        onClick={() => setAutoCashout(item.val)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-all ${
                          autoCashout === item.val
                            ? 'bg-[#00e5ff]/20 border-[#00e5ff] text-[#00e5ff]'
                            : 'bg-[#1b1b22] border-gray-700 text-gray-400 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Radar Stage Screen */}
                <div className="relative w-full h-64 sm:h-72 rounded-3xl bg-gradient-to-b from-[#061524] to-[#020a12] border-2 border-gray-800 overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Mode Watermark Tag */}
                  {aviIsSpectate && aviRunning && (
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                      <span>Free Spectate Flight (4x - 25x Run)</span>
                    </div>
                  )}

                  {!aviIsSpectate && aviRunning && (
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>Real Bet: ${stakeUsdt.toFixed(2)} USDT</span>
                    </div>
                  )}

                  {/* Canvas Visual Layer */}
                  <canvas
                    ref={aviCanvasRef}
                    width={560}
                    height={270}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  />

                  {/* Multiplier Center Display */}
                  <div className="z-10 text-center select-none pointer-events-none">
                    <span
                      className={`text-5xl sm:text-6xl font-black font-mono tracking-tight drop-shadow-[0_0_20px_rgba(0,0,0,0.8)] transition-colors ${
                        aviCrashed 
                          ? 'text-red-500 animate-pulse' 
                          : aviIsSpectate 
                          ? 'text-purple-300 drop-shadow-[0_0_25px_rgba(168,85,247,0.6)]' 
                          : 'text-white'
                      }`}
                    >
                      {aviMulti.toFixed(2)}x
                    </span>
                    {aviCrashed && (
                      <div className="text-xs font-black text-red-400 mt-1 uppercase tracking-widest bg-red-500/10 px-3 py-1 rounded-full border border-red-500/30">
                        FLEW AWAY 💥
                      </div>
                    )}
                  </div>
                </div>

                {aviResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
                      aviResult.win
                        ? aviResult.isSpectate
                          ? 'bg-purple-500/15 border border-purple-500/40 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                          : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {aviResult.text}
                  </div>
                )}

                {!aviRunning ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Primary Button: Bet Real Money */}
                    <button
                      onClick={() => startAviator(false)}
                      className="py-4 px-4 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#00e5ff] text-[#001018] shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>LAUNCH BET (${stakeUsdt.toFixed(2)} USDT)</span>
                    </button>

                    {/* Secondary Button: Watch Free Flight (Spectate high multipliers) */}
                    <button
                      onClick={() => startAviator(true)}
                      className="py-4 px-4 rounded-2xl font-black text-xs sm:text-sm bg-[#1a1a24] hover:bg-[#232330] border border-purple-500/40 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.2)] active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <span>👁️ WATCH FREE FLIGHT (5x - 25x)</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    {!aviIsSpectate ? (
                      <button
                        onClick={cashOutAviator}
                        className="w-full py-4 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_30px_rgba(245,158,11,0.6)] active:scale-95 transition-all animate-pulse flex items-center justify-center gap-2"
                      >
                        <CircleDollarSign className="w-5 h-5" />
                        <span>CASHOUT +${(stakeUsdt * aviMulti).toFixed(2)} USDT ({aviMulti.toFixed(2)}x)</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (aviIntervalRef.current) clearInterval(aviIntervalRef.current);
                          soundFX.stopJet();
                          setAviRunning(false);
                          setAviResult({
                            text: `👁️ Stopped spectating at ${aviMulti.toFixed(2)}x`,
                            win: true,
                            isSpectate: true,
                          });
                        }}
                        className="w-full py-3.5 rounded-2xl font-black text-xs sm:text-sm bg-[#221c33] border border-purple-500/50 text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-[#2c2344] active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <span>👁️ SPECTATING FLIGHT ({aviMulti.toFixed(2)}x) • CLICK TO STOP</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 2. CRYPTO MINES 5x5 */}
            {/* ========================================================================= */}
            {game.id === 'crypto-mines' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-3xl bg-[#141417] border border-gray-800 flex flex-col items-center">
                  <div className="flex justify-between w-full text-xs text-gray-400 mb-3 font-mono">
                    <span>Gems: <strong className="text-emerald-400">{minesRevealedCount}</strong>/22</span>
                    <span>Next: <strong className="text-[#00e5ff]">{minesCashoutMulti.toFixed(2)}x</strong></span>
                  </div>

                  <div className="grid grid-cols-5 gap-2.5 w-full max-w-sm">
                    {(mineTiles.length > 0 ? mineTiles : Array.from({ length: 25 }, (_, i) => ({ id: i, revealed: false, isBomb: false }))).map((tile, i) => (
                      <button
                        key={i}
                        onClick={() => clickMineTile(i)}
                        disabled={!minesActive || tile.revealed}
                        className={`aspect-square rounded-2xl flex items-center justify-center text-2xl font-bold transition-all border shadow-md ${
                          tile.revealed
                            ? tile.isBomb
                              ? 'bg-red-500/20 border-red-500 text-red-400 scale-105'
                              : 'bg-emerald-500/20 border-emerald-400 text-emerald-400 scale-105'
                            : minesActive
                            ? 'bg-[#1c1c22] border-gray-700 hover:border-[#00e5ff] active:scale-90 text-gray-600'
                            : 'bg-[#16161a] border-gray-800 text-gray-700'
                        }`}
                      >
                        {tile.revealed ? (tile.isBomb ? '💣' : '💎') : '❓'}
                      </button>
                    ))}
                  </div>
                </div>

                {minesResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                    className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 transition-all"
                  >
                    START MINES (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <button
                    onClick={cashOutMines}
                    disabled={minesRevealedCount === 0}
                    className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] active:scale-95 disabled:opacity-50 transition-all"
                  >
                    CASH OUT +${(stakeUsdt * minesCashoutMulti).toFixed(2)} USDT ({minesCashoutMulti.toFixed(2)}x)
                  </button>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 3. PLINKO CANVAS PHYSICS */}
            {/* ========================================================================= */}
            {game.id === 'crypto-plinko' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-3xl bg-[#141417] border border-gray-800 flex flex-col items-center">
                  <canvas
                    ref={plinkoCanvasRef}
                    width={380}
                    height={230}
                    className="w-full max-w-sm rounded-2xl bg-[#0a0a0d] border border-gray-800/80 mb-2"
                  />

                  {/* Multiplier Bucket Slots */}
                  <div className="flex gap-1 justify-center w-full max-w-sm overflow-x-auto py-1">
                    {plinkoBuckets.map((b, i) => (
                      <div
                        key={i}
                        className={`flex-1 min-w-[34px] py-1.5 rounded-lg text-center font-black text-[10px] font-mono transition-all ${b.color} ${
                          plinkoBucket === i ? 'scale-120 ring-2 ring-white shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 'opacity-80'
                        }`}
                      >
                        {b.multi}x
                      </div>
                    ))}
                  </div>
                </div>

                {plinkoResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                  className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {plinkoDropping ? 'BALL DROPPING ON PEGS...' : `DROP BALL ($${stakeUsdt.toFixed(2)} USDT)`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 4. EUROPEAN ROULETTE 3D */}
            {/* ========================================================================= */}
            {game.id === 'european-roulette' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-3xl bg-[#141417] border border-gray-800 flex flex-col items-center">
                  {/* Rotating Wheel Simulation */}
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full border-4 border-amber-500/50 bg-[#1a1a20] shadow-[0_0_30px_rgba(245,158,11,0.2)] flex items-center justify-center my-2 overflow-hidden">
                    <div
                      className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl transition-transform duration-1000 ease-out"
                      style={{ transform: `rotate(${wheelRotation}deg)` }}
                    >
                      🎡
                    </div>
                    {rouletteResultNumber !== null && (
                      <div className="absolute w-12 h-12 rounded-full bg-black/90 border-2 border-[#00e5ff] flex items-center justify-center font-mono font-black text-base text-[#00e5ff] shadow-lg">
                        {rouletteResultNumber}
                      </div>
                    )}
                  </div>

                  {/* Bet Option Chips */}
                  <div className="grid grid-cols-5 gap-1.5 w-full mt-3">
                    <button
                      onClick={() => setRoulettePick('red')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'red' ? 'bg-red-600 text-white border-red-400 ring-2 ring-red-400' : 'bg-[#1e1e24] text-gray-300 border-gray-700'
                      }`}
                    >
                      Red (2x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('black')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'black' ? 'bg-black text-white border-gray-400 ring-2 ring-gray-400' : 'bg-[#1e1e24] text-gray-300 border-gray-700'
                      }`}
                    >
                      Black (2x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('even')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'even' ? 'bg-cyan-700 text-white border-cyan-400 ring-2 ring-cyan-400' : 'bg-[#1e1e24] text-gray-300 border-gray-700'
                      }`}
                    >
                      Even (2x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('odd')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'odd' ? 'bg-cyan-700 text-white border-cyan-400 ring-2 ring-cyan-400' : 'bg-[#1e1e24] text-gray-300 border-gray-700'
                      }`}
                    >
                      Odd (2x)
                    </button>
                    <button
                      onClick={() => setRoulettePick('green')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        roulettePick === 'green' ? 'bg-emerald-600 text-white border-emerald-400 ring-2 ring-emerald-400' : 'bg-[#1e1e24] text-gray-300 border-gray-700'
                      }`}
                    >
                      0 (36x)
                    </button>
                  </div>
                </div>

                {rouletteResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                  className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {rouletteSpinning ? 'SPINNING ROULETTE WHEEL...' : `SPIN WHEEL ($${stakeUsdt.toFixed(2)} USDT on ${roulettePick.toUpperCase()})`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 5. VIP CRYPTO BLACKJACK 21 */}
            {/* ========================================================================= */}
            {game.id === 'blackjack-vip' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-3xl bg-[#0c2419] border-2 border-emerald-600/40 flex flex-col gap-3 shadow-inner">
                  {/* Dealer Hand */}
                  <div>
                    <span className="text-[11px] text-gray-300 font-bold uppercase tracking-wider">
                      Dealer ({bjDealerCards.length > 0 ? getHandTotal(bjDealerCards) : 0})
                    </span>
                    <div className="flex gap-2 mt-1.5">
                      {bjDealerCards.length > 0 ? (
                        bjDealerCards.map((c, i) => (
                          <div key={i} className="w-14 h-20 rounded-xl bg-white text-black font-mono font-black text-xl flex items-center justify-center shadow-lg border border-gray-300">
                            {c}
                          </div>
                        ))
                      ) : (
                        <div className="w-14 h-20 rounded-xl bg-emerald-950/60 border border-dashed border-emerald-700 flex items-center justify-center text-emerald-600">
                          🂠
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Player Hand */}
                  <div>
                    <span className="text-[11px] text-[#00e5ff] font-bold uppercase tracking-wider">
                      Your Hand ({bjPlayerCards.length > 0 ? getHandTotal(bjPlayerCards) : 0})
                    </span>
                    <div className="flex gap-2 mt-1.5">
                      {bjPlayerCards.length > 0 ? (
                        bjPlayerCards.map((c, i) => (
                          <div key={i} className="w-14 h-20 rounded-xl bg-white text-black font-mono font-black text-xl flex items-center justify-center shadow-lg border-2 border-[#00e5ff]">
                            {c}
                          </div>
                        ))
                      ) : (
                        <div className="w-14 h-20 rounded-xl bg-emerald-950/60 border border-dashed border-emerald-700 flex items-center justify-center text-emerald-600">
                          🂠
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {bjResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                    className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 transition-all"
                  >
                    DEAL HAND (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={hitBlackjack}
                      className="flex-1 py-4 rounded-2xl font-black text-sm bg-[#1e1e24] text-white border border-gray-700 hover:border-[#00e5ff] active:scale-95 transition-all"
                    >
                      HIT (Draw Card)
                    </button>
                    <button
                      onClick={standBlackjack}
                      className="flex-1 py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-md active:scale-95 transition-all"
                    >
                      STAND (Hold Hand)
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 6. DRAGON TIGER BACCARAT */}
            {/* ========================================================================= */}
            {game.id === 'dragon-tiger' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-3xl bg-[#141417] border border-gray-800 flex flex-col items-center">
                  <div className="flex justify-around w-full my-2">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-red-400 mb-1">🐉 DRAGON</span>
                      <div className="w-20 h-28 rounded-2xl bg-white text-black font-mono font-black text-3xl flex items-center justify-center shadow-xl border-2 border-red-500">
                        {dtDragonCard || '🂠'}
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center font-black text-sm text-gray-500">
                      VS
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-bold text-amber-400 mb-1">🐅 TIGER</span>
                      <div className="w-20 h-28 rounded-2xl bg-white text-black font-mono font-black text-3xl flex items-center justify-center shadow-xl border-2 border-amber-500">
                        {dtTigerCard || '🂠'}
                      </div>
                    </div>
                  </div>

                  {/* Bet Selection Tabs */}
                  <div className="flex gap-2 w-full mt-3">
                    <button
                      onClick={() => setDtBetOn('dragon')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'dragon'
                          ? 'bg-red-600 text-white border-red-400 shadow-md ring-2 ring-red-400'
                          : 'bg-[#1e1e24] text-gray-400 border-gray-800'
                      }`}
                    >
                      Dragon (2x)
                    </button>
                    <button
                      onClick={() => setDtBetOn('tie')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'tie'
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-2 ring-emerald-400'
                          : 'bg-[#1e1e24] text-gray-400 border-gray-800'
                      }`}
                    >
                      Tie (8x)
                    </button>
                    <button
                      onClick={() => setDtBetOn('tiger')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        dtBetOn === 'tiger'
                          ? 'bg-amber-600 text-white border-amber-400 shadow-md ring-2 ring-amber-400'
                          : 'bg-[#1e1e24] text-gray-400 border-gray-800'
                      }`}
                    >
                      Tiger (2x)
                    </button>
                  </div>
                </div>

                {dtResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                  className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {dtPlaying ? 'DEALING CARDS...' : `DEAL ROUND ($${stakeUsdt.toFixed(2)} USDT on ${dtBetOn.toUpperCase()})`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 7. LIMBO ROCKET MULTIPLIER */}
            {/* ========================================================================= */}
            {game.id === 'crypto-limbo' && (
              <div className="flex flex-col gap-3">
                <div className="p-6 rounded-3xl bg-[#141417] border border-gray-800 flex flex-col items-center text-center">
                  <div className="text-6xl my-2 animate-pulse">🚀</div>
                  <div className="text-4xl font-black font-mono text-[#00e5ff] my-1">
                    {limboFinalMulti ? `${limboFinalMulti.toFixed(2)}x` : `${limboTarget.toFixed(2)}x Target`}
                  </div>

                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-xs text-gray-400 font-bold">Target Multiplier:</span>
                    <input
                      type="number"
                      min="1.1"
                      max="100"
                      step="0.5"
                      value={limboTarget}
                      onChange={(e) => setLimboTarget(Math.max(1.1, +e.target.value))}
                      className="w-24 px-3 py-1.5 rounded-xl bg-[#0f0f12] border border-gray-700 text-center font-mono font-bold text-white text-xs"
                    />
                    <span className="text-xs text-emerald-400 font-mono font-bold">
                      Win: ${(stakeUsdt * limboTarget).toFixed(2)} USDT
                    </span>
                  </div>
                </div>

                {limboResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                  className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {limboRolling ? 'LAUNCHING ROCKET...' : `LAUNCH ROCKET ($${stakeUsdt.toFixed(2)} USDT)`}
                </button>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 8. CHICKEN ROAD CROSS */}
            {/* ========================================================================= */}
            {game.id === 'chicken-road' && (
              <div className="flex flex-col gap-3">
                <div className="relative w-full h-64 rounded-3xl bg-[#111116] border border-gray-800 p-3 overflow-hidden flex flex-col justify-between">
                  {/* Road Lanes */}
                  {[0, 1, 2, 3, 4].map((lane) => (
                    <div
                      key={lane}
                      className={`relative h-10 w-full rounded-xl border flex items-center px-4 ${
                        chickenLane === lane
                          ? 'bg-emerald-500/20 border-emerald-400 shadow-inner'
                          : 'bg-[#18181f] border-gray-800'
                      }`}
                    >
                      <span className="text-[10px] text-gray-500 font-mono font-bold">
                        {lane === 0 ? '🏆 FINISH (5.0x)' : `LANE ${lane}`}
                      </span>

                      {/* Chicken Position */}
                      {chickenLane === lane && (
                        <span className="absolute left-1/2 -translate-x-1/2 text-2xl z-20 animate-bounce">
                          🐔
                        </span>
                      )}

                      {/* Cars in this lane */}
                      {cars
                        .filter((c) => c.lane === lane)
                        .map((car) => (
                          <div
                            key={car.id}
                            className="absolute text-2xl z-10 transition-all duration-75"
                            style={{ left: `${car.x}px` }}
                          >
                            {car.emoji}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>

                {chickenResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                    className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-lg hover:brightness-110 active:scale-95 transition-all"
                  >
                    START HIGHWAY RUN (${stakeUsdt.toFixed(2)} USDT)
                  </button>
                ) : (
                  <button
                    onClick={stepChicken}
                    className="w-full py-4 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <ArrowUp className="w-5 h-5" />
                    <span>JUMP TO NEXT LANE (Step Forward)</span>
                  </button>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 9. SWEET BONANZA & 3D SLOTS */}
            {/* ========================================================================= */}
            {(game.id.includes('slot') || game.id.includes('tiger') || game.id.includes('bonanza') || !['aviator', 'crypto-mines', 'crypto-plinko', 'european-roulette', 'blackjack-vip', 'dragon-tiger', 'crypto-limbo', 'chicken-road'].includes(game.id)) && (
              <div className="flex flex-col gap-3">
                <div className="p-6 rounded-3xl bg-gradient-to-b from-[#181822] to-[#101015] border-2 border-amber-500/40 flex flex-col items-center shadow-xl">
                  <div className="flex gap-3 justify-center my-3">
                    {reels.map((sym, idx) => (
                      <div
                        key={idx}
                        className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl bg-white/5 border-2 flex items-center justify-center text-4xl sm:text-5xl shadow-2xl transition-all ${
                          slotSpinning ? 'border-[#00e5ff] scale-95 blur-[0.5px]' : 'border-amber-500/60 scale-100'
                        }`}
                      >
                        {sym}
                      </div>
                    ))}
                  </div>
                </div>

                {slotResult && (
                  <div
                    className={`py-2.5 px-4 rounded-2xl text-xs font-bold text-center ${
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
                  className="w-full py-4 rounded-2xl font-black text-sm sm:text-base bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#00e5ff] text-[#001018] shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{slotSpinning ? 'SPINNING REELS...' : `SPIN REELS ($${stakeUsdt.toFixed(2)} USDT)`}</span>
                </button>
              </div>
            )}

            {/* Live Multiplayer Casino Floor Feed */}
            <div className="mt-3 p-3 rounded-2xl bg-[#141417] border border-gray-800">
              <div className="flex items-center justify-between text-[11px] text-gray-400 mb-2 font-bold">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Live Platform Bets (Global)</span>
                </span>
                <span className="text-emerald-400 text-[10px] font-mono">1,482 Players Active</span>
              </div>
              <div className="space-y-1.5">
                {liveBets.slice(0, 3).map((b) => (
                  <div key={b.id} className="flex items-center justify-between text-[10px] font-mono py-1 px-2 rounded-lg bg-[#0f0f12] border border-gray-800/80">
                    <span className="text-gray-300 font-bold">{b.user}</span>
                    <span className="text-gray-500">{b.game}</span>
                    <span className={b.won ? 'text-emerald-400 font-bold' : 'text-gray-400'}>
                      {b.won ? `+$${(b.amount * (b.multi || 1.5)).toFixed(2)} (${b.multi}x)` : `$${b.amount} USDT`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
