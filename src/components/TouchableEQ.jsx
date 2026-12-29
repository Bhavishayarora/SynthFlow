import React from 'react';
import { EQ_BANDS } from '../hooks/useAudioAnalyzer';

const MIN_GAIN = -12;
const MAX_GAIN = 12;
const TRACK_HEIGHT = 112;

function freqLabel(freq) {
  return freq >= 1000 ? `${freq / 1000}kHz` : `${freq}Hz`;
}

export default function TouchableEQ({
  energiesRef,
  setBandGain,
  onResetEQ,
  gains,
  isPlaying,
}) {
  const [energies, setEnergies] = React.useState(() => EQ_BANDS.map(() => 0));
  const [dragIndex, setDragIndex] = React.useState(null);

  React.useEffect(() => {
    if (!isPlaying) return;
    let rafId;
    const sync = () => {
      if (energiesRef?.current) {
        setEnergies([...energiesRef.current]);
      }
      rafId = requestAnimationFrame(sync);
    };
    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, energiesRef]);

  const displayedEnergies = isPlaying ? energies : EQ_BANDS.map(() => 0);

  const gainToPixels = (gain) => {
    const pct = (gain - MIN_GAIN) / (MAX_GAIN - MIN_GAIN);
    return pct * TRACK_HEIGHT;
  };

  const handlePointerMove = React.useCallback(
    (e, index) => {
      const col = document.getElementById(`eq-col-${index}`);
      if (!col) return;
      const rect = col.getBoundingClientRect();
      const relY = rect.bottom - e.clientY;
      const pct = Math.max(0, Math.min(1, relY / TRACK_HEIGHT));
      const gain = MIN_GAIN + pct * (MAX_GAIN - MIN_GAIN);
      setBandGain(index, Math.round(gain * 2) / 2);
    },
    [setBandGain]
  );

  React.useEffect(() => {
    if (dragIndex === null) return;
    const onMove = (e) => handlePointerMove(e, dragIndex);
    const onUp = () => setDragIndex(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragIndex, handlePointerMove]);

  return (
    <div className="hw-panel rounded-xl px-4 py-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          VISUAL EQ — YOU CAN TOUCH
        </span>
        <button
          type="button"
          onClick={onResetEQ}
          className="text-[9px] font-mono-hw tracking-wider text-[#6e6559] hover:text-[#231f1b] px-1.5 py-0.5 rounded border border-[#c5baa4] cursor-pointer"
        >
          FLAT 0dB
        </button>
      </div>

      <div className="flex items-center gap-3 pt-1 pb-2">
        {/* dB scale */}
        <div
          className="flex flex-col justify-between text-[9px] font-mono-hw text-[#6e6559] pr-1 select-none"
          style={{ height: TRACK_HEIGHT }}
        >
          <span>+12dB</span>
          <span>0dB</span>
          <span>-12dB</span>
        </div>

        {/* 8 Faders */}
        <div className="flex-1 grid grid-cols-8 gap-2">
          {EQ_BANDS.map((freq, i) => {
            const gainPx = gainToPixels(gains[i]);
            const zeroPx = gainToPixels(0);
            const liveLevel = Math.min(1, (displayedEnergies[i] || 0) * 0.018);
            const livePx = liveLevel * TRACK_HEIGHT;

            return (
              <div key={freq} className="flex flex-col items-center gap-2">
                <div
                  id={`eq-col-${i}`}
                  role="slider"
                  tabIndex={0}
                  aria-label={`${freqLabel(freq)} EQ band`}
                  aria-valuemin={MIN_GAIN}
                  aria-valuemax={MAX_GAIN}
                  aria-valuenow={gains[i]}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setBandGain(i, gains[i] + 1);
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setBandGain(i, gains[i] - 1);
                    }
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDragIndex(i);
                    handlePointerMove(e, i);
                  }}
                  className="relative w-8 flex items-center justify-center cursor-ns-resize touch-none select-none focus-visible:outline-2 focus-visible:outline-[#d96b38] rounded"
                  style={{ height: TRACK_HEIGHT }}
                >
                  {/* 0dB tick */}
                  <div
                    className="absolute inset-x-1 h-px bg-[#9f9380]"
                    style={{ bottom: zeroPx }}
                  />

                  {/* Recessed fader slot */}
                  <div className="w-1.5 h-full rounded-full bg-[#24201c] shadow-[inset_0_1px_3px_rgba(0,0,0,0.85)] relative overflow-hidden">
                    {/* Live FFT band energy glow inside slot */}
                    <div
                      className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#d96b38] to-[#f7b267] transition-[height] duration-75"
                      style={{ height: livePx }}
                    />
                  </div>

                  {/* Tactile fader cap */}
                  <div
                    className={`absolute w-6 h-3.5 -mb-[7px] rounded-[3px] border border-[#5e5446] bg-gradient-to-b from-[#faf6ed] to-[#cfc3ae] shadow-[0_2px_4px_rgba(0,0,0,0.35)] flex items-center justify-center transition-transform ${
                      dragIndex === i ? 'scale-110 ring-1 ring-[#d96b38]' : ''
                    }`}
                    style={{ bottom: gainPx }}
                  >
                    <div className="w-4 h-[2px] rounded-full bg-[#d96b38]" />
                  </div>
                </div>

                <div className="text-center leading-tight">
                  <div className="text-[10px] font-mono-hw text-[#3d362e]">
                    {freqLabel(freq)}
                  </div>
                  <div className="text-[9px] font-mono-hw text-[#7a7062]">
                    {gains[i] > 0 ? `+${gains[i].toFixed(0)}` : gains[i].toFixed(0)}dB
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
