import React from 'react';
import { motion } from 'framer-motion';
import { Share2, Save, Check, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PresetsPanel({
  presets,
  activePresetId,
  onSelectPreset,
  onSavePreset,
  onSharePreset,
  isSaving,
  shareMessage,
}) {
  const [isPromptingName, setIsPromptingName] = React.useState(false);
  const [draftName, setDraftName] = React.useState('');

  const activeIndex = Math.max(
    0,
    presets.findIndex((p) => p.id === activePresetId)
  );
  const knobAngle = -120 + (activeIndex / Math.max(1, presets.length - 1)) * 240;

  const cyclePreset = (delta) => {
    if (presets.length === 0) return;
    const nextIdx = (activeIndex + delta + presets.length) % presets.length;
    onSelectPreset(presets[nextIdx]);
  };

  const handleSaveSubmit = async (e) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    await onSavePreset(draftName.trim());
    setDraftName('');
    setIsPromptingName(false);
  };

  return (
    <div className="hw-panel rounded-xl p-3.5 flex flex-col justify-between gap-2.5 min-w-[205px]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          PRESETS
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsPromptingName((v) => !v)}
            title="Save current configuration as a preset"
            className="px-1.5 py-0.5 rounded bg-[#f5efe2] border border-[#bfb39d] hover:border-[#8c7f6a] text-[9px] font-mono-hw text-[#3a342c] flex items-center gap-1 cursor-pointer"
          >
            <Save className="w-2.5 h-2.5" />
            SAVE
          </button>
          <button
            type="button"
            onClick={onSharePreset}
            disabled={isSaving}
            title="Save & copy shareable preset URL"
            className="px-1.5 py-0.5 rounded bg-[#d96b38] hover:bg-[#c55d2c] text-white text-[9px] font-mono-hw flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {shareMessage ? <Check className="w-2.5 h-2.5" /> : <Share2 className="w-2.5 h-2.5" />}
            {shareMessage ? 'COPIED' : 'SHARE'}
          </button>
        </div>
      </div>

      {/* Rotary Preset Knob + Arrows */}
      <div className="flex items-center justify-center gap-3 py-1">
        <button
          type="button"
          onClick={() => cyclePreset(-1)}
          aria-label="Previous preset"
          className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center text-[#5e5549] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          onClick={() => cyclePreset(1)}
          title="Click to cycle presets"
          className="relative w-14 h-14 rounded-full bg-gradient-to-b from-[#e4dccb] to-[#b8ac96] border border-[#8e826e] shadow-[0_3px_8px_rgba(0,0,0,0.28),inset_0_1px_2px_rgba(255,255,255,0.85)] flex items-center justify-center cursor-pointer"
        >
          <motion.div
            animate={{ rotate: knobAngle }}
            transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-[#f4efe4] to-[#cfc4b0] shadow-inner relative"
          >
            <div className="absolute left-1/2 top-1 -translate-x-1/2 w-0.5 h-3.5 rounded-full bg-[#3a342c]" />
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => cyclePreset(1)}
          aria-label="Next preset"
          className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center text-[#5e5549] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {isPromptingName ? (
        <form onSubmit={handleSaveSubmit} className="flex gap-1">
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Preset name..."
            maxLength={32}
            autoFocus
            className="flex-1 min-w-0 bg-white/80 border border-[#b5a994] rounded px-2 py-1 text-xs text-[#231f1b] focus:outline-none focus:border-[#d96b38]"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="px-2 py-1 rounded bg-[#2b2621] text-white text-[10px] font-mono-hw cursor-pointer"
          >
            OK
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-1.5 bg-[#f5efe2]/80 border border-[#bfb39d] rounded-lg px-2 py-1">
          <span className="w-2 h-2 rounded-full bg-[#d96b38] shrink-0" />
          <select
            aria-label="Active preset"
            value={activePresetId}
            onChange={(e) => {
              const found = presets.find((p) => p.id === e.target.value);
              if (found) onSelectPreset(found);
            }}
            className="flex-1 min-w-0 bg-transparent text-xs font-medium text-[#231f1b] focus:outline-none cursor-pointer"
          >
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {shareMessage && (
        <p className="text-[10px] font-mono-hw text-[#8f3f19] truncate" title={shareMessage}>
          {shareMessage}
        </p>
      )}
    </div>
  );
}
