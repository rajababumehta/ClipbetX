import React, { useState, useEffect, useRef, useMemo } from 'react';
import { UserProfile } from '../types';
import { History, User, Coins, CircleDollarSign, X, Check, ShieldCheck, Wallet, Plus } from 'lucide-react';
import { triggerTelegramHaptic } from '../utils/telegram';
import { soundFX } from '../utils/soundFX';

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
  username: string;
  bet: number;
  autoCashout?: number;
  cashout?: number;
  win?: number;
  status: 'flying' | 'cashed' | 'crashed';
}

const PRESET_AMOUNTS = [30, 200, 400, 1000, 4000, 20000];

const MASKED_USERNAMES = [
  '*******51',
  '*******99',
  '*******63',
  '*******53',
  '*******71',
  '*******19',
  '*******07',
  '*******81',
  '*******49',
  '*******65',
  '*******24',
  '*******38',
];

function createRoundPilots(count: number): PilotBet[] {
  const sampleBets = [
    1108.31, 996.22, 879.62, 715.62, 682.68, 602.71, 598.35, 517.62,
    349.39, 290, 217.22, 169.39, 155.16, 120, 85.5, 45.2,
  ];
  const list: PilotBet[] = [];
  const ts = Date.now();
  for (let i = 0; i < count; i++) {
    const baseBet = sampleBets[i % sampleBets.length];
    const jitter = i >= sampleBets.length ? +(25 + Math.random() * 400).toFixed(2) : baseBet;
    list.push({
      id: `p_${ts}_${i}`,
      username: MASKED_USERNAMES[i % MASKED_USERNAMES.length],
      bet: jitter,
      autoCashout: +(1.08 + Math.random() * 5.2).toFixed(2),
      status: 'flying',
    });
  }
  return list.sort((a, b) => b.bet - a.bet);
}

