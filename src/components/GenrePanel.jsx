import React from 'react';
import { motion } from 'framer-motion';

const DISPLAY_GENRES = ['Electronic', 'Lo-Fi', 'Ambient', 'HipHop', 'Rock', 'Cinematic'];

export default function GenrePanel({
  activeGenre,
  onSelectGenre,
  topGenres,
  isLoading,
  isAutoGenre,
  onToggleAuto,
  error,
}) {
  const genresToShow = React.useMemo(() => {
    const list = [...DISPLAY_GENRES];
    const detectedTop = topGenres?.[0]?.genre;
    if (detectedTop && !list.includes(detectedTop)) {
      list[list.length - 1] = detectedTop;
    }
    return list;
  }, [topGenres]);

  const activeIndex = Math.max(0, genresToShow.indexOf(activeGenre));
  const dialAngle = -110 + (activeIndex / Math.max(1, genresToShow.length - 1)) * 220;

  const confidenceMap = React.useMemo(() => {
    const map = {};
    for (const item of topGenres || []) {
      map[item.genre] = item.confidence;
    }
    return map;
  }, [topGenres]);

  return (
    <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          GENRE
        </span>
        <button
          type="button"
          onClick={onToggleAuto}
          className={`px-1.5 py-0.5 rounded text-[9px] font-mono-hw tracking-wider border transition-colors cursor-pointer ${
            isAutoGenre
              ? 'bg-[#d96b38]/15 border-[#d96b38] text-[#a94c22]'
              : 'bg-black/5 border-[#bfb39d] text-[#6e6559]'
          }`}
          title="Toggle YAMNet AI auto-detection vs manual genre lock"
        >
          {isLoading ? 'ANALYZING…' : isAutoGenre ? 'AI AUTO' : 'MANUAL'}
        </button>
      </div>

      {/* Rotary Genre Dial */}
      <div className="flex flex-col items-center py-1">
        <div className="relative w-14 h-14 rounded-full bg-gradient-to-b from-[#3b3630] to-[#1e1b18] border-2 border-[#756b5d] shadow-[0_4px_10px_rgba(0,0,0,0.35),inset_0_1px_2px_rgba(255,255,255,0.2)] flex items-center justify-center">
          {/* Tick marks */}
          {genresToShow.map((g, i) => {
            const tickAngle = -110 + (i / Math.max(1, genresToShow.length - 1)) * 220;
            return (
              <div
                key={g}
                className="absolute inset-0 pointer-events-none"
                style={{ transform: `rotate(${tickAngle}deg)` }}
              >
                <div
                  className={`mx-auto w-0.5 h-1.5 -mt-2 rounded-full ${
                    g === activeGenre ? 'bg-[#d96b38]' : 'bg-[#8d8271]'
                  }`}
                />
              </div>
            );
          })}
          <motion.div
            animate={{ rotate: dialAngle }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-[#2f2b26] to-[#191714] border border-[#524b42] relative"
          >
            <div className="absolute left-1/2 top-1 -translate-x-1/2 w-0.5 h-3.5 rounded-full bg-[#e67e4d]" />
          </motion.div>
        </div>
      </div>

      {/* Genre Selector Buttons */}
      <div className="flex flex-col divide-y divide-[#cfc5b2] border border-[#c5baa4] rounded-lg overflow-hidden bg-[#f5efe2]/60">
        {genresToShow.map((genre) => {
          const isSelected = genre === activeGenre;
          const conf = confidenceMap[genre];
          return (
            <button
              key={genre}
              type="button"
              onClick={() => onSelectGenre(genre)}
              className={`flex items-center justify-between px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#d8cbb5] text-[#1f1b17] font-semibold'
                  : 'hover:bg-[#ebe3d3] text-[#4b433a]'
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full border flex items-center justify-center ${
                    isSelected
                      ? 'border-[#b94f22] bg-[#d96b38] shadow-[0_0_6px_rgba(217,107,56,0.75)]'
                      : 'border-[#9e9280] bg-[#cec3ae]'
                  }`}
                />
                <span>{genre}</span>
              </span>
              {typeof conf === 'number' && conf > 0.5 && (
                <span className="text-[10px] font-mono-hw text-[#6e6559]">
                  {conf.toFixed(0)}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p className="text-[10px] font-mono-hw text-amber-800 bg-amber-500/10 rounded px-2 py-1">
          {error} — manual mode active
        </p>
      )}
    </div>
  );
}
