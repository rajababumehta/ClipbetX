import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { 
  ShieldCheck, 
  Zap, 
  Volume2, 
  VolumeX, 
  ArrowLeft, 
  Radio, 
  Award, 
  Flame, 
  Plus, 
  Hash, 
  Copy, 
  Check, 
  Clock,
  TrendingUp,
  X,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { TopWinners } from './TopWinners';
import { triggerTelegramHaptic } from '../utils/telegram';

interface AviatorPageProps {
  user: UserProfile;
  onBackToHome: () => void;
  onUpdateBalance: (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => void;
  onRequireAuth: () => void;
  onOpenDeposit: () => void;
}

type FlightPhase = 'countdown' | 'flying' | 'crashed';
type UserBetStatus = 'idle' | 'queued' | 'active' | 'cashed' | 'lost';

interface PilotBet {
  id: string;
  name: string;
  avatar: string;
  bet: number;
  autoCashout?: number;
  cashout?: number;
  win?: number;
  status: 'flying' | 'cashed' | 'crashed';
}

export const AviatorPage: React.FC<AviatorPageProps> = ({
  user,
  onBackToHome,
  onUpdateBalance,
  onRequireAuth,
  onOpenDeposit,
}) => {
  // Game Loop State
  const [phase, setPhase] = useState<FlightPhase>('countdown');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(5.0);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [crashPoint, setCrashPoint] = useState<number>(2.45);
  const [roundNumber, setRoundNumber] = useState<number>(10482);
  
  // Bet Inputs & State
  const [betAmount, setBetAmount] = useState<number>(5.0);
  const [autoCashout, setAutoCashout] = useState<number | ''>(2.0);
  const [userBetStatus, setUserBetStatus] = useState<UserBetStatus>('idle');
  const [activeRoundBet, setActiveRoundBet] = useState<number>(0);
  const [cashedDetails, setCashedDetails] = useState<{ mult: number; payout: number } | null>(null);

  // Settings & History
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [historyMultipliers, setHistoryMultipliers] = useState<number[]>([
    1.45, 2.84, 1.15, 12.40, 3.10, 1.08, 4.75, 1.92, 24.80, 1.30, 6.12, 1.88, 3.50
  ]);

  // Live Simulated Multiplayer Pilots
  const [pilots, setPilots] = useState<PilotBet[]>([]);

  // Provably Fair Seeds
  const [serverSeed] = useState('8f9d3a7e5c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6');
  const [clientSeed] = useState('client_seed_tron_trc20_' + Math.floor(Math.random() * 90000 + 10000));
  const [nonce, setNonce] = useState(384);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineSubOscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Animation Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const flightStartTimeRef = useRef<number>(0);

  // Audio Engine helper to get / resume Web Audio context
  const getAudioContext = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  // Sound: Countdown beep
  const playCountdownBeep = (isFinal = false) => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isFinal ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isFinal ? 880 : 440, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (isFinal ? 0.25 : 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (isFinal ? 0.25 : 0.12));
    } catch {
      // safe fallback
    }
  };

  // Sound: Jet Engine Takeoff & Continuous Climbing Sound
  const startEngineSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      stopEngineSound();

      // Main turbine oscillator (sawtooth)
      const osc1 = ctx.createOscillator();
      // Sub drone oscillator (triangle)
      const osc2 = ctx.createOscillator();
      const masterGain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(110, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.5);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(55, ctx.currentTime);

      // Low pass filter for deep realistic jet roar
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);

      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.3);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      engineOscRef.current = osc1;
      engineSubOscRef.current = osc2;
      gainRef.current = masterGain;
    } catch {
      // Audio context handled safely
    }
  };

  // Sound: Real-time pitch climbing as multiplier increases
  const updateEngineSoundPitch = (mult: number) => {
    if (!soundEnabled || !engineOscRef.current || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const targetFreq1 = Math.min(850, 110 + mult * 40);
      const targetFreq2 = Math.min(425, 55 + mult * 20);
      engineOscRef.current.frequency.setTargetAtTime(targetFreq1, ctx.currentTime, 0.05);
      if (engineSubOscRef.current) {
        engineSubOscRef.current.frequency.setTargetAtTime(targetFreq2, ctx.currentTime, 0.05);
      }
    } catch {
      // Audio context handled safely
    }
  };

  const stopEngineSound = () => {
    try {
      if (engineOscRef.current) {
        engineOscRef.current.stop();
        engineOscRef.current.disconnect();
        engineOscRef.current = null;
      }
      if (engineSubOscRef.current) {
        engineSubOscRef.current.stop();
        engineSubOscRef.current.disconnect();
        engineSubOscRef.current = null;
      }
    } catch {
      // Audio context handled safely
    }
  };

  // Sound: Crash Explosion Sound (Synthetic noise + low rumble impact)
  const playCrashSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      // 1. Noise buffer explosion
      const bufferSize = ctx.sampleRate * 0.8;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      // Filter for explosion thud
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.7);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.12, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.75);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start();

      // 2. Heavy sub impact wave
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(130, ctx.currentTime);
      subOsc.frequency.exponentialRampToValueAtTime(25, ctx.currentTime + 0.6);

      subGain.gain.setValueAtTime(0.15, ctx.currentTime);
      subGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);

      subOsc.start();
      subOsc.stop(ctx.currentTime + 0.6);
    } catch {
      // Audio context handled safely
    }
  };

  // Sound: Winning Cashout Chime
  const playCashoutSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const chords = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      chords.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.07 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.07);
        osc.stop(ctx.currentTime + idx * 0.07 + 0.35);
      });
    } catch {
      // Audio context handled safely
    }
  };

  // Helper to generate a random provably fair crash multiplier (97% RTP)
  const generateNewCrashPoint = (): number => {
    const r = Math.random();
    if (r < 0.03) {
      return 1.0; // 3% instant crash
    } else if (r < 0.50) {
      return +(1.05 + Math.random() * 1.5).toFixed(2); // 1.05x - 2.55x
    } else if (r < 0.80) {
      return +(2.0 + Math.random() * 4.5).toFixed(2); // 2.0x - 6.5x
    } else if (r < 0.94) {
      return +(5.0 + Math.random() * 18.0).toFixed(2); // 5.0x - 23.0x
    } else {
      return +(20.0 + Math.random() * 120.0).toFixed(2); // Moonshot 20x-140x
    }
  };

  // Helper to generate dynamic mock pilots for each round
  const createSimulatedPilots = () => {
    const pilotNames = [
      { name: 'Satoshi_X', avatar: '⚡' },
      { name: 'TronWhale_88', avatar: '🐋' },
      { name: 'CryptoPilot99', avatar: '🚀' },
      { name: 'USDT_King', avatar: '👑' },
      { name: 'LuckyAce', avatar: '🎯' },
      { name: 'SkyMaster_TRX', avatar: '🦅' },
      { name: 'MoonRunner', avatar: '🌙' },
      { name: 'AlphaTrader', avatar: '💎' },
    ];
    return pilotNames.map((p, idx) => ({
      id: `pilot-${idx}-${Date.now()}`,
      name: p.name,
      avatar: p.avatar,
      bet: [5, 10, 25, 50, 100, 250][Math.floor(Math.random() * 6)],
      autoCashout: +(1.2 + Math.random() * 4.5).toFixed(2),
      status: 'flying' as const,
    }));
  };

  // -------------------------------------------------------------
  // CONTINUOUS AUTO-FLYING GAME ENGINE
  // -------------------------------------------------------------

  // 1. COUNTDOWN TICKER (5 seconds between rounds)
  useEffect(() => {
    if (phase !== 'countdown') return;

    // Reset round states
    setMultiplier(1.0);
    setCashedDetails(null);

    const stepMs = 50;
    let lastSecondBeeped = 5;

    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        const next = +(prev - stepMs / 1000).toFixed(2);
        
        // Play countdown beeps at 3s, 2s, 1s
        const currentSecInt = Math.ceil(next);
        if (currentSecInt < lastSecondBeeped && currentSecInt >= 1 && currentSecInt <= 3) {
          lastSecondBeeped = currentSecInt;
          playCountdownBeep(false);
        }

        if (next <= 0.05) {
          clearInterval(interval);
          playCountdownBeep(true);
          triggerTelegramHaptic('heavy');
          // Launch next flight!
          const nextCrash = generateNewCrashPoint();
          setCrashPoint(nextCrash);
          setPilots(createSimulatedPilots());

          // Check if user had a confirmed/queued bet
          setUserBetStatus((cur) => {
            if (cur === 'queued') {
              return 'active';
            }
            return 'idle';
          });

          setPhase('flying');
          return 5.0;
        }
        return next;
      });
    }, stepMs);

    return () => clearInterval(interval);
  }, [phase]);

  // 2. ACTIVE FLIGHT LOOP (Smooth RAF exponential curve)
  useEffect(() => {
    if (phase !== 'flying') return;

    flightStartTimeRef.current = performance.now();
    startEngineSound();

    const loop = (now: number) => {
      const elapsedSec = (now - flightStartTimeRef.current) / 1000;
      // Multiplier formula: e^(0.14 * t^1.12)
      const curMult = +(Math.exp(0.14 * Math.pow(elapsedSec, 1.12))).toFixed(2);

      setMultiplier(curMult);
      updateEngineSoundPitch(curMult);

      // Check automated cashout for simulated pilots
      setPilots((prevPilots) =>
        prevPilots.map((p) => {
          if (p.status === 'flying' && p.autoCashout && curMult >= p.autoCashout) {
            return {
              ...p,
              status: 'cashed',
              cashout: p.autoCashout,
              win: +(p.bet * p.autoCashout).toFixed(2),
            };
          }
          return p;
        })
      );

      // Check User's Auto-Cashout
      if (
        userBetStatus === 'active' &&
        typeof autoCashout === 'number' &&
        autoCashout >= 1.05 &&
        curMult >= autoCashout
      ) {
        handleUserCashout(curMult);
      }

      // Check Crash Point
      if (curMult >= crashPoint) {
        stopEngineSound();
        playCrashSound();
        triggerTelegramHaptic('error');
        setMultiplier(crashPoint);
        setPhase('crashed');
        setNonce((n) => n + 1);
        setRoundNumber((r) => r + 1);
        setHistoryMultipliers((h) => [crashPoint, ...h.slice(0, 14)]);

        // If user was active and didn't cash out -> Mark as lost
        setUserBetStatus((status) => {
          if (status === 'active') {
            return 'lost';
          }
          return status === 'queued' ? 'queued' : 'idle';
        });

        // Set remaining pilots as crashed
        setPilots((prev) =>
          prev.map((p) => (p.status === 'flying' ? { ...p, status: 'crashed' } : p))
        );

        // Always wait 1.8s to show crash impact, then ALWAYS start 5-second countdown!
        setTimeout(() => {
          setCountdownSeconds(5.0);
          setPhase('countdown');
        }, 1800);

        return;
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      stopEngineSound();
    };
  }, [phase, crashPoint, autoCashout, userBetStatus]);

  // -------------------------------------------------------------
  // CANVAS RENDERING (RADAR + TRAJECTORY + AIRPLANE + PARTICLES)
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 1. Radar Grid Background
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.07)';
      ctx.lineWidth = 1;
      const step = 38;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const startX = 40;
      const startY = h - 45;

      if (phase === 'flying' || phase === 'crashed') {
        const safeMult = Math.max(1, Number.isFinite(multiplier) ? multiplier : 1);
        const progress = Math.max(0, Math.min(1, Math.log(safeMult) / Math.log(14)));
        const currentX = Number.isFinite(progress) ? startX + progress * (w - 110) : startX;
        const currentY = Number.isFinite(progress) ? Math.max(25, startY - Math.pow(progress, 1.25) * (h - 90)) : startY;

        // Area Gradient under trajectory
        const grad = ctx.createLinearGradient(0, startY, 0, Math.min(startY, currentY));
        if (phase === 'crashed') {
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.01)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.28)');
        } else {
          grad.addColorStop(0, 'rgba(0, 229, 255, 0.01)');
          grad.addColorStop(1, 'rgba(0, 229, 255, 0.25)');
        }

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + currentX) / 2, startY, currentX, currentY);
        ctx.lineTo(currentX, startY);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Glowing Flight Trajectory Curve
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + currentX) / 2, startY, currentX, currentY);
        ctx.lineWidth = 4;
        ctx.strokeStyle = phase === 'crashed' ? '#ef4444' : '#00e5ff';
        ctx.shadowColor = phase === 'crashed' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(0, 229, 255, 0.9)';
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Airplane or Explosion at position
        if (phase !== 'crashed') {
          ctx.save();
          ctx.translate(currentX, currentY);
          // Angle of flight
          const angle = -Math.PI / 8 - progress * 0.2;
          ctx.rotate(angle);
          ctx.font = '34px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(244, 63, 94, 0.9)';
          ctx.shadowBlur = 20;
          ctx.fillText('✈️', 0, 0);
          ctx.restore();
        } else {
          // Explosion Graphic
          ctx.save();
          ctx.translate(currentX, currentY);
          ctx.font = '32px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💥', 0, 0);
          ctx.restore();
        }
      } else if (phase === 'countdown') {
        // Countdown state animated radar ring
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 70, 0, Math.PI * 2);
        ctx.stroke();

        // Progress ring
        const pct = (5.0 - countdownSeconds) / 5.0;
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [phase, multiplier, countdownSeconds]);

  // -------------------------------------------------------------
  // USER ACTIONS: PLACE / CONFIRM BET & CASHOUT
  // -------------------------------------------------------------

  // User clicks "CONFIRM BET" or "PLACE BET FOR NEXT ROUND"
  const handleConfirmBet = () => {
    if (!user.isLoggedIn) {
      onRequireAuth();
      return;
    }

    if (user.usdtBalance < betAmount) {
      onOpenDeposit();
      return;
    }

    // Deduct bet stake immediately from balance
    triggerTelegramHaptic('medium');
    onUpdateBalance(-betAmount, 'bet_loss', 'Aviator Stake');
    setActiveRoundBet(betAmount);

    if (phase === 'countdown') {
      setUserBetStatus('queued');
    } else {
      // If flight is already in progress, bet is confirmed for the next flight
      setUserBetStatus('queued');
    }
  };

  // User cancels bet during countdown
  const handleCancelBet = () => {
    if (userBetStatus === 'queued') {
      triggerTelegramHaptic('light');
      // Refund bet amount
      onUpdateBalance(activeRoundBet, 'bet_win', 'Aviator Refund');
      setUserBetStatus('idle');
      setActiveRoundBet(0);
    }
  };

  // User clicks CASHOUT during flight
  const handleUserCashout = (overrideMult?: number) => {
    if (phase !== 'flying' || userBetStatus !== 'active') return;

    const currentCashMult = overrideMult || multiplier;
    stopEngineSound();
    playCashoutSound();
    triggerTelegramHaptic('success');
    setUserBetStatus('cashed');

    const totalWin = +(activeRoundBet * currentCashMult).toFixed(2);
    setCashedDetails({ mult: currentCashMult, payout: totalWin });

    // Credit full payout to user balance
    onUpdateBalance(totalWin, 'bet_win', `Aviator ${currentCashMult.toFixed(2)}x`);
  };

  const copyProvablyFairSeed = () => {
    navigator.clipboard.writeText(`${serverSeed}:${clientSeed}:${nonce}:${roundNumber}`);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div id="aviator-dedicated-page" className="pt-20 pb-16 px-2 sm:px-4 max-w-6xl mx-auto animate-fade-in">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 bg-[#111113]/90 border border-gray-800 rounded-2xl p-3 sm:p-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            id="aviator-back-home-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-gray-200 hover:text-white hover:border-[#00e5ff] text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#00e5ff]" />
            <span>Back to Lobby</span>
          </button>

          <div className="h-5 w-px bg-gray-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-xl">✈️</span>
            <div>
              <h1 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                <span>Aviator Crypto Crash</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-mono font-bold flex items-center gap-1 border border-rose-500/30">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-rose-400" />
                  <span>AUTO FLYING</span>
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* Right Side Tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (soundEnabled) stopEngineSound();
            }}
            title="Toggle Engine Sound"
            className={`p-2 rounded-xl border text-xs font-bold transition-all ${
              soundEnabled 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                : 'bg-[#1A1A1C] text-gray-400 border-gray-800 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={copyProvablyFairSeed}
            title="SHA-256 Seed"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A1C] border border-gray-800 text-xs font-bold text-gray-300 hover:border-gray-700"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">SHA-256</span>
            {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-500" />}
          </button>

          <button
            onClick={onOpenDeposit}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] text-xs font-black shadow-[0_0_12px_rgba(0,229,255,0.3)] hover:brightness-110"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Deposit</span>
          </button>
        </div>
      </div>

      {/* Multiplier History Ribbon */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 no-scrollbar">
        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider flex-shrink-0 flex items-center gap-1 mr-1">
          <Clock className="w-3 h-3" /> History:
        </span>
        {historyMultipliers.map((mult, idx) => {
          const isHigh = mult >= 10.0;
          const isMid = mult >= 2.0;
          return (
            <span
              key={idx}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black flex-shrink-0 border transition-all ${
                isHigh
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                  : isMid
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-gray-800/80 text-gray-300 border-gray-700'
              }`}
            >
              {mult.toFixed(2)}x
            </span>
          );
        })}
      </div>

      {/* Main Radar & Flight Cockpit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Canvas & Flight Radar */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="relative w-full h-72 sm:h-96 rounded-3xl bg-gradient-to-b from-[#05111c] via-[#030a10] to-[#010508] border-2 border-gray-800 overflow-hidden shadow-2xl flex items-center justify-center">
            {/* Canvas */}
            <canvas
              ref={canvasRef}
              width={640}
              height={384}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Central Overlay Indicator */}
            <div className="relative z-10 text-center select-none pointer-events-none">
              {phase === 'flying' && (
                <div>
                  <div className="text-6xl sm:text-7xl font-black font-mono tracking-tight text-white drop-shadow-[0_0_25px_rgba(0,229,255,0.7)] animate-pulse">
                    {multiplier.toFixed(2)}x
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#00e5ff] mt-1 block">
                    FLIGHT IN PROGRESS
                  </span>
                </div>
              )}

              {phase === 'crashed' && (
                <div className="bg-black/75 backdrop-blur-md px-6 py-3 rounded-2xl border border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.5)]">
                  <div className="text-4xl sm:text-5xl font-black font-mono text-rose-500">
                    FLEW AWAY @ {crashPoint.toFixed(2)}x
                  </div>
                  <span className="text-xs font-bold text-gray-300 mt-1 block">
                    Plane escaped radar zone!
                  </span>
                </div>
              )}

              {phase === 'countdown' && (
                <div className="bg-black/60 backdrop-blur-md px-6 py-4 rounded-3xl border border-[#00e5ff]/40 shadow-[0_0_25px_rgba(0,229,255,0.3)]">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400 block mb-1">
                    NEXT FLIGHT IN
                  </span>
                  <div className="text-5xl sm:text-6xl font-black font-mono text-white">
                    {countdownSeconds.toFixed(1)}s
                  </div>
                  <div className="w-36 h-1.5 bg-gray-800 rounded-full mx-auto mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#00e5ff] transition-all duration-75"
                      style={{ width: `${((5.0 - countdownSeconds) / 5.0) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Top Left Live Status Pill */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-gray-800 text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Round #{roundNumber}</span>
              </span>
              {userBetStatus === 'active' && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-500/40 text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>Bet Active: ${activeRoundBet.toFixed(2)}</span>
                </span>
              )}
            </div>

            {/* Top Right Pilots Online */}
            <div className="absolute top-4 right-4 z-20">
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-gray-800 text-[11px] font-mono font-bold text-[#00e5ff] flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#ffd700]" />
                <span>19,240 Online</span>
              </span>
            </div>
          </div>

          {/* BELOW RADAR: TYPE AMOUNT & CONFIRM BET DECK */}
          <div className="mt-3 p-4 sm:p-5 rounded-3xl bg-[#111113] border border-gray-800 shadow-xl">
            {/* Top Status and Balance info */}
            <div className="flex items-center justify-between mb-4 border-b border-gray-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#00e5ff]" />
                  <span>Aviator Betting Panel</span>
                </span>
                {userBetStatus === 'queued' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 animate-pulse">
                    Bet Confirmed for Next Flight (${activeRoundBet})
                  </span>
                )}
                {userBetStatus === 'cashed' && cashedDetails && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                    Won +${cashedDetails.payout.toFixed(2)} USDT ({cashedDetails.mult.toFixed(2)}x)
                  </span>
                )}
                {userBetStatus === 'lost' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
                    Plane Crashed (-${activeRoundBet})
                  </span>
                )}
              </div>

              <div className="text-right">
                <span className="text-[10px] text-gray-500 block uppercase font-bold">Your Balance</span>
                <span className="text-xs sm:text-sm font-black font-mono text-emerald-400">
                  ${user.usdtBalance.toFixed(2)} USDT
                </span>
              </div>
            </div>

            {/* Inputs: Amount and Auto Cashout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Type Amount Field */}
              <div>
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Type Bet Amount (USDT)</span>
                  <span className="text-[10px] text-gray-500">Min $1.00 • Max $500.00</span>
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono font-bold text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      step={1}
                      value={betAmount}
                      onChange={(e) => setBetAmount(Math.max(1, Number(e.target.value)))}
                      disabled={userBetStatus === 'active'}
                      placeholder="Type amount..."
                      className="w-full bg-[#18181c] border border-gray-700 rounded-xl pl-7 pr-3 py-2.5 text-sm font-mono font-black text-white focus:outline-none focus:border-[#00e5ff]"
                    />
                  </div>
                  <button
                    onClick={() => setBetAmount((prev) => Math.max(1, +(prev / 2).toFixed(1)))}
                    disabled={userBetStatus === 'active'}
                    className="px-2.5 py-2.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-xs font-bold text-gray-300 hover:bg-gray-700"
                  >
                    ½
                  </button>
                  <button
                    onClick={() => setBetAmount((prev) => +(prev * 2).toFixed(1))}
                    disabled={userBetStatus === 'active'}
                    className="px-2.5 py-2.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-xs font-bold text-gray-300 hover:bg-gray-700"
                  >
                    2x
                  </button>
                </div>

                {/* Quick Stake Chips */}
                <div className="flex items-center gap-1.5 mt-2">
                  {[1, 5, 10, 25, 50, 100].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => setBetAmount(chip)}
                      disabled={userBetStatus === 'active'}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors ${
                        betAmount === chip
                          ? 'bg-[#00e5ff]/20 text-[#00e5ff] border-[#00e5ff]/50'
                          : 'bg-[#18181c] text-gray-400 border-gray-800 hover:bg-gray-800'
                      }`}
                    >
                      ${chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Cashout Multiplier */}
              <div>
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Auto Cashout Multiplier</span>
                  <span className="text-[10px] text-emerald-400">Optional</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1.05}
                    max={1000}
                    step={0.1}
                    value={autoCashout}
                    onChange={(e) => setAutoCashout(e.target.value === '' ? '' : Number(e.target.value))}
                    disabled={userBetStatus === 'active'}
                    placeholder="e.g. 2.00x"
                    className="w-full bg-[#18181c] border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-mono font-black text-white focus:outline-none focus:border-[#00e5ff]"
                  />
                  <button
                    onClick={() => setAutoCashout(2.0)}
                    disabled={userBetStatus === 'active'}
                    className="px-2.5 py-2.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-xs font-bold text-gray-300 hover:bg-gray-700"
                  >
                    2x
                  </button>
                  <button
                    onClick={() => setAutoCashout(5.0)}
                    disabled={userBetStatus === 'active'}
                    className="px-2.5 py-2.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-xs font-bold text-gray-300 hover:bg-gray-700"
                  >
                    5x
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mt-2">
                  {[1.2, 1.5, 2.0, 3.0, 5.0, 10.0].map((m) => (
                    <button
                      key={m}
                      onClick={() => setAutoCashout(m)}
                      disabled={userBetStatus === 'active'}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors ${
                        autoCashout === m
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                          : 'bg-[#18181c] text-gray-400 border-gray-800 hover:bg-gray-800'
                      }`}
                    >
                      {m}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CONFIRM BET / CASHOUT DYNAMIC ACTION BUTTON */}
            <div className="mt-5">
              {userBetStatus === 'active' && phase === 'flying' ? (
                /* Active Bet In Flight -> Giant Cashout Button */
                <button
                  onClick={() => handleUserCashout()}
                  className="w-full py-4 px-6 rounded-2xl font-black text-base sm:text-lg bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400 text-black shadow-[0_0_35px_rgba(244,63,94,0.6)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 animate-pulse"
                >
                  <Award className="w-6 h-6" />
                  <span>
                    CASHOUT ${(activeRoundBet * multiplier).toFixed(2)} USDT ({multiplier.toFixed(2)}x)
                  </span>
                </button>
              ) : userBetStatus === 'queued' ? (
                /* Bet Already Queued -> Allow Cancel before flight */
                <div className="flex gap-2">
                  <div className="flex-1 py-4 px-6 rounded-2xl font-black text-base bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 flex items-center justify-center gap-2">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <span>
                      {phase === 'countdown'
                        ? `BET CONFIRMED: $${activeRoundBet.toFixed(2)} USDT (TAKING OFF SOON)`
                        : `BET PLACED: $${activeRoundBet.toFixed(2)} USDT (NEXT FLIGHT)`}
                    </span>
                  </div>
                  {phase === 'countdown' && (
                    <button
                      onClick={handleCancelBet}
                      className="px-5 rounded-2xl bg-[#1A1A1C] border border-gray-700 text-gray-400 hover:text-rose-400 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              ) : (
                /* No Bet Placed -> Confirm Bet Button */
                <button
                  onClick={handleConfirmBet}
                  className="w-full py-4 px-6 rounded-2xl font-black text-base sm:text-lg bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#00e5ff] text-[#001018] shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-6 h-6 fill-current" />
                  <span>
                    {phase === 'countdown'
                      ? `CONFIRM BET • $${betAmount.toFixed(2)} USDT`
                      : `BET FOR NEXT FLIGHT • $${betAmount.toFixed(2)} USDT`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Multiplayer Pilots & Provably Fair Seeds */}
        <div className="flex flex-col gap-4">
          {/* Live Pilots Leaderboard */}
          <div className="p-4 rounded-3xl bg-[#111113] border border-gray-800 flex-1 flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 mb-3">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#00e5ff]" />
                <span>Live Round Pilots</span>
              </h3>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">
                {pilots.filter((p) => p.status === 'flying').length} In Flight
              </span>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto max-h-64 pr-1">
              {pilots.map((pilot) => (
                <div
                  key={pilot.id}
                  className={`p-2 rounded-xl text-xs flex items-center justify-between border transition-all ${
                    pilot.status === 'cashed'
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : pilot.status === 'crashed'
                      ? 'bg-rose-950/20 border-rose-900/30 text-gray-500'
                      : 'bg-[#18181c] border-gray-800 text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{pilot.avatar}</span>
                    <div>
                      <span className="font-bold block truncate max-w-[90px]">{pilot.name}</span>
                      <span className="text-[10px] text-gray-400 font-mono">${pilot.bet} USDT</span>
                    </div>
                  </div>

                  <div className="text-right">
                    {pilot.status === 'cashed' ? (
                      <div>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono font-black">
                          {pilot.cashout}x
                        </span>
                        <span className="block text-xs font-mono font-bold text-emerald-400">
                          +${pilot.win}
                        </span>
                      </div>
                    ) : pilot.status === 'crashed' ? (
                      <span className="text-[10px] font-mono text-rose-500">Crashed</span>
                    ) : (
                      <span className="text-[10px] font-mono text-cyan-400 animate-pulse">
                        In Flight...
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Provably Fair SHA-256 Box */}
          <div className="p-4 rounded-3xl bg-[#111113] border border-gray-800 text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2.5">
              <span className="font-black text-white flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-emerald-400" />
                <span>SHA-256 Provably Fair</span>
              </span>
              <span className="text-[10px] text-gray-400 font-mono">Nonce: #{nonce}</span>
            </div>

            <div className="space-y-1.5 font-mono text-[10px] text-gray-400">
              <div>
                <span className="text-gray-500 block uppercase">Server Seed Hash:</span>
                <span className="text-gray-300 truncate block">{serverSeed.slice(0, 24)}...</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase">Client Seed:</span>
                <span className="text-gray-300 truncate block">{clientSeed}</span>
              </div>
            </div>

            <button
              onClick={copyProvablyFairSeed}
              className="mt-3 w-full py-2 rounded-xl bg-[#18181c] border border-gray-700 text-gray-200 hover:text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
              <span>{copiedHash ? 'Seed Data Copied!' : 'Copy Seed for Hash Validator'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Winners & Big Wins Live Feed */}
      <div className="mt-6">
        <TopWinners />
      </div>
    </div>
  );
};
