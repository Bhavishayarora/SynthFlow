import React from 'react';

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;

export default function VolumeKnob({ volume, onChange }) {
  const [isDragging, setIsDragging] = React.useState(false);
  const dragStartRef = React.useRef({ y: 0, volume: 0 });

  const angle = MIN_ANGLE + volume * (MAX_ANGLE - MIN_ANGLE);

  const handlePointerDown = React.useCallback(
    (e) => {
      setIsDragging(true);
      dragStartRef.current = { y: e.clientY, volume };
    },
    [volume]
  );

  React.useEffect(() => {
    if (!isDragging) return;
    const onMove = (e) => {
      const deltaY = dragStartRef.current.y - e.clientY;
      const deltaVolume = deltaY / 150;
      const next = Math.max(0, Math.min(1, dragStartRef.current.volume + deltaVolume));
      onChange(next);
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDragging, onChange]);

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <span className="text-[10px] tracking-[0.18em] text-[#5e5549] font-mono-hw font-semibold">
        VOLUME
      </span>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Master Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(volume * 100)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault();
            onChange(Math.min(1, volume + 0.05));
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault();
            onChange(Math.max(0, volume - 0.05));
          }
        }}
        className="relative w-14 h-14 rounded-full bg-gradient-to-b from-[#ebe3d3] to-[#b5a992] border border-[#7c705e] shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_7px_rgba(0,0,0,0.3)] cursor-ns-resize focus-visible:outline-2 focus-visible:outline-[#d96b38]"
        onPointerDown={handlePointerDown}
      >
        <div
          className="absolute left-1/2 top-1/2 w-0.5 h-5 bg-[#d96b38] origin-bottom rounded-full"
          style={{
            transform: `translate(-50%, -100%) rotate(${angle}deg)`,
          }}
        />
        <div className="absolute inset-2.5 rounded-full bg-gradient-to-b from-[#f5efe4] to-[#cfc4b0] shadow-inner" />
      </div>

      <div className="flex justify-between w-14 text-[8px] text-[#6e6559] font-mono-hw">
        <span>MIN</span>
        <span>MAX</span>
      </div>
    </div>
  );
}
