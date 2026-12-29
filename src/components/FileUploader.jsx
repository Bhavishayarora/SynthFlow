import React from 'react';
import { Upload } from 'lucide-react';

export default function FileUploader({ onFileSelect, compact = false }) {
  const inputRef = React.useRef(null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect({ url: URL.createObjectURL(file), file });
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`inline-flex items-center gap-2 rounded-lg border border-[#b84f22] bg-[#d96b38] hover:bg-[#c55d2c] text-white font-mono-hw tracking-wider transition-colors cursor-pointer shadow-sm ${
          compact ? 'px-2.5 py-1.5 text-[10px]' : 'px-4 py-2 text-xs'
        }`}
      >
        <Upload className="w-3.5 h-3.5" />
        {compact ? 'LOAD TRACK' : 'LOAD AUDIO FILE'}
      </button>
    </div>
  );
}
