// Real-Flight Aviation Canvas Renderer for Aviator Pro
// Renders realistic aircraft, aerodynamic flight surfaces, runway tarmac,
// atmospheric altitude progression, jet thrust exhaust, and HUD avionics.

export type AviatorViewMode = 'side_chase' | 'cockpit_hud' | 'radar_tactical';

export interface AircraftRenderOptions {
  x: number;
  y: number;
  angle: number;
  multiplier: number;
  phase: 'countdown' | 'flying' | 'crashed';
  time: number;
  scale?: number;
}

export class AviatorRenderer {
  // Cloud particles with parallax
  private clouds: { x: number; y: number; size: number; speed: number; opacity: number }[] = [];
  // Volumetric stars / space particles
  private stars: { x: number; y: number; size: number; speed: number; twinkle: number }[] = [];
  // Thrust exhaust smoke & flame particles
  private exhaustParticles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string }[] = [];
  // Crash explosion debris
  private explosionParticles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string }[] = [];

  constructor() {
    this.initEnvironment();
  }

  private initEnvironment() {
    // 12 volumetric clouds
    for (let i = 0; i < 12; i++) {
      this.clouds.push({
        x: Math.random() * 800,
        y: 60 + Math.random() * 200,
        size: 35 + Math.random() * 55,
        speed: 0.4 + Math.random() * 0.8,
        opacity: 0.12 + Math.random() * 0.18,
      });
    }

    // 60 high-altitude celestial stars
    for (let i = 0; i < 60; i++) {
      this.stars.push({
        x: Math.random() * 800,
        y: Math.random() * 400,
        size: Math.random() * 1.8 + 0.5,
        speed: Math.random() * 1.2 + 0.3,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
  }

  // Draw Sky Atmosphere & Altitude Lighting
  public drawAtmosphere(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    multiplier: number,
    phase: string,
    time: number
  ) {
    const isFlying = phase === 'flying';
    const altFactor = isFlying ? Math.min(1, Math.log(Math.max(1, multiplier)) / Math.log(18)) : 0;

    // Atmospheric Gradient: from Runway Ground -> Sunset Stratosphere -> Deep Cosmic Space
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (altFactor < 0.25) {
      // Low altitude: Midnight navy with tarmac runway glow
      skyGrad.addColorStop(0, '#040d18');
      skyGrad.addColorStop(0.65, '#071524');
      skyGrad.addColorStop(1, '#0b1e32');
    } else if (altFactor < 0.65) {
      // Mid altitude: Twilight horizon with amber/violet dusk glow
      const blend = (altFactor - 0.25) / 0.4;
      skyGrad.addColorStop(0, '#030814');
      skyGrad.addColorStop(0.5, '#081226');
      skyGrad.addColorStop(0.85, `rgba(${Math.floor(20 + blend * 45)}, ${Math.floor(15 + blend * 20)}, ${Math.floor(50 + blend * 35)}, 1)`);
      skyGrad.addColorStop(1, `rgba(${Math.floor(65 + blend * 60)}, ${Math.floor(25 + blend * 30)}, ${Math.floor(35 + blend * 20)}, 1)`);
    } else {
      // High Stratosphere & Space: Deep cosmic black with glowing cyan-violet aurora
      skyGrad.addColorStop(0, '#010307');
      skyGrad.addColorStop(0.6, '#020712');
      skyGrad.addColorStop(1, '#051020');
    }

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars & Celestial Dust (intensify at high altitude)
    const starOpacity = Math.max(0.15, Math.min(1.0, altFactor * 1.2));
    const speedBoost = isFlying ? Math.min(5, 1 + multiplier * 0.25) : 0.6;

    this.stars.forEach((star) => {
      star.x -= star.speed * speedBoost;
      if (star.x < 0) {
        star.x = w + 10;
        star.y = Math.random() * h;
      }
      star.twinkle += 0.05;
      const twk = 0.6 + 0.4 * Math.sin(star.twinkle);

      ctx.fillStyle = `rgba(210, 240, 255, ${starOpacity * twk * 0.7})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Supersonic Speed Streaks at high multipliers (>3.0x)
    if (isFlying && multiplier > 2.8) {
      const streakCount = Math.min(14, Math.floor((multiplier - 2.8) * 1.8));
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < streakCount; i++) {
        const sx = ((time * (300 + i * 40)) % (w + 200)) - 100;
        const sy = (i * 27 + (time * 12)) % (h - 40) + 20;
        ctx.beginPath();
        ctx.moveTo(w - sx, sy);
        ctx.lineTo(w - sx - (60 + multiplier * 6), sy + (multiplier * 0.8));
        ctx.stroke();
      }
    }

    // Drifting Volumetric Cloud Puffs
    this.clouds.forEach((c) => {
      c.x -= c.speed * (isFlying ? 1 + multiplier * 0.15 : 0.5);
      if (c.x < -c.size * 2) {
        c.x = w + c.size * 2;
        c.y = 50 + Math.random() * (h - 120);
      }

      const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.size);
      grad.addColorStop(0, `rgba(255, 255, 255, ${c.opacity * (1 - altFactor * 0.5)})`);
      grad.addColorStop(0.6, `rgba(180, 210, 240, ${c.opacity * 0.5 * (1 - altFactor * 0.5)})`);
      grad.addColorStop(1, 'rgba(180, 210, 240, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Runway Tarmac Ground (visible during countdown and early takeoff < 1.30x)
    const runwayProgress = isFlying ? Math.min(1, Math.max(0, (multiplier - 1.0) / 0.35)) : 0;
    if (runwayProgress < 1.0) {
      const runwayAlpha = 1.0 - runwayProgress;
      const runwayY = h - 38 + runwayProgress * 45;

      ctx.save();
      ctx.globalAlpha = runwayAlpha;

      // Dark asphalt pavement
      const asphaltGrad = ctx.createLinearGradient(0, runwayY - 10, 0, h);
      asphaltGrad.addColorStop(0, '#1a222c');
      asphaltGrad.addColorStop(0.3, '#121820');
      asphaltGrad.addColorStop(1, '#090d12');
      ctx.fillStyle = asphaltGrad;
      ctx.fillRect(0, runwayY - 10, w, h - (runwayY - 10));

      // Runway Edge Stripe (Yellow)
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, runwayY - 8);
      ctx.lineTo(w, runwayY - 8);
      ctx.stroke();

      // Dashed White Center Line (animated scrolling with ground roll)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 22]);
      ctx.lineDashOffset = -(time * (isFlying ? 380 : 30)) % 50;
      ctx.beginPath();
      ctx.moveTo(0, runwayY + 12);
      ctx.lineTo(w, runwayY + 12);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // Green & Amber Runway Threshold Edge Beacons
      const lightSpacing = 55;
      const lightOffset = -(time * (isFlying ? 380 : 30)) % lightSpacing;
      for (let lx = lightOffset; lx < w + lightSpacing; lx += lightSpacing) {
        // Upper edge green taxiway light
        ctx.fillStyle = '#22c55e';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(lx, runwayY - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }
  }

  // Draw Realistic Aircraft (Authentic Red Aviator Propeller Aerobatic Aircraft)
  public drawRealisticAircraft(
    ctx: CanvasRenderingContext2D,
    opts: AircraftRenderOptions
  ) {
    const { x, y, angle, multiplier, phase, time, scale = 1.0 } = opts;
    const isFlying = phase === 'flying';
    const isCrashed = phase === 'crashed';

    if (isCrashed) {
      this.drawCrashBlast(ctx, x, y, time);
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(angle);

    // -------------------------------------------------------------
    // 1. ENGINE EXHAUST & AFTERBURNER THRUST FLAMES
    // -------------------------------------------------------------
    if (isFlying) {
      const flameLength = 22 + Math.min(32, (multiplier - 1.0) * 4.5);
      const flameFlicker = Math.sin(time * 45) * 3;
      
      // Outer fiery orange/red exhaust plume
      const exhaustGrad = ctx.createLinearGradient(-35, 0, -35 - flameLength, 0);
      exhaustGrad.addColorStop(0, 'rgba(255, 220, 100, 0.95)');
      exhaustGrad.addColorStop(0.35, 'rgba(249, 115, 22, 0.85)');
      exhaustGrad.addColorStop(0.75, 'rgba(239, 68, 68, 0.6)');
      exhaustGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');

      ctx.fillStyle = exhaustGrad;
      ctx.beginPath();
      ctx.moveTo(-32, -4);
      ctx.quadraticCurveTo(-35 - flameLength * 0.5, -7 + flameFlicker * 0.4, -35 - flameLength - flameFlicker, 0);
      ctx.quadraticCurveTo(-35 - flameLength * 0.5, 7 - flameFlicker * 0.4, -32, 4);
      ctx.closePath();
      ctx.fill();

      // Inner intense cyan/white plasma core
      const coreGrad = ctx.createLinearGradient(-34, 0, -34 - flameLength * 0.5, 0);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.4, 'rgba(0, 229, 255, 0.9)');
      coreGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.moveTo(-33, -2.5);
      ctx.lineTo(-33 - flameLength * 0.5, 0);
      ctx.lineTo(-33, 2.5);
      ctx.closePath();
      ctx.fill();

      // Mach Diamonds / Shockwave Rings for high multiplier (>3.5x)
      if (multiplier > 3.5) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1.5;
        for (let ring = 1; ring <= 3; ring++) {
          const rx = -35 - ring * 10;
          ctx.beginPath();
          ctx.ellipse(rx, 0, 2, 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // -------------------------------------------------------------
    // 2. RETRACTABLE LANDING GEAR (Extends on ground roll, retracts in flight)
    // -------------------------------------------------------------
    const gearDeployed = !isFlying || multiplier < 1.15;
    if (gearDeployed) {
      const gearDeployRatio = isFlying ? Math.max(0, 1 - (multiplier - 1.0) / 0.15) : 1.0;
      const gearDrop = 11 * gearDeployRatio;

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      // Main landing gear strut
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.lineTo(-6, 6 + gearDrop);
      ctx.stroke();

      // Rubber wheel tire
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(-6, 6 + gearDrop, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chrome wheel hub
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(-6, 6 + gearDrop, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Tail gear
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, 4);
      ctx.lineTo(-28, 4 + gearDrop * 0.6);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-28, 4 + gearDrop * 0.6, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // -------------------------------------------------------------
    // 3. WINGS (Aerodynamic Sweep, Perspective Shadow & Navigation Lights)
    // -------------------------------------------------------------
    // Far (Left/Port) Wing - Darker perspective shade
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-14, -22);
    ctx.lineTo(-5, -23);
    ctx.lineTo(8, -4);
    ctx.closePath();
    ctx.fill();

    // Port Navigation Light (Red Strobe)
    ctx.fillStyle = Math.sin(time * 8) > 0 ? '#ef4444' : '#7f1d1d';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(-9, -22.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // -------------------------------------------------------------
    // 4. MAIN FUSELAGE (Sleek Red Aerobatic Monoplane Body)
    // -------------------------------------------------------------
    // Fuselage Metallic Gradient: Deep crimson to brilliant scarlet highlight
    const bodyGrad = ctx.createLinearGradient(0, -9, 0, 8);
    bodyGrad.addColorStop(0, '#f87171'); // Highlight top edge
    bodyGrad.addColorStop(0.2, '#dc2626'); // Rich racing red
    bodyGrad.addColorStop(0.7, '#b91c1c'); // Deep red core
    bodyGrad.addColorStop(1, '#7f1d1d'); // Underside shadow

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(26, -1); // Front nose tip
    ctx.bezierCurveTo(24, -8, 8, -9, -12, -7); // Top cabin line
    ctx.lineTo(-32, -2); // Tail cone top
    ctx.lineTo(-34, 1); // Tail exhaust outlet
    ctx.bezierCurveTo(-20, 7, 6, 8, 22, 4); // Belly bottom line
    ctx.bezierCurveTo(26, 3, 27, 1, 26, -1); // Nose taper
    ctx.closePath();
    ctx.fill();

    // White Racing Stripes along fuselage side
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(18, -0.5);
    ctx.lineTo(2, -0.5);
    ctx.lineTo(-24, 0.5);
    ctx.lineTo(-24, 2.5);
    ctx.lineTo(2, 1.5);
    ctx.lineTo(18, 1.5);
    ctx.closePath();
    ctx.fill();

    // "AVIATOR" lettering or aerodynamic accent
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡99', 0, 1.5);

    // -------------------------------------------------------------
    // 5. COCKPIT CANOPY (Cyan Polarized Glass + Pilot Silhouette)
    // -------------------------------------------------------------
    // Canopy Glass
    const glassGrad = ctx.createLinearGradient(0, -9, 0, -2);
    glassGrad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
    glassGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.85)');
    glassGrad.addColorStop(1, 'rgba(12, 74, 110, 0.95)');

    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.quadraticCurveTo(8, -8.5, 0, -8.5);
    ctx.quadraticCurveTo(-7, -8.5, -11, -2);
    ctx.closePath();
    ctx.fill();

    // Canopy Specular Highlight reflection
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(11, -3);
    ctx.quadraticCurveTo(6, -7.5, 0, -7.5);
    ctx.stroke();

    // Pilot Silhouette & Helmet
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-2, -4.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Pilot visor goggles
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(-1, -5.2, 2.2, 1.2);

    // -------------------------------------------------------------
    // 6. TAIL FIN & RUDDER (Vertical + Horizontal Stabilizer)
    // -------------------------------------------------------------
    // Vertical Tail Fin
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(-30, -18);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-17, -2);
    ctx.closePath();
    ctx.fill();

    // Tail fin white accent stripe
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-28, -14);
    ctx.lineTo(-25, -14);
    ctx.lineTo(-21, -4);
    ctx.lineTo(-23, -4);
    ctx.closePath();
    ctx.fill();

    // Tail Strobe Beacon (White flashing)
    ctx.fillStyle = Math.sin(time * 12) > 0.3 ? '#ffffff' : '#94a3b8';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-27, -18, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Horizontal Tail Stabilizer
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(-33, 5);
    ctx.lineTo(-28, 6);
    ctx.lineTo(-20, 1);
    ctx.closePath();
    ctx.fill();

    // -------------------------------------------------------------
    // 7. NEAR (Right/Starboard) WING
    // -------------------------------------------------------------
    const wingGrad = ctx.createLinearGradient(0, 0, 0, 22);
    wingGrad.addColorStop(0, '#ef4444');
    wingGrad.addColorStop(0.7, '#dc2626');
    wingGrad.addColorStop(1, '#991b1b');

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(2, 22);
    ctx.lineTo(-8, 20);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();

    // Wing White Racing Stripe
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(3, 8);
    ctx.lineTo(-4, 7);
    ctx.lineTo(-5, 14);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();

    // Starboard Wingtip Navigation Light (Green LED)
    ctx.fillStyle = Math.sin(time * 8) > 0 ? '#22c55e' : '#14532d';
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(0, 21.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Wingtip Condensation Vortex (white vapor wisp at speed)
    if (isFlying && multiplier > 2.0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 21.5);
      ctx.quadraticCurveTo(-15, 22 + Math.sin(time * 20) * 2, -35, 24);
      ctx.stroke();
    }

    // -------------------------------------------------------------
    // 8. NOSE CONE & HIGH-SPEED SPINNING PROPELLER
    // -------------------------------------------------------------
    // Chrome / Red Nose Spinner Cone
    const noseGrad = ctx.createRadialGradient(28, 0, 0, 28, 0, 6);
    noseGrad.addColorStop(0, '#ffffff');
    noseGrad.addColorStop(0.4, '#ef4444');
    noseGrad.addColorStop(1, '#7f1d1d');

    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.moveTo(25, -4.5);
    ctx.quadraticCurveTo(32, 0, 25, 4.5);
    ctx.closePath();
    ctx.fill();

    // Rotating Propeller Motion Blur Arc (Translucent cyan/amber high-RPM disc)
    const propRPM = time * 55;
    const propBlurGrad = ctx.createRadialGradient(29, 0, 2, 29, 0, 20);
    propBlurGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    propBlurGrad.addColorStop(0.7, 'rgba(0, 229, 255, 0.25)');
    propBlurGrad.addColorStop(0.9, 'rgba(253, 224, 71, 0.4)'); // Yellow safety tips on blur
    propBlurGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');

    ctx.fillStyle = propBlurGrad;
    ctx.beginPath();
    ctx.ellipse(29, 0, 2.8, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Propeller Blades (animated spinning silhouettes with yellow safety tips)
    const bladeAngle = propRPM % Math.PI;
    const blade1Y = Math.sin(bladeAngle) * 16;
    const blade2Y = -blade1Y;

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(28.5, 0);
    ctx.lineTo(28.5, blade1Y);
    ctx.moveTo(28.5, 0);
    ctx.lineTo(28.5, blade2Y);
    ctx.stroke();

    // Yellow tips
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(28.5, blade1Y * 0.85);
    ctx.lineTo(28.5, blade1Y);
    ctx.moveTo(28.5, blade2Y * 0.85);
    ctx.lineTo(28.5, blade2Y);
    ctx.stroke();

    ctx.restore();
  }

  // Crash / Flew Away Supersonic Blast & Smoke Animation
  private drawCrashBlast(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    ctx.save();
    ctx.translate(x, y);

    // Shockwave Ring Expanding
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 32 + (time * 25) % 35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Secondary Fire Blast Radial
    const blastGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 38);
    blastGrad.addColorStop(0, '#ffffff');
    blastGrad.addColorStop(0.25, '#fde047');
    blastGrad.addColorStop(0.65, '#f97316');
    blastGrad.addColorStop(0.9, '#ef4444');
    blastGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = blastGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();

    // Flying Embers / Spark Starburst
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 8; i++) {
      const sparkAngle = (i * Math.PI) / 4 + time * 2;
      const dist = 22 + (i * 7) % 20;
      ctx.beginPath();
      ctx.arc(Math.cos(sparkAngle) * dist, Math.sin(sparkAngle) * dist, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Aviation Heads-Up Display (HUD) Telemetry & Artificial Horizon
  public drawAvionicsHUD(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    multiplier: number,
    phase: string,
    viewMode: AviatorViewMode
  ) {
    if (viewMode === 'radar_tactical') {
      this.drawRadarTacticalGrid(ctx, w, h, multiplier, phase);
      return;
    }

    const isFlying = phase === 'flying';
    const altFt = Math.floor(150 + Math.pow(multiplier, 1.85) * 1250);
    const kias = Math.floor(110 + (multiplier - 1.0) * 165);
    const mach = (kias / 661).toFixed(2);
    const gForce = (1.0 + Math.min(2.8, (multiplier - 1.0) * 0.45)).toFixed(1);

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.fillStyle = 'rgba(0, 229, 255, 0.9)';
    ctx.font = 'bold 9px monospace';

    // 1. Airspeed Tape (Left Edge)
    ctx.beginPath();
    ctx.moveTo(25, h / 2 - 45);
    ctx.lineTo(25, h / 2 + 45);
    ctx.stroke();

    for (let i = -2; i <= 2; i++) {
      const spdVal = Math.max(0, Math.round(kias / 20) * 20 + i * 20);
      const py = h / 2 + i * 18;
      ctx.beginPath();
      ctx.moveTo(25, py);
      ctx.lineTo(32, py);
      ctx.stroke();
      ctx.fillText(`${spdVal}`, 36, py + 3);
    }
    // Speed Box Indicator
    ctx.strokeRect(8, h / 2 - 9, 32, 18);
    ctx.fillText(`${kias}`, 12, h / 2 + 3);
    ctx.fillText(`M${mach}`, 12, h / 2 + 18);

    // 2. Barometric Altitude Tape (Right Edge)
    ctx.beginPath();
    ctx.moveTo(w - 25, h / 2 - 45);
    ctx.lineTo(w - 25, h / 2 + 45);
    ctx.stroke();

    for (let i = -2; i <= 2; i++) {
      const aVal = Math.max(0, Math.round(altFt / 1000) * 1000 + i * 1000);
      const py = h / 2 + i * 18;
      ctx.beginPath();
      ctx.moveTo(w - 25, py);
      ctx.lineTo(w - 32, py);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(`${aVal}`, w - 36, py + 3);
    }
    // Alt Box Indicator
    ctx.textAlign = 'left';
    ctx.strokeRect(w - 48, h / 2 - 9, 44, 18);
    ctx.fillText(`${altFt}`, w - 44, h / 2 + 3);
    ctx.fillText('FT', w - 18, h / 2 + 3);

    // 3. Central Artificial Horizon Pitch Ladder
    const pitchOffset = isFlying ? Math.min(18, multiplier * 2.5) : 0;
    const cx = w / 2;
    const cy = h / 2 + 15;

    // Pitch lines: +10° and +20°
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 1.2;
    [-15, 15, 30].forEach((deg) => {
      const ly = cy - (deg + pitchOffset) * 1.8;
      if (ly > 35 && ly < h - 35) {
        ctx.beginPath();
        ctx.moveTo(cx - 35, ly);
        ctx.lineTo(cx - 15, ly);
        ctx.moveTo(cx + 15, ly);
        ctx.lineTo(cx + 35, ly);
        ctx.stroke();
        ctx.fillText(`${Math.abs(deg)}°`, cx - 52, ly + 3);
      }
    });

    // 4. Center Flight Path Vector (Boresight Crosshair)
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.moveTo(cx - 14, cy);
    ctx.lineTo(cx - 6, cy);
    ctx.moveTo(cx + 6, cy);
    ctx.lineTo(cx + 14, cy);
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx, cy - 14);
    ctx.stroke();

    // 5. G-Force & Avionics Status Pointers
    ctx.fillText(`G-LOAD: ${gForce}G`, 45, 22);
    ctx.fillText(`HDG: 072°`, w / 2 - 22, 22);
    ctx.fillText(`VS: +${Math.min(9500, Math.floor(multiplier * 950))} FPM`, w - 110, 22);

    ctx.restore();
  }

  // Draw Tactical Satellite Military Radar Mode
  private drawRadarTacticalGrid(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    multiplier: number,
    phase: string
  ) {
    const cx = w / 2;
    const cy = h / 2;

    ctx.save();
    // Concentric Tactical Radar Range Rings
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.lineWidth = 1;
    [45, 90, 140, 190].forEach((radius) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Radar Crosshairs
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // 360-Degree Sweeping Radar Beam
    const sweepAngle = (Date.now() / 800) % (Math.PI * 2);
    const sweepGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 190);
    sweepGrad.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
    sweepGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 190, sweepAngle - 0.4, sweepAngle);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`SATELLITE RADAR // TRACKING: AV-01`, 30, 25);
    ctx.fillText(`TARGET MULT: ${multiplier.toFixed(2)}x`, 30, 40);

    ctx.restore();
  }
}

export const aviatorRenderer = new AviatorRenderer();
