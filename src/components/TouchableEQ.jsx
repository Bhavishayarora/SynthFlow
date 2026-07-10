import React from 'react'
import {EQ_BANDS} from '../hooks/useAudioAnalyzer'

const MIN_GAIN=-20
const MAX_GAIN=20
const BAR_HEIGHT=320

function freqLabel(freq){
    return freq>=1000?`${freq/1000}k`:`${freq}`
}

function bandRange(freq){
    return [freq*0.8,freq*1.2]
}

export default function TouchableEQ({analyze,getBandMagnitude,setBandGain,gains,isPlaying}){
    const containerRef=React.useRef(null)
    const animationRef=React.useRef(null)
    const [energies,setEnergies]=React.useState(EQ_BANDS.map(()=>0))
    const [dragIndex,setDragIndex]=React.useState(null)

    React.useEffect(() => {
    function loop() {
      animationRef.current = requestAnimationFrame(loop);
      const result = analyze();
      if (result) {
        const { magnitudes, sampleRate } = result;
        const nextEnergies = EQ_BANDS.map((freq) => {
          const [lo, hi] = bandRange(freq);
          return getBandMagnitude(magnitudes, lo, hi, sampleRate);
        });
        setEnergies(nextEnergies);
      }
    }
    if (isPlaying) {
      loop();
    }
    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying, analyze, getBandMagnitude]);

  const gainToPixels = (gain) => {
    const pct = (gain - MIN_GAIN) / (MAX_GAIN - MIN_GAIN);
    return pct * BAR_HEIGHT;
  };
    const handlePointerMove = React.useCallback((e, index) => {
        const col = document.getElementById(`eq-col-${index}`);
        if (!col) {
            return;
        }
        const rect = col.getBoundingClientRect();
        const relY = rect.bottom - e.clientY; // distance from bottom
        const pct = Math.max(0, Math.min(1, relY / BAR_HEIGHT));
        const gain = MIN_GAIN + pct * (MAX_GAIN - MIN_GAIN);
        setBandGain(index, gain);
        },
        [setBandGain]
    )

    React.useEffect(() => {
    if (dragIndex === null) {
        return;
    }

    const onMove = (e) => handlePointerMove(e, dragIndex)
    const onUp = () => setDragIndex(null)

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    };
  }, [dragIndex, handlePointerMove])
    const normalizeEnergy=(mag)=>Math.min(255,mag*4)

 return (
    <div ref={containerRef} className="flex justify-center gap-4 rounded-lg bg-neutral-900 px-6 pt-10 pb-3">
      {EQ_BANDS.map((freq, i) => {
        const gainPx = gainToPixels(gains[i]);
        const zeroPx = gainToPixels(0);
        const normEnergy = normalizeEnergy(energies[i]);
        const energyPx = (normEnergy / 255) * (BAR_HEIGHT / 2);
        const isBoost = gains[i] >= 0;

        return (
          <div
            key={freq}
            id={`eq-col-${i}`}
            className="relative w-11 cursor-ns-resize touch-none select-none"
            style={{ height: BAR_HEIGHT }}
            onPointerDown={(e) => {
              e.preventDefault()
              setDragIndex(i)
              handlePointerMove(e, i)
            }}
          >
            <div className="absolute inset-x-0 h-px bg-white/15" style={{ bottom: zeroPx }} />

            <div
              className="absolute inset-x-1.5 rounded-md bg-linear-to-b from-teal-300 to-teal-500 blur-[2px]"
              style={{
                bottom: isBoost ? zeroPx : Math.max(0, gainPx - energyPx),
                height: energyPx,
                opacity: 0.35 + (normEnergy / 255) * 0.5,
              }}
            />

            <div
              className={`absolute inset-x-2.5 rounded-md transition-[filter] duration-100 ${
                isBoost ? 'bg-linear-to-b from-purple-400 to-purple-700' : 'bg-linear-to-b from-red-400 to-red-800'
              } ${dragIndex === i ? 'brightness-125' : ''}`}
              style={{
                height: Math.abs(gainPx - zeroPx),
                bottom: Math.min(gainPx, zeroPx),
              }}
            />

            <div
              className="absolute -inset-x-0.5 h-1.5 -mb-0.75 rounded bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
              style={{ bottom: gainPx }}
            />

            <div className="absolute -bottom-6 inset-x-0 text-center text-[11px] text-neutral-400">
              {freqLabel(freq)}
            </div>
            <div className="absolute -top-5 inset-x-0 text-center text-[10px] text-neutral-300">
              {gains[i] > 0 ? '+' : ''}
              {gains[i].toFixed(1)}
            </div>
          </div>
        );
      })}
    </div>
  );
}