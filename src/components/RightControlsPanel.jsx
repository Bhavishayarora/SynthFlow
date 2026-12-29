import React from 'react';

function HardwareSlider({ label, value, min = 0, max = 100, onChange, suffix = '%' }) {
  const id = React.useId();
  const progress = ((value - min) / (max - min)) * 100;

  return (
    <div className="grid grid-cols-[76px_1fr_34px] items-center gap-2">
      <label htmlFor={id} className="text-[11px] text-[#3a342c] font-medium truncate">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="hw-slider"
        style={{ '--slider-progress': `${progress}%` }}
      />
      <span className="text-[10px] font-mono-hw text-right text-[#5c5347]">
        {value}
        {suffix}
      </span>
    </div>
  );
}

function HardwareSwitch({ label, checked, onChange }) {
  const id = React.useId();
  return (
    <div className="flex items-center justify-between py-0.5">
      <label htmlFor={id} className="text-[11px] text-[#3a342c] font-medium cursor-pointer">
        {label}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="hw-switch"
      />
    </div>
  );
}

export default function RightControlsPanel({
  visualControls,
  onVisualChange,
  reactivity,
  onReactivityChange,
  effects,
  onEffectsChange,
  output,
  onOutputChange,
}) {
  return (
    <div className="flex flex-col gap-3">
      {/* VISUAL CONTROLS */}
      <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          VISUAL CONTROLS
        </span>
        <HardwareSlider
          label="Motion"
          value={visualControls.motion}
          onChange={(v) => onVisualChange('motion', v)}
        />
        <HardwareSlider
          label="Complexity"
          value={visualControls.complexity}
          onChange={(v) => onVisualChange('complexity', v)}
        />
        <HardwareSlider
          label="Brightness"
          value={visualControls.brightness}
          onChange={(v) => onVisualChange('brightness', v)}
        />
        <HardwareSlider
          label="Scale"
          value={visualControls.scale}
          onChange={(v) => onVisualChange('scale', v)}
        />
        <HardwareSlider
          label="Trail"
          value={visualControls.trail}
          onChange={(v) => onVisualChange('trail', v)}
        />
      </div>

      {/* REACTIVITY */}
      <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          REACTIVITY
        </span>
        <HardwareSlider
          label="Bass"
          value={reactivity.bass}
          onChange={(v) => onReactivityChange('bass', v)}
        />
        <HardwareSlider
          label="Mid"
          value={reactivity.mid}
          onChange={(v) => onReactivityChange('mid', v)}
        />
        <HardwareSlider
          label="High"
          value={reactivity.high}
          onChange={(v) => onReactivityChange('high', v)}
        />
        <HardwareSlider
          label="Sensitivity"
          value={reactivity.sensitivity}
          onChange={(v) => onReactivityChange('sensitivity', v)}
        />
      </div>

      {/* EFFECTS */}
      <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-1.5">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase mb-0.5">
          EFFECTS
        </span>
        <HardwareSwitch
          label="Glow"
          checked={effects.glow}
          onChange={(v) => onEffectsChange('glow', v)}
        />
        <HardwareSwitch
          label="Blur"
          checked={effects.blur}
          onChange={(v) => onEffectsChange('blur', v)}
        />
        <HardwareSwitch
          label="Particles"
          checked={effects.particles}
          onChange={(v) => onEffectsChange('particles', v)}
        />
        <HardwareSwitch
          label="Mirror"
          checked={effects.mirror}
          onChange={(v) => onEffectsChange('mirror', v)}
        />
        <HardwareSwitch
          label="Depth"
          checked={effects.depth}
          onChange={(v) => onEffectsChange('depth', v)}
        />
      </div>

      {/* OUTPUT */}
      <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          OUTPUT
        </span>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="out-res" className="text-[11px] text-[#3a342c] font-medium">
            Resolution
          </label>
          <select
            id="out-res"
            value={output.resolution}
            onChange={(e) => onOutputChange('resolution', e.target.value)}
            className="bg-[#f7f2e7] border border-[#bfb39d] rounded px-2 py-0.5 text-xs font-mono-hw text-[#231f1b] cursor-pointer"
          >
            <option value="720p">720p</option>
            <option value="1080p">1080p</option>
            <option value="1440p">1440p</option>
          </select>
        </div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="out-fps" className="text-[11px] text-[#3a342c] font-medium">
            FPS
          </label>
          <select
            id="out-fps"
            value={output.fps}
            onChange={(e) => onOutputChange('fps', Number(e.target.value))}
            className="bg-[#f7f2e7] border border-[#bfb39d] rounded px-2 py-0.5 text-xs font-mono-hw text-[#231f1b] cursor-pointer"
          >
            <option value={30}>30</option>
            <option value={60}>60</option>
          </select>
        </div>
      </div>
    </div>
  );
}
