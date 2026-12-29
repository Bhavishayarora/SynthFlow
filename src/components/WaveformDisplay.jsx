import React from 'react';

export default function WaveformDisplay({ peaks, currentTime, duration, onSeek, isMicActive }) {
  const canvasRef = React.useRef(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const mid = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Subtle center baseline
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, mid, width, 1);

    if (!peaks || peaks.length === 0) {
      return;
    }

    const barWidth = width / peaks.length;
    const playedRatio = duration > 0 ? currentTime / duration : 0;
    const playedIndex = Math.floor(playedRatio * peaks.length);

    peaks.forEach(([min, max], i) => {
      const x = i * barWidth;
      const barHeight = Math.max(2, (max - min) * mid * 0.92);
      ctx.fillStyle = i < playedIndex ? '#e8724a' : '#d8cfc0';
      ctx.fillRect(x, mid - barHeight / 2, Math.max(1, barWidth - 1.2), barHeight);
    });

    if (duration > 0) {
      ctx.fillStyle = '#e8724a';
      ctx.fillRect(playedIndex * barWidth, 0, 2, height);
    }
  }, [peaks, currentTime, duration]);

  const handleClick = (e) => {
    if (!onSeek || !duration || isMicActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  return (
    <div className="rounded-xl bg-[#181715] border border-[#3a3630] shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)] p-3">
      <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] text-[#a39a8c] uppercase">
        <span>WAVEFORM</span>
        {isMicActive ? (
          <span className="text-orange-400">LIVE INPUT MONITOR</span>
        ) : duration > 0 ? (
          <span>CLICK TO SEEK</span>
        ) : (
          <span>STANDBY</span>
        )}
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={900}
          height={110}
          onClick={handleClick}
          className={`w-full h-[96px] block ${duration > 0 && !isMicActive ? 'cursor-pointer' : ''}`}
        />
        {!peaks && !isMicActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-xs font-mono tracking-wider text-neutral-500">
              LOAD AUDIO FILE OR ENGAGE LIVE MIC
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
