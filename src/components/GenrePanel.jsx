export default function GenrePanel({ topGenres, isLoading }) {
  return (
    <div className="rounded-lg border border-neutral-300 bg-white/40 p-3 flex flex-col gap-2 min-h-[220px]">
      <span className="text-[11px] tracking-widest text-neutral-500 font-mono uppercase">
        Genre
      </span>

      <div className="flex-1 flex flex-col justify-center gap-3 px-1">
        {isLoading && (
          <p className="text-xs italic text-neutral-500 text-center">Analyzing track…</p>
        )}

        {!isLoading && topGenres.length === 0 && (
          <p className="text-xs italic text-neutral-500 text-center">
            Upload a track to detect genre
          </p>
        )}

        {!isLoading &&
          topGenres.map(({ genre, confidence }, i) => (
            <div key={genre} className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-neutral-800">
                <span className={i === 0 ? 'font-semibold' : 'font-normal'}>{genre}</span>
                <span className="font-mono text-neutral-500">{confidence.toFixed(1)}%</span>
              </div>
              <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500"
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}