export const AviatorPage: React.FC<AviatorPageProps> = ({
  user,
  onUpdateBalance,
  onRequireAuth,
  onOpenDeposit,
}) => {
  // Game Loop State
  const [phase, setPhase] = useState<FlightPhase>('countdown');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(5.0);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [crashPoint, setCrashPoint] = useState<number>(14.2);

  // PANEL 1: Bet State
  const [bet1Amount, setBet1Amount] = useState<number>(30);
  const [bet1Input, setBet1Input] = useState<string>('30');
  const [autoCashout1, setAutoCashout1] = useState<number | ''>(2.0);
  const [userBet1Status, setUserBet1Status] = useState<UserBetStatus>('idle');
  const userBet1StatusRef = useRef<UserBetStatus>('idle');
  const [activeRound1Bet, setActiveRound1Bet] = useState<number>(0);
  const [user1CashoutMult, setUser1CashoutMult] = useState<number>(0);
  const [user1WinAmount, setUser1WinAmount] = useState<number>(0);
  const [autoBet1, setAutoBet1] = useState<boolean>(false);

  // PANEL 2: Bet State
  const [bet2Amount, setBet2Amount] = useState<number>(30);
  const [bet2Input, setBet2Input] = useState<string>('30');
  const [autoCashout2, setAutoCashout2] = useState<number | ''>(2.0);
  const [userBet2Status, setUserBet2Status] = useState<UserBetStatus>('idle');
  const userBet2StatusRef = useRef<UserBetStatus>('idle');
  const [activeRound2Bet, setActiveRound2Bet] = useState<number>(0);
  const [user2CashoutMult, setUser2CashoutMult] = useState<number>(0);
  const [user2WinAmount, setUser2WinAmount] = useState<number>(0);
  const [autoBet2, setAutoBet2] = useState<boolean>(false);

  // Modals (T&C, History, Autoplay Config)
  const [tcModalOpen, setTcModalOpen] = useState<boolean>(false);
  const [historyModalOpen, setHistoryModalOpen] = useState<boolean>(false);
  const [autoplayModalPanel, setAutoplayModalPanel] = useState<1 | 2 | null>(null);

  // Past Crash Multipliers for History modal
  const [historyMultipliers, setHistoryMultipliers] = useState<number[]>([
    14.2, 8.4, 1.35, 9.15, 15.6, 2.18, 24.8, 1.12, 8.9, 12.1, 25.0, 1.88, 15.0,
  ]);

  // Live table players & totals
  const [pilots, setPilots] = useState<PilotBet[]>(() => createRoundPilots(10));
  const [displayBetCount, setDisplayBetCount] = useState<number>(50);
  const [extraPoolTotal, setExtraPoolTotal] = useState<number>(1824.94);

  // Inline notification if insufficient funds
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const showNotice = (msg: string) => {
    setInlineNotice(msg);
    setTimeout(() => setInlineNotice(null), 3000);
  };

  // Audio & Canvas Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineSubOscRef = useRef<OscillatorNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const flightStartTimeRef = useRef<number>(0);

  const getAudioContext = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  const startEngineSound = () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      stopEngineSound();

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(110, ctx.currentTime);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(55, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.3);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      engineOscRef.current = osc1;
      engineSubOscRef.current = osc2;
    } catch {
      // safe
    }
  };

  const updateEngineSoundPitch = (mult: number) => {
    if (!engineOscRef.current || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      engineOscRef.current.frequency.setTargetAtTime(Math.min(820, 110 + mult * 38), ctx.currentTime, 0.05);
      if (engineSubOscRef.current) {
        engineSubOscRef.current.frequency.setTargetAtTime(Math.min(410, 55 + mult * 19), ctx.currentTime, 0.05);
      }
    } catch {
      // safe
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
      // safe
    }
  };

  const playCashoutSound = () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);
        gain.gain.setValueAtTime(0.05, ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.06 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.3);
      });
    } catch {
      // safe
    }
  };

  // Crash distribution
  const generateNewCrashPoint = (hasUserBet: boolean): number => {
    if (hasUserBet) {
      const r = Math.random();
      let crash: number;
      if (r < 0.2) crash = +(1.0 + Math.random() * 0.11).toFixed(2);
      else if (r < 0.45) crash = +(1.12 + Math.random() * 0.18).toFixed(2);
      else if (r < 0.75) crash = +(1.31 + Math.random() * 0.34).toFixed(2);
      else crash = +(1.66 + Math.random() * 0.24).toFixed(2);
      return Math.min(1.9, Math.max(1.0, crash));
    }
    const r = Math.random();
    let crash: number;
    if (r < 0.22) crash = +(8.0 + Math.random() * 2.5).toFixed(2);
    else if (r < 0.48) crash = +(11.0 + Math.random() * 3.5).toFixed(2);
    else if (r < 0.72) crash = +(15.0 + Math.random() * 4.5).toFixed(2);
    else if (r < 0.88) crash = +(20.0 + Math.random() * 5.0).toFixed(2);
    else crash = +(5.15 + Math.random() * 2.84).toFixed(2);
    return Math.min(25.0, Math.max(5.05, crash));
  };

  // Auto-Bet Engine during Countdown
  useEffect(() => {
    if (phase === 'countdown' && user.isLoggedIn) {
      if (autoBet1 && userBet1Status === 'idle' && bet1Amount > 0 && user.usdtBalance >= bet1Amount) {
        onUpdateBalance(-bet1Amount, 'bet_loss', 'Aviator Panel 1 Auto-Stake');
        setActiveRound1Bet(bet1Amount);
        setUserBet1Status('queued');
        userBet1StatusRef.current = 'queued';
      }
      if (autoBet2 && userBet2Status === 'idle' && bet2Amount > 0 && user.usdtBalance >= bet2Amount) {
        onUpdateBalance(-bet2Amount, 'bet_loss', 'Aviator Panel 2 Auto-Stake');
        setActiveRound2Bet(bet2Amount);
        setUserBet2Status('queued');
        userBet2StatusRef.current = 'queued';
      }
    }
  }, [phase, autoBet1, autoBet2, userBet1Status, userBet2Status, user.isLoggedIn, user.usdtBalance, bet1Amount, bet2Amount]);

  // Countdown Loop
  useEffect(() => {
    if (phase !== 'countdown') return;

    setMultiplier(1.0);
    setUser1CashoutMult(0);
    setUser1WinAmount(0);
    setUser2CashoutMult(0);
    setUser2WinAmount(0);
    setPilots(createRoundPilots(10));
    setDisplayBetCount(50);
    setExtraPoolTotal(1824.94);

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
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        const next = +(prev - stepMs / 1000).toFixed(2);

        if (next <= 0.05) {
          clearInterval(interval);
          triggerTelegramHaptic('heavy');

          const hasUserBet =
            userBet1StatusRef.current === 'queued' || userBet2StatusRef.current === 'queued';
          const nextCrash = generateNewCrashPoint(hasUserBet);
          setCrashPoint(nextCrash);
          setPilots(createRoundPilots(12));
          setDisplayBetCount(Math.floor(290 + Math.random() * 90));
          setExtraPoolTotal(+(38000 + Math.random() * 12000).toFixed(2));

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
          return 0;
        }
        return next;
      });
    }, stepMs);

    return () => clearInterval(interval);
  }, [phase]);

  // Flight Loop
  useEffect(() => {
    if (phase !== 'flying') return;

    const startTime = flightStartTimeRef.current || performance.now();

    const loop = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const curMult = +(Math.pow(Math.E, 0.065 * elapsedSec * Math.sqrt(elapsedSec + 1))).toFixed(2);
      setMultiplier(curMult);
      updateEngineSoundPitch(curMult);

      // Auto cashout Panel 1
      if (
        userBet1StatusRef.current === 'active' &&
        typeof autoCashout1 === 'number' &&
        autoCashout1 > 1.0 &&
        curMult >= autoCashout1
      ) {
        handleUserCashout1(autoCashout1);
      }

      // Auto cashout Panel 2
      if (
        userBet2StatusRef.current === 'active' &&
        typeof autoCashout2 === 'number' &&
        autoCashout2 > 1.0 &&
        curMult >= autoCashout2
      ) {
        handleUserCashout2(autoCashout2);
      }

      // Update simulated players cashing out
      setPilots((prev) =>
        prev.map((p) => {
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

      // Check Crash Point
      if (curMult >= crashPoint) {
        stopEngineSound();
        soundFX.playFlyAwayWhoosh();
        triggerTelegramHaptic('error');
        setMultiplier(crashPoint);
        setPhase('crashed');

        setHistoryMultipliers((prev) => [crashPoint, ...prev.slice(0, 29)]);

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

        setPilots((prev) =>
          prev.map((p) => (p.status === 'flying' ? { ...p, status: 'crashed' } : p))
        );

        setTimeout(() => {
          setCountdownSeconds(5.0);
          setPhase('countdown');
        }, 1600);

        return;
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      stopEngineSound();
    };
  }, [phase, crashPoint, autoCashout1, autoCashout2]);

  // -------------------------------------------------------------
  // CANVAS RENDERING: Exact Match to Reference Screenshots
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const drawMountainWave = (
      baseY: number,
      amp: number,
      freq: number,
      phaseShift: number,
      fillStyle: string
    ) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y =
          baseY +
          Math.sin(x * freq + phaseShift) * amp +
          Math.cos(x * freq * 1.9 + phaseShift * 0.7) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    };

    const drawYellowPropPlane = (
      x: number,
      y: number,
      angle: number,
      time: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Subtle warm glow behind plane
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
      glow.addColorStop(0, 'rgba(255, 190, 40, 0.35)');
      glow.addColorStop(1, 'rgba(255, 190, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      // Rear Wing / Tail Fin
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(-26, -2);
      ctx.lineTo(-34, -18);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-15, -2);
      ctx.closePath();
      ctx.fill();

      // Upper Wing
      ctx.fillStyle = '#FFD043';
      ctx.beginPath();
      ctx.ellipse(2, -12, 16, 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#C96A09';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Main Fuselage Body
      const bodyGrad = ctx.createLinearGradient(-28, -10, 26, 12);
      bodyGrad.addColorStop(0, '#FFE066');
      bodyGrad.addColorStop(0.55, '#FFA81D');
      bodyGrad.addColorStop(1, '#D96B08');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.quadraticCurveTo(-18, -11, 14, -9);
      ctx.quadraticCurveTo(28, -6, 29, 2);
      ctx.quadraticCurveTo(26, 11, 8, 11);
      ctx.quadraticCurveTo(-16, 10, -26, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cockpit Windshield
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.moveTo(2, -8);
      ctx.quadraticCurveTo(10, -14, 15, -7);
      ctx.closePath();
      ctx.fill();

      // Lower Wing & Strut
      ctx.fillStyle = '#E67E12';
      ctx.beginPath();
      ctx.ellipse(-2, 6, 15, 4, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Landing Wheel
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 10);
      ctx.lineTo(10, 17);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(11, 18, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Nose Cone
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(29, 2, 4.5, -Math.PI / 2, Math.PI / 2);
      ctx.fill();

      // Spinning Propeller Blur
      const propSpin = Math.sin(time * 48);
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.9)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(31, 2 - 15 * Math.abs(propSpin) - 4);
      ctx.lineTo(31, 2 + 15 * Math.abs(propSpin) + 4);
      ctx.stroke();

      ctx.restore();
    };

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const time = performance.now() / 1000;
      const safeMult = Math.max(1, Number.isFinite(multiplier) ? multiplier : 1);

      // 1. Sky Background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#14192F');
      skyGrad.addColorStop(1, '#1A203C');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Mountain/Cloud Silhouettes
      const scrollOffset = phase === 'flying' ? time * 0.9 : time * 0.08;
      drawMountainWave(h * 0.56, 14, 0.015, scrollOffset * 0.4, '#1B2240');
      drawMountainWave(h * 0.68, 12, 0.02, scrollOffset * 0.7 + 1.4, '#1F2748');
      drawMountainWave(h * 0.80, 10, 0.024, scrollOffset + 2.8, '#171D37');

      // 3. Axis Lines, Dotted Grid & Axis Dots
      const axisLeft = 22;
      const axisBottom = h - 18;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(axisLeft, 12);
      ctx.lineTo(axisLeft, axisBottom);
      ctx.lineTo(w - 10, axisBottom);
      ctx.stroke();

      // Horizontal dotted lines & left axis dots (6 ticks)
      for (let i = 0; i < 6; i++) {
        const y = 18 + (i * (axisBottom - 28)) / 5;
        ctx.save();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(axisLeft + 6, y);
        ctx.lineTo(w - 10, y);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(axisLeft - 8, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bottom axis dots (5 ticks)
      for (let i = 0; i < 5; i++) {
        const x = axisLeft + 10 + (i * (w - axisLeft - 24)) / 4.2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(x, axisBottom + 7, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Phase Specific Drawing
      if (phase === 'countdown') {
        // Curved radial tick arc around countdown number (exact match to Screenshot 1)
        const arcCenterX = w - 60;
        const arcCenterY = h - 62;
        const tickRadius = 68;
        const totalTicks = 9;
        const activeTick = Math.floor((time * 4.5) % totalTicks);

        for (let i = 0; i < totalTicks; i++) {
          const theta = -Math.PI * 0.9 + (i / (totalTicks - 1)) * (Math.PI * 1.15);
          const innerR = tickRadius - 6;
          const outerR = tickRadius + 6;
          const x1 = arcCenterX + Math.cos(theta) * innerR;
          const y1 = arcCenterY + Math.sin(theta) * innerR;
          const x2 = arcCenterX + Math.cos(theta) * outerR;
          const y2 = arcCenterY + Math.sin(theta) * outerR;

          ctx.strokeStyle = i === activeTick ? '#FF7200' : '#FFFFFF';
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Small white orb near bottom-left of countdown digit
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(w - 102, h - 38, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (phase === 'flying') {
        const progress = Math.max(0.03, Math.min(0.95, Math.log(safeMult) / Math.log(14)));
        const planeX = axisLeft + progress * (w - axisLeft - 140);
        const planeY = Math.max(36, axisBottom - Math.pow(progress, 1.15) * (axisBottom - 44));

        // Golden Yellow Trajectory Line
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(axisLeft, axisBottom);
        ctx.quadraticCurveTo(
          (axisLeft + planeX) * 0.52,
          axisBottom - (axisBottom - planeY) * 0.16,
          planeX - 16,
          planeY + 4
        );
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = '#FFD000';
        ctx.shadowColor = 'rgba(255, 208, 0, 0.65)';
        ctx.shadowBlur = 10;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();

        // Draw Yellow Propeller Airplane
        const planeAngle = -0.22 - progress * 0.15;
        drawYellowPropPlane(planeX, planeY, planeAngle, time);
      } else if (phase === 'crashed') {
        const progress = Math.max(0.08, Math.min(0.96, Math.log(safeMult) / Math.log(14)));
        const endX = axisLeft + progress * (w - axisLeft - 110);
        const endY = Math.max(32, axisBottom - Math.pow(progress, 1.15) * (axisBottom - 42));

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(axisLeft, axisBottom);
        ctx.quadraticCurveTo(
          (axisLeft + endX) * 0.52,
          axisBottom - (axisBottom - endY) * 0.16,
          endX,
          endY
        );
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#EF4444';
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [phase, multiplier]);

  // -------------------------------------------------------------
  // PANEL 1 HANDLERS
  // -------------------------------------------------------------
  const handleBet1InputChange = (val: string) => {
    setBet1Input(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      setBet1Amount(num);
    }
  };

  const handleConfirmBet1 = () => {
    if (!user.isLoggedIn) {
      onRequireAuth();
      return;
    }
    const stake = Math.max(1, Number(bet1Amount) || 0);
    if (user.usdtBalance < stake) {
      showNotice(`Insufficient balance ($${user.usdtBalance.toFixed(2)} USDT). Please deposit first.`);
      onOpenDeposit();
      return;
    }

    triggerTelegramHaptic('medium');
    onUpdateBalance(-stake, 'bet_loss', 'Aviator Panel 1 Stake');
    setActiveRound1Bet(stake);

    if (phase === 'flying') {
      setUserBet1Status('queued');
      userBet1StatusRef.current = 'queued';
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
    if (phase !== 'flying' || userBet1StatusRef.current !== 'active') return;
    const currentCashMult = overrideMult || multiplier;
    playCashoutSound();
    triggerTelegramHaptic('success');
    setUserBet1Status('cashed');
    userBet1StatusRef.current = 'cashed';

    const totalWin = +(activeRound1Bet * currentCashMult).toFixed(2);
    setUser1CashoutMult(currentCashMult);
    setUser1WinAmount(totalWin);
    onUpdateBalance(totalWin, 'bet_win', `Aviator P1 ${currentCashMult.toFixed(2)}x`);
  };

  // -------------------------------------------------------------
  // PANEL 2 HANDLERS
  // -------------------------------------------------------------
  const handleBet2InputChange = (val: string) => {
    setBet2Input(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      setBet2Amount(num);
    }
  };

  const handleConfirmBet2 = () => {
    if (!user.isLoggedIn) {
      onRequireAuth();
      return;
    }
    const stake = Math.max(1, Number(bet2Amount) || 0);
    if (user.usdtBalance < stake) {
      showNotice(`Insufficient balance ($${user.usdtBalance.toFixed(2)} USDT). Please deposit first.`);
      onOpenDeposit();
      return;
    }

    triggerTelegramHaptic('medium');
    onUpdateBalance(-stake, 'bet_loss', 'Aviator Panel 2 Stake');
    setActiveRound2Bet(stake);
    setUserBet2Status('queued');
    userBet2StatusRef.current = 'queued';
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
    if (phase !== 'flying' || userBet2StatusRef.current !== 'active') return;
    const currentCashMult = overrideMult || multiplier;
    playCashoutSound();
    triggerTelegramHaptic('success');
    setUserBet2Status('cashed');
    userBet2StatusRef.current = 'cashed';

    const totalWin = +(activeRound2Bet * currentCashMult).toFixed(2);
    setUser2CashoutMult(currentCashMult);
    setUser2WinAmount(totalWin);
    onUpdateBalance(totalWin, 'bet_win', `Aviator P2 ${currentCashMult.toFixed(2)}x`);
  };

  // Computed table & totals
  const combinedRows = useMemo(() => {
    const userRows: PilotBet[] = [];
    const maskedSelf = user.name
      ? `*******${user.name.slice(-2).toUpperCase()}`
      : '*******ME';

    if (userBet1Status === 'queued' || userBet1Status === 'active' || userBet1Status === 'cashed' || userBet1Status === 'lost') {
      userRows.push({
        id: 'user_bet_1',
        username: maskedSelf,
        bet: activeRound1Bet,
        cashout: user1CashoutMult || undefined,
        win: user1WinAmount || undefined,
        status: userBet1Status === 'cashed' ? 'cashed' : userBet1Status === 'lost' ? 'crashed' : 'flying',
      });
    }
    if (userBet2Status === 'queued' || userBet2Status === 'active' || userBet2Status === 'cashed' || userBet2Status === 'lost') {
      userRows.push({
        id: 'user_bet_2',
        username: maskedSelf,
        bet: activeRound2Bet,
        cashout: user2CashoutMult || undefined,
        win: user2WinAmount || undefined,
        status: userBet2Status === 'cashed' ? 'cashed' : userBet2Status === 'lost' ? 'crashed' : 'flying',
      });
    }

    return [...userRows, ...pilots].sort((a, b) => b.bet - a.bet);
  }, [
    pilots,
    user.name,
    userBet1Status,
    activeRound1Bet,
    user1CashoutMult,
    user1WinAmount,
    userBet2Status,
    activeRound2Bet,
    user2CashoutMult,
    user2WinAmount,
  ]);

  const totalBetsAmount = useMemo(() => {
    const visibleSum = combinedRows.reduce((acc, r) => acc + r.bet, 0);
    return +(visibleSum + extraPoolTotal).toFixed(2);
  }, [combinedRows, extraPoolTotal]);

  const totalWinningsAmount = useMemo(() => {
    const winSum = combinedRows.reduce((acc, r) => acc + (r.win || 0), 0);
    return +winSum.toFixed(2);
  }, [combinedRows]);

  const renderBetCard = (
    panelNum: 1 | 2,
    amount: number,
    inputVal: string,
    onInputChange: (v: string) => void,
    onSelectPreset: (v: number) => void,
    status: UserBetStatus,
    activeBet: number,
    autoBet: boolean,
    autoCash: number | '',
    onConfirm: () => void,
    onCancel: () => void,
    onCashout: () => void
  ) => {
    const isLocked = status === 'active' || status === 'queued';

    return (
      <div className="bg-[#1B203B] rounded-xl p-2.5 border border-[#262D52]">
        <div className="grid grid-cols-12 gap-2.5 items-stretch">
          {/* Left Column: Input + 3x2 Preset Grid */}
          <div className="col-span-7 flex flex-col justify-between">
            {/* White Input Field with X button */}
            <div className="bg-white rounded-md h-10 px-2.5 flex items-center justify-between">
              <input
                type="number"
                min={1}
                value={inputVal}
                disabled={isLocked}
                onChange={(e) => onInputChange(e.target.value)}
                className="w-full bg-transparent text-[#13172B] font-bold text-sm sm:text-base focus:outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onSelectPreset(30)}
                aria-label="Reset stake"
                className="text-[#1D2342] hover:text-[#FF7200] p-1 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* 3x2 Preset Chips */}
            <div className="grid grid-cols-3 gap-1.5 mt-2">
              {PRESET_AMOUNTS.map((val) => {
                const isSelected = amount === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      triggerTelegramHaptic('selection');
                      onSelectPreset(val);
                    }}
                    className={`h-7 rounded-md text-xs font-bold tabular-nums transition-all cursor-pointer active:scale-95 disabled:opacity-50 ${
                      isSelected
                        ? 'bg-[#353F70] text-white ring-1 ring-[#FF7200]/70'
                        : 'bg-[#2A3259] hover:bg-[#343E6E] text-white'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: ENABLE AUTOPLAY + PLACE A BET */}
          <div className="col-span-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setAutoplayModalPanel(panelNum)}
              className={`h-10 rounded-md border text-[11px] font-bold uppercase tracking-wide flex items-center justify-center px-1.5 transition-all cursor-pointer whitespace-nowrap ${
                autoBet
                  ? 'bg-[#FF7200]/20 border-[#FF7200] text-[#FF9C47]'
                  : 'bg-[#151A31] border-[#C66323] text-[#DE7A3B] hover:bg-[#1E2546]'
              }`}
            >
              {autoBet ? `AUTO (${autoCash || 2}x)` : 'ENABLE AUTOPLAY'}
            </button>

            {status === 'active' && phase === 'flying' ? (
              <button
                type="button"
                onClick={onCashout}
                className="flex-1 min-h-[62px] rounded-md bg-[#16A34A] hover:bg-[#22C55E] active:scale-[0.98] text-white font-bold uppercase flex flex-col items-center justify-center transition-all cursor-pointer shadow-md"
              >
                <span className="text-sm leading-tight tracking-wide">CASH OUT</span>
                <span className="text-xs font-bold tabular-nums mt-0.5">
                  {(activeBet * multiplier).toFixed(2)} USDT
                </span>
              </button>
            ) : status === 'queued' ? (
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 min-h-[62px] rounded-md bg-[#DC2626] hover:bg-[#EF4444] active:scale-[0.98] text-white font-bold uppercase flex flex-col items-center justify-center transition-all cursor-pointer"
              >
                <span className="text-sm leading-tight tracking-wide">CANCEL</span>
                <span className="text-[11px] font-medium normal-case text-white/90 mt-0.5">
                  ({activeBet.toFixed(0)} USDT)
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 min-h-[62px] rounded-md bg-[#FF7200] hover:bg-[#FF811C] active:scale-[0.98] text-white font-bold uppercase flex flex-col items-center justify-center transition-all cursor-pointer shadow-sm"
              >
                <span className="text-[13px] leading-tight tracking-wide">PLACE A BET</span>
                {phase === 'flying' && (
                  <span className="text-[11px] font-medium normal-case text-white/95 mt-0.5">
                    (on the next round)
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="aviator-dedicated-page" className="min-h-screen w-full bg-[#13172B] pt-14 pb-20">
      <div className="max-w-md mx-auto">
        {/* Inline Balance Alert */}
        {inlineNotice && (
          <div className="mx-3 mt-2 px-3 py-2 rounded-lg bg-[#E6403B] text-white text-xs font-semibold text-center">
            {inlineNotice}
          </div>
        )}

        {/* Top Balance Bar */}
        <div className="px-3 pt-2.5">
          <div className="h-10 px-3 rounded-lg bg-[#1B203B] border border-[#262D52] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-300 font-semibold whitespace-nowrap">
              <Wallet className="w-4 h-4 text-[#FF7200]" />
              <span>Balance:</span>
              <span className="text-sm font-extrabold text-white tabular-nums">
                {(user?.usdtBalance ?? 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                <span className="text-xs font-bold text-[#FF8C2E]">USDT</span>
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenDeposit}
              className="px-2.5 py-1 rounded-md bg-[#FF7200] hover:bg-[#FF811C] text-white text-[11px] font-bold uppercase flex items-center gap-1 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3 stroke-[3]" />
              <span>Deposit</span>
            </button>
          </div>
        </div>

        {/* Top Bar: T&C | HISTORY */}
        <div className="grid grid-cols-2 gap-2.5 px-3 pt-2 pb-1.5">
          <button
            type="button"
            onClick={() => setTcModalOpen(true)}
            className="h-9 rounded-lg border border-[#C66323] bg-[#161B33] hover:bg-[#1E2546] text-[#DF7B3C] text-xs font-bold tracking-wide flex items-center justify-center transition-colors cursor-pointer"
          >
            T&amp;C
          </button>

          <button
            type="button"
            onClick={() => setHistoryModalOpen(true)}
            className="h-9 rounded-lg bg-gradient-to-r from-[#FF7700] to-[#E63F3B] hover:brightness-110 text-white text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>HISTORY</span>
          </button>
        </div>

        {/* Flight Graph Canvas Box */}
        <div className="relative w-full h-[205px] sm:h-[225px] bg-[#14192F] overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            width={640}
            height={260}
            className="w-full h-full block"
          />

          {/* Bottom-Right Overlay: Countdown Integer OR Multiplier */}
          <div className="absolute right-4 bottom-5 pointer-events-none text-right">
            {phase === 'countdown' && (
              <span className="text-4xl font-extrabold text-white tabular-nums leading-none">
                {Math.max(1, Math.ceil(countdownSeconds))}
              </span>
            )}

            {phase === 'flying' && (
              <span className="text-4xl font-extrabold text-white tabular-nums leading-none">
                {multiplier.toFixed(2)}x
              </span>
            )}

            {phase === 'crashed' && (
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-rose-400">
                  Flew Away
                </span>
                <span className="text-3xl font-extrabold text-rose-400 tabular-nums leading-none">
                  {crashPoint.toFixed(2)}x
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dual Stacked Betting Panels */}
        <div className="px-3 space-y-2.5 mt-1">
          {renderBetCard(
            1,
            bet1Amount,
            bet1Input,
            handleBet1InputChange,
            (val) => {
              setBet1Amount(val);
              setBet1Input(String(val));
            },
            userBet1Status,
            activeRound1Bet,
            autoBet1,
            autoCashout1,
            handleConfirmBet1,
            handleCancelBet1,
            () => handleUserCashout1()
          )}

          {renderBetCard(
            2,
            bet2Amount,
            bet2Input,
            handleBet2InputChange,
            (val) => {
              setBet2Amount(val);
              setBet2Input(String(val));
            },
            userBet2Status,
            activeRound2Bet,
            autoBet2,
            autoCashout2,
            handleConfirmBet2,
            handleCancelBet2,
            () => handleUserCashout2()
          )}
        </div>

        {/* Orange-Red Summary Banner */}
        <div className="mt-3 bg-gradient-to-r from-[#DF6B1B] via-[#E15A33] to-[#DA3F4B] rounded-t-2xl px-2 py-2.5 grid grid-cols-3 text-center text-white">
          <div className="flex flex-col items-center">
            <span className="text-[11px] font-medium text-white/95">Number of bets</span>
            <div className="flex items-center justify-center gap-1 mt-1">
              <User className="w-3.5 h-3.5 fill-white text-white" />
              <span className="text-sm font-bold tabular-nums">{displayBetCount}</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-medium text-white/95">Total bets</span>
            <div className="flex items-start justify-center gap-1 mt-1">
              <Coins className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" />
              <div className="text-sm font-bold leading-tight tabular-nums">
                <span>{totalBetsAmount.toFixed(2)}</span>
                <span className="block text-xs font-bold">USDT</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[11px] font-medium text-white/95">Total winnings</span>
            <div className="flex items-start justify-center gap-1 mt-1">
              <CircleDollarSign className="w-3.5 h-3.5 text-white mt-0.5 shrink-0" />
              <div className="text-sm font-bold leading-tight tabular-nums">
                <span>{totalWinningsAmount === 0 ? '0' : totalWinningsAmount.toFixed(2)}</span>
                <span className="block text-xs font-bold">USDT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Bets Table */}
        <div className="bg-[#161B33] pb-4">
          <div className="grid grid-cols-4 text-center py-2.5 text-[11px] font-medium uppercase tracking-wider text-[#7A84A8] border-b border-white/5">
            <span>USERNAME</span>
            <span>ODDS</span>
            <span>BET</span>
            <span>WIN</span>
          </div>

          <div className="divide-y divide-white/[0.03]">
            {combinedRows.map((row) => (
              <div
                key={row.id}
                className={`grid grid-cols-4 text-center py-2 text-xs font-medium tabular-nums ${
                  row.id.startsWith('user_bet_') ? 'bg-[#FF7200]/10 text-amber-200' : 'text-white/90'
                }`}
              >
                <span className="truncate px-1">{row.username}</span>
                <span className={row.cashout ? 'text-emerald-400 font-bold' : ''}>
                  {row.cashout ? `x${row.cashout.toFixed(2)}` : 'x0'}
                </span>
                <span>{Number.isInteger(row.bet) ? row.bet : row.bet.toFixed(2)} USDT</span>
                <span className={row.win ? 'text-emerald-400 font-bold' : ''}>
                  {row.win ? `${row.win.toFixed(2)} USDT` : '0 USDT'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* T&C Modal */}
      {tcModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1B203B] border border-[#2D3561] rounded-2xl p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-[#FF8C2E]">
                <ShieldCheck className="w-4 h-4" />
                <span>Aviator Game Rules (T&amp;C)</span>
              </h3>
              <button
                type="button"
                onClick={() => setTcModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-gray-300 leading-relaxed list-disc pl-4">
              <li>Place one or two bets before takeoff, or queue your bet for the next round.</li>
              <li>Click <strong>CASH OUT</strong> before the plane flies away to lock in your bet multiplied by the live odds.</li>
              <li>Use <strong>ENABLE AUTOPLAY</strong> to automate round bets and automatic cashout target multipliers.</li>
              <li>All stakes and payouts settle directly in your ClipBetX USDT account.</li>
            </ul>
            <button
              type="button"
              onClick={() => setTcModalOpen(false)}
              className="mt-4 w-full py-2.5 rounded-lg bg-[#FF7200] hover:bg-[#FF811C] text-white text-xs font-bold uppercase cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1B203B] border border-[#2D3561] rounded-2xl p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-[#FF8C2E]">
                <History className="w-4 h-4" />
                <span>Recent Crash History</span>
              </h3>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto">
              {historyMultipliers.map((m, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 rounded-lg text-center font-bold text-xs tabular-nums border ${
                    m >= 10
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : m >= 2
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                      : 'bg-[#2A3259] border-[#384375] text-gray-200'
                  }`}
                >
                  {m.toFixed(2)}x
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHistoryModalOpen(false)}
              className="mt-4 w-full py-2.5 rounded-lg bg-[#FF7200] hover:bg-[#FF811C] text-white text-xs font-bold uppercase cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Autoplay Config Modal */}
      {autoplayModalPanel !== null && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1B203B] border border-[#2D3561] rounded-2xl p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <h3 className="text-sm font-bold text-[#FF8C2E]">
                Panel {autoplayModalPanel} Autoplay Settings
              </h3>
              <button
                type="button"
                onClick={() => setAutoplayModalPanel(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer bg-[#14192F] p-3 rounded-xl border border-white/10">
                <span className="text-xs font-bold">Auto-Place Bet Every Round</span>
                <input
                  type="checkbox"
                  checked={autoplayModalPanel === 1 ? autoBet1 : autoBet2}
                  onChange={(e) => {
                    if (autoplayModalPanel === 1) setAutoBet1(e.target.checked);
                    else setAutoBet2(e.target.checked);
                  }}
                  className="w-4 h-4 accent-[#FF7200]"
                />
              </label>

              <div>
                <label className="block text-xs text-gray-300 font-semibold mb-1.5">
                  Auto Cashout Multiplier (x)
                </label>
                <input
                  type="number"
                  min={1.05}
                  step={0.1}
                  value={autoplayModalPanel === 1 ? autoCashout1 : autoCashout2}
                  onChange={(e) => {
                    const val = e.target.value === '' ? '' : Number(e.target.value);
                    if (autoplayModalPanel === 1) setAutoCashout1(val);
                    else setAutoCashout2(val);
                  }}
                  className="w-full bg-white text-[#13172B] font-bold text-sm rounded-lg px-3 py-2 focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-1.5 mt-2">
                  {[1.5, 2.0, 5.0].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        if (autoplayModalPanel === 1) setAutoCashout1(preset);
                        else setAutoCashout2(preset);
                      }}
                      className="py-1.5 rounded-md bg-[#2A3259] hover:bg-[#354070] text-xs font-bold cursor-pointer"
                    >
                      {preset.toFixed(1)}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAutoplayModalPanel(null)}
              className="mt-5 w-full py-2.5 rounded-lg bg-[#FF7200] hover:bg-[#FF811C] text-white text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
