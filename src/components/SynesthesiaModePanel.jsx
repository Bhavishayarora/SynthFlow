import { SYNESTHESIA_MODES } from '../lib/synthConfig';

export default function SynesthesiaModePanel({ mode, onChange }) {
  return (
    <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2.5">
      <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
        SYNESTHESIA MODE
      </span>

      <div className="flex flex-col divide-y divide-[#cfc5b2] border border-[#c5baa4] rounded-lg overflow-hidden bg-[#f5efe2]/60">
        {SYNESTHESIA_MODES.map((item) => {
          const isSelected = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#d8cbb5] text-[#1f1b17] font-semibold'
                  : 'hover:bg-[#ebe3d3] text-[#4b433a]'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full border ${
                  isSelected
                    ? 'border-[#b94f22] bg-[#d96b38] shadow-[0_0_6px_rgba(217,107,56,0.75)]'
                    : 'border-[#9e9280] bg-[#cec3ae]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
