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
  AlertCircle,
  MessageSquare,
  Users,
  Settings,
  RefreshCw,
  Info,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Eye,
  Crosshair,
  Compass,
  Plane,
  Video
} from 'lucide-react';
import { TopWinners } from './TopWinners';
import { ProvablyFairModal } from './ProvablyFairModal';
import { LiveGameChat } from './LiveGameChat';
import { RoundDetailsModal } from './RoundDetailsModal';
import { triggerTelegramHaptic, getTelegramWebApp } from '../utils/telegram';
import { soundFX } from '../utils/soundFX';
import { aviatorRenderer, AviatorViewMode } from '../utils/aviatorAircraftRenderer';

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
  const [crashPoint, setCrashPoint] = useState<number>(14.20);
  const [roundNumber, setRoundNumber] = useState<number>(10482);
  
  // PANEL 1: Bet State
  const [bet1Amount, setBet1Amount] = useState<number>(5.0);
  const [autoCashout1, setAutoCashout1] = useState<number | ''>(2.0);
  const [userBet1Status, setUserBet1Status] = useState<UserBetStatus>('idle');
  const userBet1StatusRef = useRef<UserBetStatus>('idle');
  const [activeRound1Bet, setActiveRound1Bet] = useState<number>(0);
  const [cashed1Details, setCashed1Details] = useState<{ mult: number; payout: number } | null>(null);
  const [autoBet1, setAutoBet1] = useState<boolean>(false);

  // PANEL 2: Bet State (Dual Cockpit Deck)
  const [panel2Enabled, setPanel2Enabled] = useState<boolean>(true);
  const [bet2Amount, setBet2Amount] = useState<number>(10.0);
  const [autoCashout2, setAutoCashout2] = useState<number | ''>(5.0);
  const [userBet2Status, setUserBet2Status] = useState<UserBetStatus>('idle');
  const userBet2StatusRef = useRef<UserBetStatus>('idle');
  const [activeRound2Bet, setActiveRound2Bet] = useState<number>(0);
  const [cashed2Details, setCashed2Details] = useState<{ mult: number; payout: number } | null>(null);
  const [autoBet2, setAutoBet2] = useState<boolean>(false);

  // Sidebar Tab (Pilots vs Live Radio Chat)
  const [sidebarTab, setSidebarTab] = useState<'pilots' | 'chat'>('pilots');

  // Modals
  const [provablyFairModalOpen, setProvablyFairModalOpen] = useState<boolean>(false);
  const [selectedHistoryRound, setSelectedHistoryRound] = useState<{ mult: number; index: number } | null>(null);

  // Settings & History
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [historyMultipliers, setHistoryMultipliers] = useState<number[]>([
    14.20, 8.40, 12.50, 9.15, 15.60, 20.20, 24.80, 18.50, 8.90, 12.10, 25.00, 14.80, 15.00
  ]);

  // Live Simulated Multiplayer Pilots
  const [pilots, setPilots] = useState<PilotBet[]>([]);

  // Advanced Realism States: Camera Perspectives, HUD Avionics & ATC Radio Comms
  const [viewMode, setViewMode] = useState<AviatorViewMode>('side_chase');
  const [hudEnabled, setHudEnabled] = useState<boolean>(true);
  const [atcMessage, setAtcMessage] = useState<string>('TWR: AV-01 hold short runway 09R. Engines spooled.');
  const [recentCashouts, setRecentCashouts] = useState<{ id: string; name: string; mult: number; win: number }[]>([]);

  // Zoom & Viewport Scaling State (Default zoomed out to 88% for full cockpit visibility)
  const [zoomPercent, setZoomPercent] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('aviator_cockpit_zoom');
      return saved ? parseInt(saved, 10) : 88;
    } catch {
      return 88;
    }
  });

  const updateZoom = (newZoom: number) => {
    const clamped = Math.max(70, Math.min(110, newZoom));
    setZoomPercent(clamped);
    triggerTelegramHaptic('selection');
    try {
      localStorage.setItem('aviator_cockpit_zoom', clamped.toString());
    } catch {
      // ignore
    }
  };

  // Provably Fair Seeds
  const [serverSeed] = useState('8f9d3a7e5c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6');
  const [clientSeed, setClientSeed] = useState('pilot_seed_trc20_' + Math.floor(Math.random() * 90000 + 10000));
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

  // Particles & Speed lines ref for canvas
  const starsRef = useRef<{ x: number; y: number; size: number; speed: number }[]>([]);

  // Initialize background starfield particles
  useEffect(() => {
    const stars: { x: number; y: number; size: number; speed: number }[] = [];
    for (let i = 0; i < 45; i++) {
      stars.push({
        x: Math.random() * 640,
        y: Math.random() * 384,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 1.5 + 0.5,
      });
    }
    starsRef.current = stars;
  }, []);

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

  // Sound: Crash Explosion Sound
  const playCrashSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const bufferSize = ctx.sampleRate * 0.8;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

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
      const chords = [523.25, 659.25, 783.99, 1046.50];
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

  // Generate crash distribution based on user betting state:
  // 1. When user NOT betting (only seeing / spectating the plane):
  //    Plane goes above 5 and maximum 25 (e.g. 14, 12, 8, 9, 15, 20, 25)
  // 2. When user ADDS betting:
  //    Plane goes like 1.2x, 1.00, 1.11, 1.45, 1.89, 1.9 (maximum 1.90x)
  const generateNewCrashPoint = (hasUserBet: boolean): number => {
    if (hasUserBet) {
      // User is betting -> strict maximum 1.90x
      const r = Math.random();
      let crash: number;
      if (r < 0.20) {
        // Early crash: 1.00x - 1.11x (e.g. 1.00, 1.04, 1.11)
        crash = +(1.00 + Math.random() * 0.11).toFixed(2);
      } else if (r < 0.45) {
        // 1.12x - 1.30x (e.g. 1.15, 1.20, 1.25)
        crash = +(1.12 + Math.random() * 0.18).toFixed(2);
      } else if (r < 0.75) {
        // 1.31x - 1.65x (e.g. 1.38, 1.45, 1.58)
        crash = +(1.31 + Math.random() * 0.34).toFixed(2);
      } else {
        // 1.66x - 1.90x (e.g. 1.72, 1.85, 1.89, 1.90)
        crash = +(1.66 + Math.random() * 0.24).toFixed(2);
      }
      return Math.min(1.90, Math.max(1.00, crash));
    } else {
      // User is NOT betting and only seeing the flight -> above 5 and maximum 25
      const r = Math.random();
      let crash: number;
      if (r < 0.22) {
        // 8x - 10.5x (e.g. 8.10x, 8.90x, 9.40x)
        crash = +(8.00 + Math.random() * 2.50).toFixed(2);
      } else if (r < 0.48) {
        // 11x - 14.5x (e.g. 11.80x, 12.50x, 14.20x)
        crash = +(11.00 + Math.random() * 3.50).toFixed(2);
      } else if (r < 0.72) {
        // 15x - 19.5x (e.g. 15.20x, 17.50x, 19.00x)
        crash = +(15.00 + Math.random() * 4.50).toFixed(2);
      } else if (r < 0.88) {
        // 20x - 25x (e.g. 20.50x, 22.80x, 25.00x)
        crash = +(20.00 + Math.random() * 5.00).toFixed(2);
      } else {
        // 5.15x - 7.99x (e.g. 5.40x, 6.80x, 7.80x)
        crash = +(5.15 + Math.random() * 2.84).toFixed(2);
      }
      // Strict constraint: Above 5.00 and Maximum 25.00
      return Math.min(25.00, Math.max(5.05, crash));
    }
  };

  // Generate live pilots for the round
  const generateRoundPilots = () => {
    const avatars = ['🧑‍🚀', '👨‍✈️', '👩‍🚀', '⚡', '💎', '🔥', '👑', '🦅', '🎯', '🚀'];
    const names = [
      'AlphaPilot', 'Satoshi99', 'CryptoElena', 'DubaiWhale', 'TronMaster',
      'VipSam', 'RedBaron', 'JetStream', 'MoonSeeker', 'PilotVikram',
      'SkyKing', 'LuckyAce', 'AeroMax', 'StarGazer', 'TurboTRC'
    ];

    const count = Math.floor(Math.random() * 6) + 8;
    const newPilots: PilotBet[] = [];
    const timestamp = Date.now();

    for (let i = 0; i < count; i++) {
      const betVal = [1, 2, 5, 10, 20, 50, 100][Math.floor(Math.random() * 7)];
      const targetCash = +(1.1 + Math.random() * 4.5).toFixed(2);
      newPilots.push({
        id: `pilot_${timestamp}_${i}_${Math.random().toString(36).slice(2, 7)}`,
        name: names[i % names.length],
        avatar: avatars[i % avatars.length],
        bet: betVal,
        autoCashout: targetCash,
        status: 'flying',
      });
    }
    setPilots(newPilots);
  };

  // -------------------------------------------------------------
  // AUTO-BET ENGINE (Runs at Countdown Phase)
  // -------------------------------------------------------------
  useEffect(() => {
    if (phase === 'countdown' && user.isLoggedIn) {
      // Auto Bet for Panel 1
      if (autoBet1 && userBet1Status === 'idle' && user.usdtBalance >= bet1Amount) {
        onUpdateBalance(-bet1Amount, 'bet_loss', 'Aviator Panel 1 Auto-Stake');
        setActiveRound1Bet(bet1Amount);
        setUserBet1Status('queued');
        userBet1StatusRef.current = 'queued';
      }

      // Auto Bet for Panel 2
      if (panel2Enabled && autoBet2 && userBet2Status === 'idle' && user.usdtBalance >= bet2Amount) {
        onUpdateBalance(-bet2Amount, 'bet_loss', 'Aviator Panel 2 Auto-Stake');
        setActiveRound2Bet(bet2Amount);
        setUserBet2Status('queued');
        userBet2StatusRef.current = 'queued';
      }
    }
  }, [phase, autoBet1, autoBet2, panel2Enabled, userBet1Status, userBet2Status, user.isLoggedIn, user.usdtBalance, bet1Amount, bet2Amount]);

  // -------------------------------------------------------------
  // COUNTDOWN LOOP
  // -------------------------------------------------------------
  useEffect(() => {
    if (phase !== 'countdown') return;

    setMultiplier(1.0);
    setCashed1Details(null);
    setCashed2Details(null);

    // Reset non-queued bets to idle
    setUserBet1Status((prev) => {
      const next = prev === 'queued' ? 'queued' : 'idle';
      userBet1StatusRef.current = next;
      return next;
    });
    setUserBet2Status((prev) => {
      const next = prev === 'queued' ? 'queued' : 'idle';
      userBet2StatusRef.current = next;
      return next;
    });

    const stepMs = 50;
    let lastSecondBeeped = 5;

    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        const next = +(prev - stepMs / 1000).toFixed(2);
        
        setAtcMessage(`TWR: AV-01 hold short runway 09R. Next launch in ${Math.max(0, next).toFixed(1)}s.`);

        const currentSecInt = Math.ceil(next);
        if (currentSecInt < lastSecondBeeped && currentSecInt >= 1 && currentSecInt <= 3) {
          lastSecondBeeped = currentSecInt;
          playCountdownBeep(false);
        }

        if (next <= 0.05) {
          clearInterval(interval);
          playCountdownBeep(true);
          triggerTelegramHaptic('heavy');
          
          // Check if user has queued bet for this flight
          const hasUserBet = userBet1StatusRef.current === 'queued' || userBet2StatusRef.current === 'queued';
          const nextCrash = generateNewCrashPoint(hasUserBet);
          setCrashPoint(nextCrash);
          setRoundNumber((r) => r + 1);
          setRecentCashouts([]);
          generateRoundPilots();

          // Move queued bets to active
          setUserBet1Status((status) => {
            const nextStatus = status === 'queued' ? 'active' : 'idle';
            userBet1StatusRef.current = nextStatus;
            return nextStatus;
          });
          setUserBet2Status((status) => {
            const nextStatus = status === 'queued' ? 'active' : 'idle';
            userBet2StatusRef.current = nextStatus;
            return nextStatus;
          });

          setPhase('flying');
          flightStartTimeRef.current = performance.now();
          startEngineSound();
          soundFX.playTakeoffRoll();
          setAtcMessage('TWR: AV-01 cleared for takeoff runway 09R. Wind calm, rotation speed active.');
          return 0;
        }
        return next;
      });
    }, stepMs);

    return () => clearInterval(interval);
  }, [phase]);

  // -------------------------------------------------------------
  // FLIGHT FLUID LOOP
  // -------------------------------------------------------------
  useEffect(() => {
    if (phase !== 'flying') return;

    const startTime = flightStartTimeRef.current || performance.now();

    const loop = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      // Exponential curve matching Aviator flight growth
      const curMult = +(Math.pow(Math.E, 0.065 * elapsedSec * Math.sqrt(elapsedSec + 1))).toFixed(2);
      setMultiplier(curMult);

      updateEngineSoundPitch(curMult);

      // Dynamically update ATC radio comms
      if (curMult < 1.35) {
        setAtcMessage('TWR: AV-01 rotation speed reached. Positive rate, gear retraction confirmed.');
      } else if (curMult < 2.5) {
        setAtcMessage('DEP: Radar contact 124.85, climb unrestricted to Angels 14.');
      } else if (curMult < 5.0) {
        setAtcMessage('RADAR: Transonic transition @ Mach 1.05. Supersonic corridor open.');
      } else if (curMult < 12.0) {
        setAtcMessage('RADAR: Flight Level 450 cleared. Stratospheric air corridor established.');
      } else {
        setAtcMessage('CONTROL: Mach 2.8+ exospheric trajectory. Orbit boundary in sight.');
      }

      // Auto cashout check for Panel 1
      if (
        userBet1Status === 'active' &&
        typeof autoCashout1 === 'number' &&
        autoCashout1 > 1.0 &&
        curMult >= autoCashout1
      ) {
        handleUserCashout1(autoCashout1);
      }

      // Auto cashout check for Panel 2
      if (
        panel2Enabled &&
        userBet2Status === 'active' &&
        typeof autoCashout2 === 'number' &&
        autoCashout2 > 1.0 &&
        curMult >= autoCashout2
      ) {
        handleUserCashout2(autoCashout2);
      }

      // Simulate other multiplayer pilots cashing out
      setPilots((prev) => {
        const newlyCashed: { id: string; name: string; mult: number; win: number }[] = [];
        const next = prev.map((p) => {
          if (p.status === 'flying' && p.autoCashout && curMult >= p.autoCashout) {
            const winVal = +(p.bet * p.autoCashout).toFixed(2);
            newlyCashed.push({
              id: `${p.id}_cashed_${p.autoCashout}`,
              name: p.name,
              mult: p.autoCashout,
              win: winVal,
            });
            return {
              ...p,
              status: 'cashed',
              cashout: p.autoCashout,
              win: winVal,
            };
          }
          return p;
        });

        if (newlyCashed.length > 0) {
          queueMicrotask(() => {
            setRecentCashouts((prevToasts) => {
              const seen = new Set(prevToasts.map((t) => t.id));
              const uniqueNew = newlyCashed.filter((t) => !seen.has(t.id));
              if (uniqueNew.length === 0) return prevToasts;
              return [...uniqueNew, ...prevToasts].slice(0, 3);
            });
          });
        }

        return next;
      });

      // Check Crash Point
      if (curMult >= crashPoint) {
        stopEngineSound();
        playCrashSound();
        soundFX.playFlyAwayWhoosh();
        setAtcMessage(`RADAR ALERT: Target supersonic fly-away @ ${crashPoint.toFixed(2)}x. Tracking next launch.`);
        triggerTelegramHaptic('error');
        setMultiplier(crashPoint);
        setPhase('crashed');
        setNonce((n) => n + 1);

        // Prepend to history ribbon
        setHistoryMultipliers((prev) => [crashPoint, ...prev.slice(0, 24)]);

        // Mark uncashed bets as lost
        setUserBet1Status((status) => {
          const next = status === 'active' ? 'lost' : status === 'queued' ? 'queued' : 'idle';
          userBet1StatusRef.current = next;
          return next;
        });
        setUserBet2Status((status) => {
          const next = status === 'active' ? 'lost' : status === 'queued' ? 'queued' : 'idle';
          userBet2StatusRef.current = next;
          return next;
        });

        // Mark remaining pilots as crashed
        setPilots((prev) =>
          prev.map((p) => (p.status === 'flying' ? { ...p, status: 'crashed' } : p))
        );

        // Reset to countdown after 1.8s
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
  }, [phase, crashPoint, autoCashout1, autoCashout2, userBet1Status, userBet2Status, panel2Enabled]);

  // -------------------------------------------------------------
  // CANVAS RENDERING (REAL AVIATION SIMULATOR + RUNWAY + JET + HUD)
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
      const time = performance.now() / 1000;
      ctx.clearRect(0, 0, w, h);

      const safeMult = Math.max(1, Number.isFinite(multiplier) ? multiplier : 1);

      // 1. Atmosphere (Tarmac Runway, Volumetric Clouds, Sunset Twilight & High-Altitude Starfield)
      aviatorRenderer.drawAtmosphere(ctx, w, h, safeMult, phase, time);

      // 2. Subtle Tactical Radar Grid
      if (viewMode !== 'radar_tactical') {
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.05)';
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
      }

      const startX = 45;
      const startY = h - 45;

      if (phase === 'flying' || phase === 'crashed') {
        const progress = Math.max(0, Math.min(1, Math.log(safeMult) / Math.log(14)));
        const currentX = Number.isFinite(progress) ? startX + progress * (w - 110) : startX;
        const currentY = Number.isFinite(progress) ? Math.max(30, startY - Math.pow(progress, 1.22) * (h - 85)) : startY;

        // Area Gradient under trajectory
        const grad = ctx.createLinearGradient(0, startY, 0, Math.min(startY, currentY));
        if (phase === 'crashed') {
          grad.addColorStop(0, 'rgba(239, 68, 68, 0.01)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0.32)');
        } else {
          grad.addColorStop(0, 'rgba(0, 229, 255, 0.02)');
          grad.addColorStop(0.7, 'rgba(0, 229, 255, 0.16)');
          grad.addColorStop(1, 'rgba(244, 63, 94, 0.28)');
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
        ctx.shadowColor = phase === 'crashed' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(0, 229, 255, 0.95)';
        ctx.shadowBlur = 18;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Aerodynamic flight angle
        const angle = -Math.PI / 8 - progress * 0.22;

        // Realistic Aircraft Render (Body, Wings, Spinning Propeller Blur, Throttle Flame, Strobe Lights)
        aviatorRenderer.drawRealisticAircraft(ctx, {
          x: currentX,
          y: currentY,
          angle,
          multiplier: safeMult,
          phase,
          time,
          scale: 1.15
        });
      } else if (phase === 'countdown') {
        // Countdown state animated radar acquisition ring
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 75, 0, Math.PI * 2);
        ctx.stroke();

        // Progress ring
        const pct = (5.0 - countdownSeconds) / 5.0;
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 4.5;
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 75, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Aircraft waiting on tarmac runway
        aviatorRenderer.drawRealisticAircraft(ctx, {
          x: startX + 15,
          y: startY,
          angle: -0.04,
          multiplier: 1.0,
          phase: 'countdown',
          time,
          scale: 1.05
        });
      }

      // 3. Avionics HUD Overlay (Airspeed, Altitude, Artificial Horizon Pitch, Heading)
      if (hudEnabled) {
        aviatorRenderer.drawAvionicsHUD(ctx, w, h, safeMult, phase, viewMode);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [phase, multiplier, countdownSeconds, hudEnabled, viewMode]);

  // -------------------------------------------------------------
  // PANEL 1: ACTIONS
  // -------------------------------------------------------------
  const handleConfirmBet1 = () => {
    if (!user.isLoggedIn) {
      onRequireAuth();
      return;
    }
    if (user.usdtBalance < bet1Amount) {
      onOpenDeposit();
      return;
    }

    triggerTelegramHaptic('medium');
    onUpdateBalance(-bet1Amount, 'bet_loss', 'Aviator Panel 1 Stake');
    setActiveRound1Bet(bet1Amount);

    if (phase === 'flying') {
      if (multiplier < 1.80) {
        setUserBet1Status('active');
        userBet1StatusRef.current = 'active';
        // Immediately enforce the max 1.90x rule for betting
        setCrashPoint((prev) => {
          const target = +(Math.min(1.90, Math.max(multiplier + 0.05, +(1.15 + Math.random() * 0.70).toFixed(2))));
          return Math.min(prev, target);
        });
      } else {
        setUserBet1Status('queued');
        userBet1StatusRef.current = 'queued';
        setCrashPoint((prev) => Math.min(prev, +(multiplier + 0.04).toFixed(2)));
      }
    } else {
      setUserBet1Status('queued');
      userBet1StatusRef.current = 'queued';
    }
  };

  const handleCancelBet1 = () => {
    if (userBet1Status === 'queued') {
      triggerTelegramHaptic('light');
      onUpdateBalance(activeRound1Bet, 'bet_win', 'Aviator Refund');
      setUserBet1Status('idle');
      userBet1StatusRef.current = 'idle';
      setActiveRound1Bet(0);
    }
  };

  const handleUserCashout1 = (overrideMult?: number) => {
    if (phase !== 'flying' || userBet1Status !== 'active') return;

    const currentCashMult = overrideMult || multiplier;
    playCashoutSound();
    triggerTelegramHaptic('success');
    setUserBet1Status('cashed');
    userBet1StatusRef.current = 'cashed';

    const totalWin = +(activeRound1Bet * currentCashMult).toFixed(2);
    setCashed1Details({ mult: currentCashMult, payout: totalWin });
    onUpdateBalance(totalWin, 'bet_win', `Aviator P1 ${currentCashMult.toFixed(2)}x`);
  };

  // -------------------------------------------------------------
  // PANEL 2: ACTIONS
  // -------------------------------------------------------------
  const handleConfirmBet2 = () => {
    if (!user.isLoggedIn) {
      onRequireAuth();
      return;
    }
    if (user.usdtBalance < bet2Amount) {
      onOpenDeposit();
      return;
    }

    triggerTelegramHaptic('medium');
    onUpdateBalance(-bet2Amount, 'bet_loss', 'Aviator Panel 2 Stake');
    setActiveRound2Bet(bet2Amount);

    if (phase === 'flying') {
      if (multiplier < 1.80) {
        setUserBet2Status('active');
        userBet2StatusRef.current = 'active';
        setCrashPoint((prev) => {
          const target = +(Math.min(1.90, Math.max(multiplier + 0.05, +(1.15 + Math.random() * 0.70).toFixed(2))));
          return Math.min(prev, target);
        });
      } else {
        setUserBet2Status('queued');
        userBet2StatusRef.current = 'queued';
        setCrashPoint((prev) => Math.min(prev, +(multiplier + 0.04).toFixed(2)));
      }
    } else {
      setUserBet2Status('queued');
      userBet2StatusRef.current = 'queued';
    }
  };

  const handleCancelBet2 = () => {
    if (userBet2Status === 'queued') {
      triggerTelegramHaptic('light');
      onUpdateBalance(activeRound2Bet, 'bet_win', 'Aviator Refund');
      setUserBet2Status('idle');
      userBet2StatusRef.current = 'idle';
      setActiveRound2Bet(0);
    }
  };

  const handleUserCashout2 = (overrideMult?: number) => {
    if (phase !== 'flying' || userBet2Status !== 'active') return;

    const currentCashMult = overrideMult || multiplier;
    playCashoutSound();
    triggerTelegramHaptic('success');
    setUserBet2Status('cashed');
    userBet2StatusRef.current = 'cashed';

    const totalWin = +(activeRound2Bet * currentCashMult).toFixed(2);
    setCashed2Details({ mult: currentCashMult, payout: totalWin });
    onUpdateBalance(totalWin, 'bet_win', `Aviator P2 ${currentCashMult.toFixed(2)}x`);
  };

  const copyProvablyFairSeed = () => {
    navigator.clipboard.writeText(`${serverSeed}:${clientSeed}:${nonce}:${roundNumber}`);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div id="aviator-dedicated-page" className="pt-14 sm:pt-16 pb-12 px-2 sm:px-4 max-w-7xl mx-auto animate-fade-in">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5 bg-[#111113]/90 border border-gray-800 rounded-2xl p-2.5 sm:p-3 backdrop-blur-md">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBackToHome}
            id="aviator-back-home-btn"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1A1C] border border-gray-700 text-gray-200 hover:text-white hover:border-[#00e5ff] text-xs font-bold transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#00e5ff]" />
            <span>Lobby</span>
          </button>

          <div className="h-5 w-px bg-gray-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-xl">✈️</span>
            <div>
              <h1 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                <span>Aviator Cockpit Pro</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-mono font-bold flex items-center gap-1 border border-rose-500/30">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-rose-400" />
                  <span>LIVE RADAR</span>
                </span>
              </h1>
            </div>
          </div>
        </div>

        {/* Right Side Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Real User Balance Pill */}
          <button
            onClick={onOpenDeposit}
            id="aviator-top-balance-pill"
            title="Click to Deposit / Manage Balance"
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#161618] hover:bg-[#1f1f23] border border-emerald-500/40 text-xs font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.18)] group cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[11px] font-black flex items-center justify-center border border-emerald-500/40 group-hover:scale-110 transition-transform">
              ₮
            </span>
            <div className="flex flex-col text-left">
              <span className="text-[9px] text-gray-400 font-medium leading-none">Real Balance</span>
              <span className="text-xs sm:text-sm font-black font-mono text-emerald-400 group-hover:text-emerald-300 leading-tight">
                ${(user?.usdtBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[10px] text-emerald-500/80">USDT</span>
              </span>
            </div>
          </button>

          {/* Deposit Cashier Button */}
          <button
            onClick={onOpenDeposit}
            id="aviator-top-deposit-btn"
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#10b981] text-[#001018] text-xs font-black shadow-[0_0_14px_rgba(0,229,255,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Deposit</span>
          </button>

          {/* Zoom Out / In Controller */}
          <div className="flex items-center gap-1 bg-[#1A1A1C] border border-gray-800 rounded-xl px-1.5 py-1">
            <button
              type="button"
              onClick={() => updateZoom(zoomPercent - 5)}
              disabled={zoomPercent <= 70}
              title="Zoom Out (Ctrl -)"
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold text-cyan-400 min-w-[32px] text-center select-none">
              {zoomPercent}%
            </span>
            <button
              type="button"
              onClick={() => updateZoom(zoomPercent + 5)}
              disabled={zoomPercent >= 110}
              title="Zoom In (Ctrl +)"
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateZoom(zoomPercent === 88 ? 100 : 88)}
              title={zoomPercent === 88 ? "Switch to 100% Zoom" : "Switch to 88% Zoom Out"}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950/40 text-cyan-300 border border-cyan-800/40 hover:bg-cyan-900/50 transition-colors hidden sm:block"
            >
              {zoomPercent === 88 ? '100%' : 'Zoom Out'}
            </button>
          </div>

          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (soundEnabled) stopEngineSound();
            }}
            title="Toggle Engine Sound"
            className={`p-1.5 sm:p-2 rounded-xl border text-xs font-bold transition-all ${
              soundEnabled 
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                : 'bg-[#1A1A1C] text-gray-400 border-gray-800 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          <button
            onClick={() => setProvablyFairModalOpen(true)}
            title="Provably Fair Cryptographic Verifier"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1A1A1C] hover:bg-[#222226] border border-gray-800 text-xs font-bold text-gray-300 hover:text-white transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">SHA-512</span>
          </button>
        </div>
      </div>

      {/* Multiplier History Ribbon */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2.5 no-scrollbar">
        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider flex-shrink-0 flex items-center gap-1 mr-1">
          <Clock className="w-3 h-3" /> History:
        </span>
        {historyMultipliers.map((mult, idx) => {
          const isHigh = mult >= 10.0;
          const isMid = mult >= 2.0;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedHistoryRound({ mult, index: idx })}
              title="Click to view round details"
              className={`px-2.5 py-0.5 rounded-lg text-xs font-mono font-black flex-shrink-0 border transition-all active:scale-95 hover:brightness-125 ${
                isHigh
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                  : isMid
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : 'bg-gray-800/80 text-gray-300 border-gray-700'
              }`}
            >
              {mult.toFixed(2)}x
            </button>
          );
        })}
      </div>

      {/* Scaled Cockpit Container */}
      <div 
        className="transition-all duration-200 origin-top"
        style={{
          zoom: `${zoomPercent}%`
        }}
      >
        {/* Main Cockpit Layout: Radar + Dual Panels + Interactive Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {/* Left 2 Cols: Canvas & Flight Radar & Dual Panels */}
          <div className="lg:col-span-2 flex flex-col space-y-3.5">
            {/* RADAR SCREEN */}
            <div className="relative w-full h-64 sm:h-80 md:h-[340px] rounded-3xl bg-gradient-to-b from-[#05111c] via-[#030a10] to-[#010508] border-2 border-gray-800 overflow-hidden shadow-2xl flex items-center justify-center">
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
                    SUPERSONIC CLIMB
                  </span>
                </div>
              )}

              {phase === 'crashed' && (
                <div className="bg-black/75 backdrop-blur-md px-6 py-3 rounded-2xl border border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.5)]">
                  <div className="text-4xl sm:text-5xl font-black font-mono text-rose-500">
                    FLEW AWAY @ {crashPoint.toFixed(2)}x
                  </div>
                  <span className="text-xs font-bold text-gray-300 mt-1 block">
                    Round #{roundNumber} ended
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

            {/* Top Left Live Status & Camera View Mode Tabs */}
            <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-gray-800 text-[10px] sm:text-[11px] font-bold text-gray-300 flex items-center gap-1.5 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Round #{roundNumber}</span>
              </span>

              {/* Real Aviator Camera Perspectives Switcher */}
              <div className="flex items-center bg-black/70 backdrop-blur-md border border-gray-800 rounded-lg p-0.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('side_chase');
                    triggerTelegramHaptic('selection');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                    viewMode === 'side_chase'
                      ? 'bg-[#00e5ff] text-black shadow-[0_0_8px_rgba(0,229,255,0.6)]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Chase Cam (Classic 3D Aviator with Tarmac Runway)"
                >
                  <Plane className="w-2.5 h-2.5" />
                  <span className="hidden sm:inline">Chase</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('cockpit_hud');
                    triggerTelegramHaptic('selection');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                    viewMode === 'cockpit_hud'
                      ? 'bg-[#00e5ff] text-black shadow-[0_0_8px_rgba(0,229,255,0.6)]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Cockpit HUD (Pilot Avionics & Horizon)"
                >
                  <Crosshair className="w-2.5 h-2.5" />
                  <span className="hidden sm:inline">Cockpit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('radar_tactical');
                    triggerTelegramHaptic('selection');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                    viewMode === 'radar_tactical'
                      ? 'bg-emerald-400 text-black shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                  title="Tactical Military Satellite Radar"
                >
                  <Radio className="w-2.5 h-2.5" />
                  <span className="hidden sm:inline">Radar</span>
                </button>
              </div>

              {/* HUD Toggle */}
              <button
                type="button"
                onClick={() => {
                  setHudEnabled(!hudEnabled);
                  triggerTelegramHaptic('selection');
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                  hudEnabled
                    ? 'bg-black/70 border-[#00e5ff]/50 text-[#00e5ff]'
                    : 'bg-black/50 border-gray-800 text-gray-500'
                }`}
                title="Toggle Avionics HUD Overlay"
              >
                HUD: {hudEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Top Right Pilots Online & Live Cashout Popups */}
            <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-none">
              <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-gray-800 text-[10px] sm:text-[11px] font-mono font-bold text-[#00e5ff] flex items-center gap-1 shadow-lg pointer-events-auto">
                <Flame className="w-3 h-3 text-[#ffd700]" />
                <span>19,240 Pilots</span>
              </span>

              {/* Live Multiplayer Cashout Toast Badges */}
              {recentCashouts.map((toast, idx) => (
                <div
                  key={`${toast.id}_${idx}`}
                  className="px-2.5 py-1 rounded-lg bg-emerald-950/85 backdrop-blur-md border border-emerald-500/50 text-[10px] font-mono font-bold text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)] animate-bounce"
                >
                  <span className="text-white font-sans mr-1">{toast.name}</span>
                  <span>cashed @ {toast.mult.toFixed(2)}x</span>
                  <span className="text-emerald-400 ml-1">(+${toast.win.toFixed(0)})</span>
                </div>
              ))}
            </div>

            {/* Bottom Real-time ATC Radio Comms Bar */}
            <div className="absolute bottom-2 inset-x-3 z-20 flex items-center justify-between px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-gray-800/80 shadow-lg text-[10px] sm:text-[11px] font-mono">
              <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] animate-ping" />
                <span className="text-[#00e5ff] font-bold shrink-0">ATC 124.85:</span>
                <span className="text-gray-300 truncate">{atcMessage}</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 shrink-0 text-gray-500 text-[10px]">
                <span>RUNWAY 09R</span>
                <span>•</span>
                <span className="text-emerald-400 font-bold">AVIONICS ACTIVE</span>
              </div>
            </div>
          </div>

          {/* DUAL BETTING PANELS (Panel 1 & Panel 2) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* PANEL 1: PRIMARY COCKPIT BET */}
            <div className="p-4 rounded-2xl bg-[#111113] border border-gray-800 shadow-xl flex flex-col justify-between">
              <div>
                {/* Header & Auto-Bet Toggle */}
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-800">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00e5ff]" />
                    <span>Bet Panel 1</span>
                  </span>
                  
                  {/* Auto-Bet Switch */}
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <span className="text-[10px] font-semibold text-gray-400">Auto Bet</span>
                    <input
                      type="checkbox"
                      checked={autoBet1}
                      onChange={(e) => setAutoBet1(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-8 h-4 rounded-full transition-colors relative ${autoBet1 ? 'bg-emerald-500' : 'bg-gray-700'}`}>
                      <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.25 transition-transform ${autoBet1 ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </div>
                  </label>
                </div>

                {/* Amount & Auto Cashout Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Stake (USDT)</span>
                      <span className="text-emerald-400 font-mono">${user.usdtBalance.toFixed(2)}</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 font-mono font-bold text-xs">$</span>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={bet1Amount}
                          onChange={(e) => setBet1Amount(Math.max(1, Number(e.target.value)))}
                          disabled={userBet1Status === 'active'}
                          className="w-full bg-[#18181c] border border-gray-700 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#00e5ff]"
                        />
                      </div>
                      <button
                        onClick={() => setBet1Amount((prev) => Math.max(1, +(prev / 2).toFixed(1)))}
                        disabled={userBet1Status === 'active'}
                        className="px-2 py-1.5 rounded-lg bg-[#1A1A1C] border border-gray-700 text-[11px] font-bold text-gray-300 hover:bg-gray-700"
                      >
                        ½
                      </button>
                      <button
                        onClick={() => setBet1Amount((prev) => +(prev * 2).toFixed(1))}
                        disabled={userBet1Status === 'active'}
                        className="px-2 py-1.5 rounded-lg bg-[#1A1A1C] border border-gray-700 text-[11px] font-bold text-gray-300 hover:bg-gray-700"
                      >
                        2x
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Auto Cashout (Optional)</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1.05}
                        step={0.1}
                        value={autoCashout1}
                        onChange={(e) => setAutoCashout1(e.target.value === '' ? '' : Number(e.target.value))}
                        disabled={userBet1Status === 'active'}
                        placeholder="e.g. 2.00x"
                        className="w-full bg-[#18181c] border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#00e5ff]"
                      />
                      {[1.5, 2.0, 5.0].map((m) => (
                        <button
                          key={m}
                          onClick={() => setAutoCashout1(m)}
                          disabled={userBet1Status === 'active'}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                            autoCashout1 === m ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : 'bg-[#18181c] text-gray-400 border-gray-800'
                          }`}
                        >
                          {m}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTON PANEL 1 */}
              <div className="mt-4">
                {userBet1Status === 'active' && phase === 'flying' ? (
                  <button
                    onClick={() => handleUserCashout1()}
                    className="w-full py-3 px-4 rounded-xl font-black text-sm bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400 text-black shadow-lg shadow-rose-900/40 active:scale-95 transition-all flex items-center justify-center gap-1.5 animate-pulse"
                  >
                    <Award className="w-4 h-4" />
                    <span>CASHOUT ${(activeRound1Bet * multiplier).toFixed(2)} USDT</span>
                  </button>
                ) : userBet1Status === 'queued' ? (
                  <div className="flex gap-1.5">
                    <div className="flex-1 py-3 px-3 rounded-xl font-bold text-xs bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>BET 1 READY (${activeRound1Bet})</span>
                    </div>
                    {phase === 'countdown' && (
                      <button
                        onClick={handleCancelBet1}
                        className="px-3 rounded-xl bg-[#1A1A1C] border border-gray-700 text-gray-400 hover:text-rose-400 text-xs font-bold"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={handleConfirmBet1}
                    className="w-full py-3 px-4 rounded-xl font-black text-sm bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-md shadow-cyan-900/30 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    <span>BET ${bet1Amount.toFixed(2)} USDT</span>
                  </button>
                )}
              </div>
            </div>

            {/* PANEL 2: SECONDARY HEDGE BET */}
            <div className="p-4 rounded-2xl bg-[#111113] border border-gray-800 shadow-xl flex flex-col justify-between">
              <div>
                {/* Header & Auto-Bet Toggle */}
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-800">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>Bet Panel 2 (Hedge / Moonshot)</span>
                  </span>
                  
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <span className="text-[10px] font-semibold text-gray-400">Auto Bet</span>
                    <input
                      type="checkbox"
                      checked={autoBet2}
                      onChange={(e) => setAutoBet2(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-8 h-4 rounded-full transition-colors relative ${autoBet2 ? 'bg-purple-500' : 'bg-gray-700'}`}>
                      <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.25 transition-transform ${autoBet2 ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </div>
                  </label>
                </div>

                {/* Amount & Auto Cashout Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Stake (USDT)</span>
                      <span className="text-emerald-400 font-mono">${user.usdtBalance.toFixed(2)}</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 font-mono font-bold text-xs">$</span>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={bet2Amount}
                          onChange={(e) => setBet2Amount(Math.max(1, Number(e.target.value)))}
                          disabled={userBet2Status === 'active'}
                          className="w-full bg-[#18181c] border border-gray-700 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-purple-400"
                        />
                      </div>
                      <button
                        onClick={() => setBet2Amount((prev) => Math.max(1, +(prev / 2).toFixed(1)))}
                        disabled={userBet2Status === 'active'}
                        className="px-2 py-1.5 rounded-lg bg-[#1A1A1C] border border-gray-700 text-[11px] font-bold text-gray-300 hover:bg-gray-700"
                      >
                        ½
                      </button>
                      <button
                        onClick={() => setBet2Amount((prev) => +(prev * 2).toFixed(1))}
                        disabled={userBet2Status === 'active'}
                        className="px-2 py-1.5 rounded-lg bg-[#1A1A1C] border border-gray-700 text-[11px] font-bold text-gray-300 hover:bg-gray-700"
                      >
                        2x
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Auto Cashout (Optional)</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1.05}
                        step={0.1}
                        value={autoCashout2}
                        onChange={(e) => setAutoCashout2(e.target.value === '' ? '' : Number(e.target.value))}
                        disabled={userBet2Status === 'active'}
                        placeholder="e.g. 10.00x"
                        className="w-full bg-[#18181c] border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-purple-400"
                      />
                      {[2.0, 5.0, 10.0].map((m) => (
                        <button
                          key={m}
                          onClick={() => setAutoCashout2(m)}
                          disabled={userBet2Status === 'active'}
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                            autoCashout2 === m ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' : 'bg-[#18181c] text-gray-400 border-gray-800'
                          }`}
                        >
                          {m}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTON PANEL 2 */}
              <div className="mt-4">
                {userBet2Status === 'active' && phase === 'flying' ? (
                  <button
                    onClick={() => handleUserCashout2()}
                    className="w-full py-3 px-4 rounded-xl font-black text-sm bg-gradient-to-r from-purple-400 via-pink-500 to-purple-400 text-white shadow-lg shadow-purple-900/40 active:scale-95 transition-all flex items-center justify-center gap-1.5 animate-pulse"
                  >
                    <Award className="w-4 h-4" />
                    <span>CASHOUT ${(activeRound2Bet * multiplier).toFixed(2)} USDT</span>
                  </button>
                ) : userBet2Status === 'queued' ? (
                  <div className="flex gap-1.5">
                    <div className="flex-1 py-3 px-3 rounded-xl font-bold text-xs bg-purple-500/20 border border-purple-500/50 text-purple-300 flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 text-purple-400" />
                      <span>BET 2 READY (${activeRound2Bet})</span>
                    </div>
                    {phase === 'countdown' && (
                      <button
                        onClick={handleCancelBet2}
                        className="px-3 rounded-xl bg-[#1A1A1C] border border-gray-700 text-gray-400 hover:text-rose-400 text-xs font-bold"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={handleConfirmBet2}
                    className="w-full py-3 px-4 rounded-xl font-black text-sm bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-md shadow-purple-900/30 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    <span>BET ${bet2Amount.toFixed(2)} USDT</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Tabbed Community Hub (Live Pilots vs Live Radio Chat) */}
        <div className="flex flex-col gap-4">
          {/* Hub Tab Switcher */}
          <div className="flex p-1 bg-[#111113] border border-gray-800 rounded-2xl">
            <button
              onClick={() => setSidebarTab('pilots')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                sidebarTab === 'pilots'
                  ? 'bg-[#1F1F23] text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Live Pilots</span>
            </button>
            <button
              onClick={() => setSidebarTab('chat')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                sidebarTab === 'chat'
                  ? 'bg-[#1F1F23] text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
              <span>Pilot Radio</span>
            </button>
          </div>

          {/* Tab 1: Live Pilots */}
          {sidebarTab === 'pilots' && (
            <div className="p-4 rounded-3xl bg-[#111113] border border-gray-800 flex-1 flex flex-col">
              <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 mb-3">
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#00e5ff]" />
                  <span>Round #{roundNumber} Pilots</span>
                </h3>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">
                  {pilots.filter((p) => p.status === 'flying').length} In Flight
                </span>
              </div>

              <div className="space-y-2 flex-1 overflow-y-auto max-h-72 pr-1">
                {pilots.map((pilot, pIdx) => (
                  <div
                    key={`${pilot.id}_${pIdx}`}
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
          )}

          {/* Tab 2: Live Pilot Radio Chat */}
          {sidebarTab === 'chat' && (
            <LiveGameChat user={user} currentMultiplier={multiplier} phase={phase} />
          )}

          {/* Provably Fair Quick Box */}
          <div className="p-4 rounded-3xl bg-[#111113] border border-gray-800 text-xs">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2.5">
              <span className="font-black text-white flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>SHA-512 Fairness</span>
              </span>
              <span className="text-[10px] text-gray-400 font-mono">Nonce: #{nonce}</span>
            </div>

            <div className="space-y-1 font-mono text-[10px] text-gray-400">
              <div className="truncate">
                <span className="text-gray-500">Hash: </span>
                <span className="text-gray-300">{serverSeed.slice(0, 20)}...</span>
              </div>
              <div className="truncate">
                <span className="text-gray-500">Client: </span>
                <span className="text-gray-300">{clientSeed}</span>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setProvablyFairModalOpen(true)}
                className="flex-1 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 font-bold text-[11px] flex items-center justify-center gap-1 transition-colors"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>Open Verifier</span>
              </button>

              <button
                onClick={copyProvablyFairSeed}
                className="px-3 py-2 rounded-xl bg-[#18181c] border border-gray-700 text-gray-300 hover:text-white font-bold text-[11px] transition-colors"
              >
                {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Top Winners Social Feed */}
      <div className="mt-6">
        <TopWinners />
      </div>

      {/* Provably Fair Cryptographic Modal */}
      <ProvablyFairModal
        isOpen={provablyFairModalOpen}
        onClose={() => setProvablyFairModalOpen(false)}
        serverSeed={serverSeed}
        clientSeed={clientSeed}
        nonce={nonce}
        lastCrashPoint={crashPoint}
        roundNumber={roundNumber}
        onUpdateClientSeed={(newSeed) => setClientSeed(newSeed)}
      />

      {/* Round Details Certificate Modal */}
      {selectedHistoryRound && (
        <RoundDetailsModal
          isOpen={true}
          onClose={() => setSelectedHistoryRound(null)}
          multiplier={selectedHistoryRound.mult}
          roundIndex={selectedHistoryRound.index}
          serverSeed={serverSeed}
          clientSeed={clientSeed}
          onOpenVerifier={() => setProvablyFairModalOpen(true)}
        />
      )}
    </div>
  );
};
