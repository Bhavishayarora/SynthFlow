import React from 'react';

const SEGMENTS = 9;

export default function VUMeter({ level = 0 }) {
  const [peak, setPeak] = React.useState(0);
  const peakRef = React.useRef(0);
  const peakTimeoutRef = React.useRef(null);

  const clamped = Math.max(0, Math.min(1, level * 2.8));
  const activeCount = Math.round(clamped * SEGMENTS);

  React.useEffect(() => {
    if (activeCount >= peakRef.current && activeCount > 0) {
      peakRef.current = activeCount;
      const rafId = requestAnimationFrame(() => setPeak(activeCount));
      if (peakTimeoutRef.current) clearTimeout(peakTimeoutRef.current);
      peakTimeoutRef.current = setTimeout(() => {
        peakRef.current = 0;
        setPeak(0);
      }, 650);
      return () => cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [activeCount]);

  React.useEffect(() => {
    return () => {
      if (peakTimeoutRef.current) clearTimeout(peakTimeoutRef.current);
    };
  }, []);

  return (
    <div
      className="h-14 w-24 rounded-lg bg-[#191816] border border-[#3d3932] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)] px-2 py-1.5 flex flex-col justify-between overflow-hidden"
      aria-label="Live VU meter"
    >
      <div className="flex items-center justify-between text-[8px] leading-none font-mono-hw tracking-widest text-[#8e8577]">
        <span>VU</span>
        <span>dB</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 flex-1 items-end pt-1">
        {[0, 1].map((channel) => (
          <div key={channel} className="flex flex-col-reverse gap-[1.5px] h-full justify-between">
            {Array.from({ length: SEGMENTS }).map((_, idx) => {
              const isLit = idx < activeCount || idx === peak - 1;
              const isRed = idx >= 7;
              const isAmber = idx >= 5 && idx < 7;
              let colorClass = 'bg-[#2a2723]';
              if (isLit) {
                colorClass = isRed
                  ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.85)]'
                  : isAmber
                    ? 'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.7)]'
                    : 'bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.65)]';
              }
              return <div key={idx} className={`h-[2px] w-full rounded-[1px] transition-colors duration-75 ${colorClass}`} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
