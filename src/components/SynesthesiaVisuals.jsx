import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PALETTES, GENRE_STYLES } from '../lib/synthConfig';

const RESOLUTION_SCALE = {
  '720p': 0.75,
  '1080p': 1,
  '1440p': 1.35,
};

function createParticles(count) {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.002,
    vy: (Math.random() - 0.5) * 0.002,
    size: 1 + Math.random() * 2.5,
    phase: Math.random() * Math.PI * 2,
  }));
}

export default function SynesthesiaVisuals({
  analyze,
  isPlaying,
  activeGenre,
  mode,
  paletteId,
  visualControls,
  reactivity,
  effects,
  output,
  gains,
  bandEnergiesRef,
  onVuLevel,
}) {
  const canvasRef = React.useRef(null);
  const particlesRef = React.useRef(createParticles(110));
  const timeRef = React.useRef(0);
  const lastFrameRef = React.useRef(0);

  const palette = React.useMemo(
    () => PALETTES.find((p) => p.id === paletteId) || PALETTES[0],
    [paletteId]
  );

  // Keep latest props in a ref so the animation loop never restarts on slider drags
  const stateRef = React.useRef({
    isPlaying,
    activeGenre,
    mode,
    palette,
    visualControls,
    reactivity,
    effects,
    output,
    gains,
  });

  React.useEffect(() => {
    stateRef.current = {
      isPlaying,
      activeGenre,
      mode,
      palette,
      visualControls,
      reactivity,
      effects,
      output,
      gains,
    };
  }, [isPlaying, activeGenre, mode, palette, visualControls, reactivity, effects, output, gains]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = RESOLUTION_SCALE[stateRef.current.output?.resolution] || 1;
      const w = Math.max(320, Math.floor(rect.width * scale));
      const h = Math.max(200, Math.floor(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const render = (now) => {
      rafId = requestAnimationFrame(render);

      const {
        isPlaying: playing,
        activeGenre: genre,
        mode: activeMode,
        palette: pal,
        visualControls: vc,
        reactivity: react,
        effects: fx,
        output: out,
        gains: eqGains,
      } = stateRef.current;

      const targetInterval = 1000 / (out?.fps || 60);
      if (now - lastFrameRef.current < targetInterval * 0.9) {
        return;
      }
      const dt = Math.min(0.05, (now - (lastFrameRef.current || now)) / 1000);
      lastFrameRef.current = now;

      resize();
      const W = canvas.width;
      const H = canvas.height;

      const sens = (react.sensitivity / 100) * 1.5;
      const motionSpeed = 0.35 + (vc.motion / 100) * 1.8;
      const complexity = Math.max(1, Math.round(3 + (vc.complexity / 100) * 10));
      const brightness = 0.35 + (vc.brightness / 100) * 0.85;
      const scaleFactor = 0.55 + (vc.scale / 100) * 0.8;
      const trailAlpha = 1 - (vc.trail / 100) * 0.82;

      const analysis = playing ? analyze() : null;

      if (analysis) {
        if (bandEnergiesRef) {
          bandEnergiesRef.current = analysis.bandEnergies;
        }
        if (onVuLevel) {
          onVuLevel(analysis.rms);
        }
      } else {
        if (onVuLevel) onVuLevel(0);
      }

      const rawBass = analysis ? Math.min(1.8, analysis.bass * 0.045 * sens) : 0.12;
      const rawMid = analysis ? Math.min(1.8, analysis.mid * 0.06 * sens) : 0.08;
      const rawHigh = analysis ? Math.min(1.8, analysis.high * 0.08 * sens) : 0.05;

      const bassEnergy = rawBass * (react.bass / 100);
      const midEnergy = rawMid * (react.mid / 100);
      const highEnergy = rawHigh * (react.high / 100);
      const totalEnergy = Math.min(1.8, (bassEnergy + midEnergy + highEnergy) / 2.2);

      // Combine live FFT band energies with the 8 EQ fader gains for direct Visual EQ coupling
      const eqFactors = eqGains.map((g, idx) => {
        const fftBand = analysis?.bandEnergies?.[idx] ?? 0;
        const gainBoost = 1 + g / 18; // -12dB -> 0.33x, +12dB -> 1.67x
        return Math.max(0.08, Math.min(2.2, (0.2 + fftBand * 0.03 * sens) * gainBoost));
      });

      timeRef.current += dt * motionSpeed * (playing ? 1 + totalEnergy * 0.9 : 0.35);
      const t = timeRef.current;

      // Trail / Background fade
      ctx.save();
      ctx.globalAlpha = trailAlpha;
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      ctx.save();
      if (fx.blur) {
        ctx.filter = 'blur(0.6px)';
      }
      if (fx.glow) {
        ctx.shadowBlur = 14 + totalEnergy * 18;
        ctx.shadowColor = pal.colors[0];
      }

      const drawScene = () => {
        if (genre === 'Electronic' || genre === 'HipHop') {
          drawSynthwaveHorizon(ctx, W, H, t, pal, bassEnergy, midEnergy, highEnergy, eqFactors, complexity, scaleFactor, brightness, fx, activeMode, genre);
        } else if (genre === 'Ambient' || genre === 'RnB') {
          drawAuroraRibbons(ctx, W, H, t, pal, bassEnergy, midEnergy, highEnergy, eqFactors, complexity, scaleFactor, brightness, fx, activeMode);
        } else if (genre === 'Rock') {
          drawSeismicArcs(ctx, W, H, t, pal, bassEnergy, midEnergy, highEnergy, eqFactors, complexity, scaleFactor, brightness, fx, analysis?.samples);
        } else if (genre === 'Lo-Fi' || genre === 'Jazz') {
          drawAnalogRings(ctx, W, H, t, pal, bassEnergy, midEnergy, highEnergy, eqFactors, complexity, scaleFactor, brightness, fx, activeMode);
        } else {
          drawHarmonicMandala(ctx, W, H, t, pal, bassEnergy, midEnergy, highEnergy, eqFactors, complexity, scaleFactor, brightness, fx, activeMode);
        }

        if (activeMode === 'Waves') {
          drawWaveformRibbon(ctx, W, H, t, pal, eqFactors, midEnergy, brightness);
        }

        if (fx.particles || activeMode === 'Particles') {
          drawParticles(ctx, W, H, t, particlesRef.current, pal, bassEnergy, highEnergy, motionSpeed, brightness, activeMode === 'Particles' ? 1.5 : 1);
        }
      };

      drawScene();

      // Mirror effect: reflect bottom/right symmetry
      if (fx.mirror) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
        drawScene();
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [analyze, bandEnergiesRef, onVuLevel]);

  const genreDesc = GENRE_STYLES[activeGenre]?.description || 'Audio-reactive generative canvas';

  return (
    <div className="relative rounded-xl bg-[#141311] border border-[#3a3630] shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col flex-1 min-h-[280px]">
      {/* Top OLED HUD */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-black/45 border-b border-white/10 z-10">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono-hw tracking-[0.2em] text-[#a39a8c] uppercase">
            SYNESTHESIA
          </span>
          <span className="text-[10px] font-mono-hw text-white/30">•</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={`${activeGenre}-${mode}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className="text-[10px] font-mono-hw text-orange-400 tracking-wider uppercase"
            >
              {activeGenre} / {mode}
            </motion.span>
          </AnimatePresence>
        </div>

        <span className="text-[10px] font-mono-hw text-[#8d8477] hidden sm:inline truncate max-w-[260px]">
          {genreDesc}
        </span>
      </div>

      {/* Live Canvas 2D */}
      <div className="relative flex-1 w-full">
        <canvas ref={canvasRef} className="w-full h-full block min-h-[245px]" />
      </div>
    </div>
  );
}

function drawSynthwaveHorizon(ctx, W, H, t, pal, bass, mid, high, eqFactors, complexity, scale, brightness, fx, mode, genre) {
  const horizonY = H * 0.56;
  const cx = W / 2;

  // Retro Sun
  const sunRadius = Math.min(W, H) * (0.17 + bass * 0.06) * scale;
  const sunGrad = ctx.createLinearGradient(cx, horizonY - sunRadius, cx, horizonY + sunRadius * 0.4);
  sunGrad.addColorStop(0, pal.colors[1]);
  sunGrad.addColorStop(0.55, pal.colors[0]);
  sunGrad.addColorStop(1, pal.colors[2]);

  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.85 * brightness);
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(cx, horizonY - sunRadius * 0.15, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // Sun horizontal scanline cutouts
  ctx.fillStyle = pal.bg;
  for (let i = 0; i < 6; i++) {
    const sliceY = horizonY - sunRadius * 0.1 + i * (sunRadius * 0.16);
    const sliceH = 1.5 + i * 1.1;
    ctx.fillRect(cx - sunRadius - 4, sliceY, sunRadius * 2 + 8, sliceH);
  }
  ctx.restore();

  // Wireframe EQ Mountain Ridges
  const layers = fx.depth ? 2 : 1;
  for (let layer = 0; layer < layers; layer++) {
    ctx.save();
    ctx.strokeStyle = layer === 0 ? pal.colors[2] : pal.colors[0];
    ctx.lineWidth = layer === 0 ? 1.2 : 1.6;
    ctx.globalAlpha = Math.min(1, (layer === 0 ? 0.55 : 0.9) * brightness);

    const ridgePoints = 32 + complexity * 4;
    ctx.beginPath();
    for (let i = 0; i <= ridgePoints; i++) {
      const nx = i / ridgePoints;
      const x = nx * W;
      const distFromCenter = Math.abs(nx - 0.5) * 2;
      const eqIdx = Math.min(7, Math.floor(nx * 8));
      const eqVal = eqFactors[eqIdx];
      const valleyDip = Math.pow(distFromCenter, 1.35);
      const wave =
        Math.sin(nx * 14 + t * (layer === 0 ? 0.8 : 1.4) + layer) * 14 +
        Math.cos(nx * 27 - t * 1.1) * 7;
      const peakH = (26 + eqVal * 46 + (genre === 'HipHop' ? bass * 38 : mid * 28)) * valleyDip * scale;
      const y = horizonY - peakH + wave * valleyDip;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Perspective Floor Grid
  ctx.save();
  ctx.strokeStyle = pal.colors[0];
  ctx.lineWidth = 1;
  ctx.globalAlpha = Math.min(0.85, (0.38 + high * 0.35) * brightness);

  const gridLines = 14 + complexity;
  for (let i = -gridLines; i <= gridLines; i++) {
    const spread = (i / gridLines) * W * 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + spread * 0.08, horizonY);
    ctx.lineTo(cx + spread, H);
    ctx.stroke();
  }

  const hLines = 10;
  const scrollOffset = (t * (mode === 'Flow' ? 0.55 : 0.9)) % 1;
  for (let j = 0; j < hLines; j++) {
    const p = (j + scrollOffset) / hLines;
    const y = horizonY + Math.pow(p, 2.1) * (H - horizonY);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAuroraRibbons(ctx, W, H, t, pal, bass, mid, high, eqFactors, complexity, scale, brightness) {
  const ribbons = Math.min(7, Math.max(3, Math.floor(complexity / 2)));
  for (let r = 0; r < ribbons; r++) {
    ctx.save();
    ctx.strokeStyle = pal.colors[r % pal.colors.length];
    ctx.lineWidth = 2 + bass * 2.5;
    ctx.globalAlpha = Math.min(0.95, (0.35 + mid * 0.4) * brightness);

    ctx.beginPath();
    const baseY = H * (0.25 + (r / ribbons) * 0.52);
    for (let x = 0; x <= W; x += 10) {
      const nx = x / W;
      const eqIdx = Math.min(7, Math.floor(nx * 8));
      const amp = (24 + eqFactors[eqIdx] * 38 + high * 20) * scale;
      const y =
        baseY +
        Math.sin(nx * (4 + r * 0.7) + t * (0.7 + r * 0.12)) * amp +
        Math.cos(nx * 9 - t * 0.5 + r) * (amp * 0.35);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawAnalogRings(ctx, W, H, t, pal, bass, mid, high, eqFactors, complexity, scale, brightness) {
  const cx = W / 2;
  const cy = H / 2;
  const maxR = Math.min(W, H) * 0.42 * scale;
  const rings = 8;

  for (let i = 0; i < rings; i++) {
    const baseR = ((i + 1) / rings) * maxR;
    const eqVal = eqFactors[i];
    const r = baseR + Math.sin(t * 1.4 + i) * 6 + eqVal * 12;

    ctx.save();
    ctx.strokeStyle = pal.colors[i % pal.colors.length];
    ctx.lineWidth = 1.6 + (i < 3 ? bass * 2 : high * 1.5);
    ctx.globalAlpha = Math.min(0.95, (0.4 + eqVal * 0.35) * brightness);

    ctx.beginPath();
    const segments = 64 + complexity * 4;
    for (let s = 0; s <= segments; s++) {
      const angle = (s / segments) * Math.PI * 2;
      const wobble = Math.sin(angle * (3 + (i % 4)) + t * (i % 2 === 0 ? 1 : -1)) * (4 + mid * 14);
      const px = cx + Math.cos(angle) * (r + wobble);
      const py = cy + Math.sin(angle) * (r + wobble);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

function drawSeismicArcs(ctx, W, H, t, pal, bass, mid, high, eqFactors, complexity, scale, brightness, fx, samples) {
  const midY = H / 2;
  // Jagged EQ-sculpted energy horizon
  ctx.save();
  ctx.strokeStyle = pal.colors[0];
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = Math.min(1, 0.9 * brightness);
  ctx.beginPath();

  const pts = 96;
  for (let i = 0; i <= pts; i++) {
    const nx = i / pts;
    const x = nx * W;
    const eqIdx = Math.min(7, Math.floor(nx * 8));
    const sampleVal = samples ? samples[Math.floor(nx * (samples.length - 1))] * 90 : 0;
    const spike = Math.sin(nx * 24 + t * 5) * (14 + eqFactors[eqIdx] * 42 * scale);
    const y = midY + spike + sampleVal * (0.4 + bass * 0.8);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // Electric Arcs
  const arcCount = Math.min(6, Math.max(2, Math.floor(complexity / 2)));
  for (let a = 0; a < arcCount; a++) {
    ctx.save();
    ctx.strokeStyle = pal.colors[(a + 1) % pal.colors.length];
    ctx.lineWidth = 1.2 + high;
    ctx.globalAlpha = Math.min(0.85, (0.35 + high * 0.5) * brightness);
    ctx.beginPath();
    const yOffset = (a - arcCount / 2) * 26;
    for (let i = 0; i <= 24; i++) {
      const nx = i / 24;
      const jitter = Math.sin(t * 14 + i * 3.1 + a) * (8 + mid * 24);
      const y = midY + yOffset + jitter;
      if (i === 0) ctx.moveTo(nx * W, y);
      else ctx.lineTo(nx * W, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawHarmonicMandala(ctx, W, H, t, pal, bass, mid, high, eqFactors, complexity, scale, brightness) {
  const cx = W / 2;
  const cy = H / 2;
  const baseR = Math.min(W, H) * 0.34 * scale;
  const petals = 4 + (complexity % 6);

  for (let layer = 0; layer < 3; layer++) {
    ctx.save();
    ctx.strokeStyle = pal.colors[layer % pal.colors.length];
    ctx.lineWidth = 1.5 + bass * 1.6;
    ctx.globalAlpha = Math.min(0.95, (0.45 + mid * 0.35) * brightness);

    ctx.beginPath();
    const steps = 140;
    for (let s = 0; s <= steps; s++) {
      const theta = (s / steps) * Math.PI * 2;
      const eqIdx = Math.floor((s / steps) * 8) % 8;
      const r =
        baseR * (0.55 + layer * 0.22) * Math.cos(petals * theta + t * (0.5 + layer * 0.2)) +
        eqFactors[eqIdx] * 24 +
        high * 15;
      const x = cx + Math.cos(theta + t * 0.2) * r;
      const y = cy + Math.sin(theta + t * 0.2) * r;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawWaveformRibbon(ctx, W, H, t, pal, eqFactors, mid, brightness) {
  ctx.save();
  ctx.strokeStyle = pal.colors[3 % pal.colors.length];
  ctx.lineWidth = 2;
  ctx.globalAlpha = Math.min(0.85, 0.65 * brightness);
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const nx = x / W;
    const eqIdx = Math.min(7, Math.floor(nx * 8));
    const y = H * 0.5 + Math.sin(nx * 10 + t * 2.4) * (18 + eqFactors[eqIdx] * 36 + mid * 24);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, W, H, t, particles, pal, bass, high, speed, brightness, densityMult) {
  const count = Math.min(particles.length, Math.floor(particles.length * 0.65 * densityMult));
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    p.x = (p.x + p.vx * (1 + bass * 3) * speed + 1) % 1;
    p.y = (p.y + p.vy * (1 + high * 3) * speed + 1) % 1;

    const px = p.x * W;
    const py = p.y * H;
    const r = p.size * (0.8 + bass * 0.9);

    ctx.save();
    ctx.fillStyle = pal.colors[i % pal.colors.length];
    ctx.globalAlpha = Math.min(0.9, (0.35 + Math.sin(t * 2 + p.phase) * 0.25 + high * 0.3) * brightness);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
