import { PALETTES } from '../lib/synthConfig';

export default function PalettePanel({ paletteId, onChange }) {
  return (
    <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          PALETTE
        </span>
        <span className="text-[10px] font-mono-hw text-[#7a7062]">
          {PALETTES.find((p) => p.id === paletteId)?.name}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {PALETTES.map((palette) => {
          const isSelected = palette.id === paletteId;
          return (
            <button
              key={palette.id}
              type="button"
              onClick={() => onChange(palette.id)}
              title={palette.name}
              aria-label={`Select ${palette.name} palette`}
              aria-pressed={isSelected}
              className={`h-8 rounded-md border transition-transform cursor-pointer ${
                isSelected
                  ? 'border-[#231f1b] ring-2 ring-[#d96b38] ring-offset-1 ring-offset-[#ece5d5] scale-105'
                  : 'border-[#8f8371] hover:scale-105'
              }`}
              style={{
                background: `linear-gradient(135deg, ${palette.colors[0]} 0%, ${palette.colors[1]} 55%, ${palette.colors[2]} 100%)`,
                boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.45), 0 1px 2px rgba(0,0,0,0.2)',
              }}
            />
          );
        })}
      </div>

      {/* Decorative hardware speaker grille */}
      <div className="mt-1 pt-2 flex flex-col gap-1.5 opacity-60">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-1 rounded-full bg-gradient-to-b from-[#988e7c] to-[#cfc5b2] shadow-inner"
          />
        ))}
      </div>
    </div>
  );
}
