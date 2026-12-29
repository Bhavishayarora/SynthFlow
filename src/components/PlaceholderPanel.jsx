export default function PlaceholderPanel({ label, className = '', children }) {
  return (
    <div
      className={`rounded-lg border border-dashed border-neutral-600 bg-neutral-900/40 p-3 flex flex-col gap-2 ${className}`}
    >
      <span className="text-[11px] tracking-widest text-neutral-500 font-mono uppercase">
        {label}
      </span>
      {children ? (
        children
      ) : (
        <div className="flex-1 flex items-center justify-center text-neutral-700 text-xs italic min-15">
          coming soon
        </div>
      )}
    </div>
  );
}