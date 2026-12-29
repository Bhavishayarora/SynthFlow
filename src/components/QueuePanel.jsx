import React from 'react';
import { Cloud, FolderOpen, Loader2, Music2 } from 'lucide-react';
import { getDriveDefaults } from '../lib/drive';

function stripExtension(name) {
  return name.replace(/\.[^/.]+$/, '');
}

export default function QueuePanel({
  tracks,
  currentIndex,
  onSelectTrack,
  onLoadDrive,
  isLoadingDrive,
  isDownloadingTrackId,
  driveError,
}) {
  const defaults = React.useMemo(() => getDriveDefaults(), []);
  const [showDriveConfig, setShowDriveConfig] = React.useState(false);
  const [folderId, setFolderId] = React.useState(defaults.folderId);
  const [apiKey, setApiKey] = React.useState(defaults.apiKey);

  const handleLoadClick = () => {
    if (folderId.trim() && apiKey.trim()) {
      onLoadDrive({ folderId: folderId.trim(), apiKey: apiKey.trim() });
      setShowDriveConfig(false);
    } else {
      setShowDriveConfig((v) => !v);
    }
  };

  const handleDriveSubmit = (e) => {
    e.preventDefault();
    onLoadDrive({ folderId: folderId.trim(), apiKey: apiKey.trim() });
    setShowDriveConfig(false);
  };

  return (
    <div className="hw-panel rounded-xl p-3.5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono-hw tracking-[0.18em] text-[#5e5549] font-semibold uppercase">
          QUEUE ({tracks.length})
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowDriveConfig((v) => !v)}
            title="Configure Google Drive Folder & API Key"
            className="p-1 rounded border border-[#bfb39d] bg-[#f5efe2] hover:bg-[#ebe3d3] text-[#5e5549] cursor-pointer"
          >
            <FolderOpen className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleLoadClick}
            disabled={isLoadingDrive}
            className="px-2 py-0.5 rounded bg-[#2b2621] hover:bg-[#3d362f] text-[#f5efe2] text-[9px] font-mono-hw tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            {isLoadingDrive ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
            ) : (
              <Cloud className="w-2.5 h-2.5" />
            )}
            DRIVE
          </button>
        </div>
      </div>

      {showDriveConfig && (
        <form
          onSubmit={handleDriveSubmit}
          className="flex flex-col gap-1.5 p-2 rounded-lg bg-[#f5efe2]/90 border border-[#c5baa4]"
        >
          <input
            type="text"
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            placeholder="Drive Folder URL or ID"
            className="w-full bg-white/80 border border-[#bfb39d] rounded px-2 py-1 text-[11px] text-[#231f1b] focus:outline-none focus:border-[#d96b38]"
          />
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Google Drive API Key"
            className="w-full bg-white/80 border border-[#bfb39d] rounded px-2 py-1 text-[11px] text-[#231f1b] focus:outline-none focus:border-[#d96b38]"
          />
          <button
            type="submit"
            disabled={isLoadingDrive}
            className="w-full py-1 rounded bg-[#d96b38] hover:bg-[#c55d2c] text-white text-[10px] font-mono-hw tracking-wider cursor-pointer"
          >
            LOAD FOLDER
          </button>
        </form>
      )}

      {driveError && (
        <p className="text-[10px] font-mono-hw text-red-700 bg-red-500/10 rounded px-2 py-1">
          {driveError}
        </p>
      )}

      {/* Song List */}
      <div className="max-h-44 overflow-y-auto divide-y divide-[#cfc5b2] border border-[#c5baa4] rounded-lg bg-[#f5efe2]/60">
        {tracks.length === 0 ? (
          <div className="px-3 py-4 text-center text-[11px] text-[#6e6559] italic flex flex-col items-center gap-1">
            <Music2 className="w-4 h-4 opacity-50" />
            <span>Load Drive folder or upload tracks</span>
          </div>
        ) : (
          tracks.map((track, idx) => {
            const isActive = idx === currentIndex;
            const isDownloading = isDownloadingTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#d8cbb5] text-[#1f1b17] font-semibold'
                    : 'hover:bg-[#ebe3d3] text-[#4b433a]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-[#d96b38] shadow-[0_0_6px_rgba(217,107,56,0.8)]'
                        : 'bg-[#bdb19b]'
                    }`}
                  />
                  <span className="text-[10px] font-mono-hw text-[#7a7062] w-4 shrink-0">
                    {(idx + 1).toString().padStart(2, '0')}
                  </span>
                  <span className="truncate">{stripExtension(track.name)}</span>
                </span>

                <span className="shrink-0 flex items-center gap-1">
                  {isDownloading ? (
                    <Loader2 className="w-3 h-3 animate-spin text-[#d96b38]" />
                  ) : (
                    <span className="text-[8px] font-mono-hw uppercase px-1 py-0.5 rounded bg-black/5 text-[#6e6559]">
                      {track.source === 'drive' ? 'DRV' : 'LOC'}
                    </span>
                  )}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
