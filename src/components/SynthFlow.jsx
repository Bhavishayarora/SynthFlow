import React from 'react';
import { Mic, MicOff, Play, Pause, SkipBack, SkipForward } from 'lucide-react';
import FileUploader from './FileUploader';
import WaveformDisplay from './WaveformDisplay';
import TouchableEQ from './TouchableEQ';
import VolumeKnob from './VolumeKnob';
import GenrePanel from './GenrePanel';
import SynesthesiaModePanel from './SynesthesiaModePanel';
import PalettePanel from './PalettePanel';
import RightControlsPanel from './RightControlsPanel';
import PresetsPanel from './PresetsPanel';
import SynesthesiaVisuals from './SynesthesiaVisuals';
import VUMeter from './VUMeter';
import QueuePanel from './QueuePanel';
import { useGenreClassifier } from '../hooks/useGenreClassifier';
import { useWaveformPeaks } from '../hooks/useWaveformPeaks';
import { useAudioAnalyzer, EQ_BANDS } from '../hooks/useAudioAnalyzer';
import { useFFTAnalyzer } from '../hooks/useFFTAnalyzer';
import { useQueue } from '../hooks/useQueue';
import { listDriveSongs, downloadDriveSong, getDriveDefaults } from '../lib/drive';
import {
  BUILT_IN_PRESETS,
  DEFAULT_EFFECTS,
  DEFAULT_OUTPUT,
  DEFAULT_REACTIVITY,
  DEFAULT_VISUAL_CONTROLS,
} from '../lib/synthConfig';

const LOCAL_PRESETS_KEY = 'synthflow_custom_presets_v1';

export default function SynthFlow() {
  const audioRef = React.useRef(null);
  const bandEnergiesRef = React.useRef(EQ_BANDS.map(() => 0));
  const shouldAutoPlayRef = React.useRef(false);
  const driveCredsRef = React.useRef(getDriveDefaults());

  const [audioSrc, setAudioSrc] = React.useState(null);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [fileName, setFileName] = React.useState('');
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [volume, setVolume] = React.useState(0.75);
  const [vuLevel, setVuLevel] = React.useState(0);
  const [isLoadingDrive, setIsLoadingDrive] = React.useState(false);
  const [isDownloadingTrackId, setIsDownloadingTrackId] = React.useState(null);
  const [driveError, setDriveError] = React.useState(null);

  // Synesthesia & hardware control state
  const [manualGenre, setManualGenre] = React.useState('Electronic');
  const [isAutoGenre, setIsAutoGenre] = React.useState(true);
  const [mode, setMode] = React.useState('Flow');
  const [paletteId, setPaletteId] = React.useState('sunset');
  const [visualControls, setVisualControls] = React.useState(DEFAULT_VISUAL_CONTROLS);
  const [reactivity, setReactivity] = React.useState(DEFAULT_REACTIVITY);
  const [effects, setEffects] = React.useState(DEFAULT_EFFECTS);
  const [output, setOutput] = React.useState(DEFAULT_OUTPUT);

  // Presets & sharing state
  const [presets, setPresets] = React.useState(BUILT_IN_PRESETS);
  const [activePresetId, setActivePresetId] = React.useState(BUILT_IN_PRESETS[0].id);
  const [isSavingPreset, setIsSavingPreset] = React.useState(false);
  const [shareMessage, setShareMessage] = React.useState('');

  const { peaks, duration, decodeFile } = useWaveformPeaks();
  const {
    initAudio,
    startMicInput,
    stopMicInput,
    isMicActive,
    micError,
    setBandGain,
    applyEQGains,
    gains,
    audioCtxRef,
    analyserRef,
  } = useAudioAnalyzer();
  const { analyze } = useFFTAnalyzer(audioCtxRef, analyserRef);
  const { classify, topGenres, isLoading: isClassifying, error: genreError } = useGenreClassifier();
  const {
    tracks,
    currentIndex,
    hasNext,
    hasPrev,
    setQueue,
    addLocalTrack,
    selectTrack,
    nextTrack,
    prevTrack,
    updateTrackData,
  } = useQueue();

  const activeGenre = isAutoGenre && topGenres?.[0]?.genre ? topGenres[0].genre : manualGenre;

  const applyPresetConfig = React.useCallback(
    (config) => {
      if (!config) return;
      if (Array.isArray(config.eqGains)) applyEQGains(config.eqGains);
      if (config.mode) setMode(config.mode);
      if (config.paletteId) setPaletteId(config.paletteId);
      if (config.visualControls) setVisualControls(config.visualControls);
      if (config.reactivity) setReactivity(config.reactivity);
      if (config.effects) setEffects(config.effects);
      if (config.output) setOutput(config.output);
      if (config.genre) {
        setManualGenre(config.genre);
      }
    },
    [applyEQGains]
  );

  // Load presets from backend + check ?preset=<id> URL param
  React.useEffect(() => {
    let cancelled = false;
    async function loadInitialPresets() {
      let localCustom = [];
      try {
        const raw = localStorage.getItem(LOCAL_PRESETS_KEY);
        if (raw) localCustom = JSON.parse(raw);
      } catch {
        localCustom = [];
      }

      let serverPresets = [];
      try {
        const res = await fetch('/api/presets');
        if (res.ok) {
          const data = await res.json();
          serverPresets = data.presets || [];
        }
      } catch {
        // Backend offline; local presets still work
      }

      if (!cancelled) {
        const merged = [...BUILT_IN_PRESETS, ...serverPresets, ...localCustom].filter(
          (item, index, arr) => arr.findIndex((x) => x.id === item.id) === index
        );
        setPresets(merged);
      }

      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get('preset');
      if (sharedId && !cancelled) {
        try {
          const res = await fetch(`/api/presets/${encodeURIComponent(sharedId)}`);
          if (res.ok) {
            const shared = await res.json();
            if (!cancelled && shared?.config) {
              setPresets((prev) =>
                prev.some((p) => p.id === shared.id) ? prev : [...prev, shared]
              );
              setActivePresetId(shared.id);
              applyPresetConfig(shared.config);
            }
          }
        } catch {
          // ignore if server unavailable
        }
      }
    }

    loadInitialPresets();
    return () => {
      cancelled = true;
    };
  }, [applyPresetConfig]);

  const activateTrack = React.useCallback(
    async (track, { autoPlay = true } = {}) => {
      if (!track) return;
      if (isMicActive) stopMicInput();

      let resolvedFile = track.file;
      let resolvedUrl = track.url;

      if (track.source === 'drive' && (!resolvedUrl || !resolvedFile)) {
        setIsDownloadingTrackId(track.id);
        setDriveError(null);
        try {
          const downloaded = await downloadDriveSong(track.id, {
            apiKey: driveCredsRef.current.apiKey,
            fileName: track.name,
            mimeType: track.mimeType,
          });
          resolvedFile = downloaded.file;
          resolvedUrl = downloaded.url;
          updateTrackData(track.id, { file: resolvedFile, url: resolvedUrl });
        } catch (err) {
          setDriveError(err?.message || 'Failed to download track');
          setIsDownloadingTrackId(null);
          return;
        } finally {
          setIsDownloadingTrackId(null);
        }
      }

      shouldAutoPlayRef.current = autoPlay;
      setAudioSrc(resolvedUrl);
      setFileName(track.name);
      setCurrentTime(0);
      setIsPlaying(false);
      if (resolvedFile) {
        decodeFile(resolvedFile);
        classify(resolvedFile);
      }
    },
    [isMicActive, stopMicInput, updateTrackData, decodeFile, classify]
  );

  const handleLoadDrive = React.useCallback(
    async ({ folderId, apiKey }) => {
      driveCredsRef.current = { folderId, apiKey };
      setIsLoadingDrive(true);
      setDriveError(null);
      try {
        const driveTracks = await listDriveSongs({ folderId, apiKey });
        if (driveTracks.length === 0) {
          setDriveError('No audio files found in this Drive folder');
          setQueue([]);
          return;
        }
        setQueue(driveTracks, 0);
        await activateTrack(driveTracks[0], { autoPlay: false });
      } catch (err) {
        setDriveError(err?.message || 'Failed to list Drive folder');
      } finally {
        setIsLoadingDrive(false);
      }
    },
    [setQueue, activateTrack]
  );

  const handleSelectTrack = React.useCallback(
    (index) => {
      const track = selectTrack(index);
      if (track) activateTrack(track, { autoPlay: true });
    },
    [selectTrack, activateTrack]
  );

  const handleNextTrack = React.useCallback(() => {
    const next = nextTrack();
    if (next) activateTrack(next, { autoPlay: true });
  }, [nextTrack, activateTrack]);

  const handlePrevTrack = React.useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prev = prevTrack();
    if (prev) activateTrack(prev, { autoPlay: true });
  }, [prevTrack, activateTrack]);

  const handleFileSelect = ({ url, file }) => {
    const track = addLocalTrack({ file, url });
    activateTrack(track, { autoPlay: true });
  };

  const handlePlay = () => {
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    setIsPlaying(true);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  };

  const handleSeek = (nextTime) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const toggleMic = async () => {
    if (isMicActive) {
      stopMicInput();
    } else {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
      await startMicInput();
    }
  };

  const onEndedRef = React.useRef(null);
  React.useEffect(() => {
    onEndedRef.current = () => {
      setIsPlaying(false);
      if (hasNext) {
        handleNextTrack();
      }
    };
  }, [hasNext, handleNextTrack]);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => onEndedRef.current?.();
    const onCanPlay = () => {
      if (shouldAutoPlayRef.current) {
        shouldAutoPlayRef.current = false;
        if (audioCtxRef.current?.state === 'suspended') {
          audioCtxRef.current.resume();
        }
        audio.play().catch(() => {});
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('canplay', onCanPlay);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('canplay', onCanPlay);
    };
  }, [audioSrc, audioCtxRef]);

  React.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  React.useEffect(() => {
    if (audioSrc && audioRef.current) {
      initAudio(audioRef.current);
    }
  }, [audioSrc, initAudio]);

  const currentConfig = React.useMemo(
    () => ({
      eqGains: gains,
      mode,
      paletteId,
      visualControls,
      reactivity,
      effects,
      output,
      genre: activeGenre,
    }),
    [gains, mode, paletteId, visualControls, reactivity, effects, output, activeGenre]
  );

  const handleSavePreset = async (name) => {
    setIsSavingPreset(true);
    try {
      const res = await fetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, config: currentConfig }),
      });

      let saved;
      if (res.ok) {
        saved = await res.json();
      } else {
        throw new Error('Server error');
      }

      setPresets((prev) => [...prev, saved]);
      setActivePresetId(saved.id);
      return saved;
    } catch {
      const fallback = {
        id: `local-${Date.now().toString(36)}`,
        name,
        config: currentConfig,
      };
      setPresets((prev) => {
        const next = [...prev, fallback];
        try {
          const customOnly = next.filter((p) => !p.builtin);
          localStorage.setItem(LOCAL_PRESETS_KEY, JSON.stringify(customOnly));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
      setActivePresetId(fallback.id);
      return fallback;
    } finally {
      setIsSavingPreset(false);
    }
  };

  const handleSharePreset = async () => {
    setIsSavingPreset(true);
    try {
      const res = await fetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${activeGenre} • ${mode}`,
          config: currentConfig,
        }),
      });
      if (!res.ok) throw new Error('Share failed');
      const saved = await res.json();
      setPresets((prev) => [...prev, saved]);
      setActivePresetId(saved.id);

      const url = new URL(window.location.href);
      url.searchParams.set('preset', saved.id);
      window.history.replaceState({}, '', url.toString());

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.toString());
      }
      setShareMessage(`Copied ?preset=${saved.id}`);
      setTimeout(() => setShareMessage(''), 3500);
    } catch {
      setShareMessage('Start server for URL sharing');
      setTimeout(() => setShareMessage(''), 3500);
    } finally {
      setIsSavingPreset(false);
    }
  };

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    applyPresetConfig(preset.config);
  };

  const formatTime = (t) => {
    if (!t || Number.isNaN(t)) return '00:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const activeEngine = isPlaying || isMicActive;

  return (
    <div className="hw-chassis w-full max-w-[1560px] mx-auto rounded-2xl border border-[#b8ad98] p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[235px_1fr_245px] gap-4">
      {/* TOP BAR */}
      <header className="lg:col-span-3 flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#ccc1ab]">
        {/* Brand & Hardware Grille */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex flex-col gap-1 w-9 opacity-65">
            <div className="h-1 rounded-full bg-[#7c7262]" />
            <div className="h-1 rounded-full bg-[#7c7262]" />
            <div className="h-1 rounded-full bg-[#7c7262]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display italic text-2xl sm:text-3xl leading-none text-[#1e1a16]">
                Synth Flow
              </h1>
              <span
                className={`w-2.5 h-2.5 rounded-full border border-[#8e441e] transition-colors ${
                  activeEngine
                    ? 'bg-[#e86e35] shadow-[0_0_8px_rgba(232,110,53,0.9)]'
                    : 'bg-[#8f8472]'
                }`}
                title={activeEngine ? 'Audio engine active' : 'Standby'}
              />
            </div>
            <p className="text-[9px] font-mono-hw tracking-[0.2em] text-[#a35329] mt-0.5 uppercase">
              VISUAL EQ YOU CAN TOUCH
            </p>
          </div>
        </div>

        {/* Center Deck: Transport + File + Mic + VU */}
        <div className="flex-1 min-w-[280px] hw-panel rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {!audioSrc ? (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <div className="flex items-center gap-3">
                <FileUploader onFileSelect={handleFileSelect} />
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-mono-hw tracking-wider cursor-pointer transition-colors ${
                    isMicActive
                      ? 'bg-red-600 border-red-700 text-white'
                      : 'bg-[#f5efe2] border-[#b5a994] text-[#3a342c] hover:bg-[#ebe3d3]'
                  }`}
                >
                  {isMicActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  {isMicActive ? 'STOP MIC' : 'LIVE MIC'}
                </button>
              </div>
              {micError && (
                <span className="text-[10px] font-mono-hw text-red-700">{micError}</span>
              )}
              <VUMeter level={vuLevel} />
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 w-full">
              <div className="min-w-0 flex-1 basis-[160px]">
                <p className="text-[9px] tracking-[0.18em] text-[#c25927] font-mono-hw uppercase">
                  {isMicActive ? 'LIVE INPUT' : 'NOW PLAYING'}
                </p>
                <p className="text-xs font-semibold text-[#1f1b17] truncate">
                  {isMicActive ? 'Microphone Stream' : fileName}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevTrack}
                  disabled={!hasPrev && currentTime <= 3}
                  aria-label="Previous track"
                  className="w-8 h-8 rounded-full bg-[#e3dac7] border border-[#b5a994] flex items-center justify-center text-[#3a342c] hover:bg-[#d8ceb8] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-10 h-10 rounded-full bg-[#24201c] hover:bg-[#38312b] text-[#f5efe2] flex items-center justify-center shadow-md cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNextTrack}
                  disabled={!hasNext}
                  aria-label="Next track"
                  className="w-8 h-8 rounded-full bg-[#e3dac7] border border-[#b5a994] flex items-center justify-center text-[#3a342c] hover:bg-[#d8ceb8] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 min-w-[140px] flex items-center gap-2 text-[10px] text-[#5c5347] font-mono-hw">
                <span>{formatTime(currentTime)}</span>
                <div
                  onClick={(e) => {
                    if (!duration) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    handleSeek(pct * duration);
                  }}
                  className="flex-1 h-1.5 bg-[#cfc4b0] rounded-full overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full bg-[#d96b38]"
                    style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                  />
                </div>
                <span>{formatTime(duration)}</span>
              </div>

              <div className="flex items-center gap-2">
                <FileUploader onFileSelect={handleFileSelect} compact />
                <button
                  type="button"
                  onClick={toggleMic}
                  title="Toggle live microphone input"
                  className={`p-2 rounded-lg border cursor-pointer ${
                    isMicActive
                      ? 'bg-red-600 border-red-700 text-white'
                      : 'bg-[#f5efe2] border-[#b5a994] text-[#3a342c]'
                  }`}
                >
                  {isMicActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
                <VUMeter level={vuLevel} />
              </div>

              <audio ref={audioRef} src={audioSrc} onPlay={handlePlay} className="hidden" />
            </div>
          )}
        </div>

        {/* Master Volume Knob */}
        <div className="shrink-0">
          <VolumeKnob volume={volume} onChange={setVolume} />
        </div>
      </header>

      {/* LEFT COLUMN */}
      <aside className="flex flex-col gap-3">
        <GenrePanel
          activeGenre={activeGenre}
          onSelectGenre={(g) => {
            setIsAutoGenre(false);
            setManualGenre(g);
          }}
          topGenres={topGenres}
          isLoading={isClassifying}
          isAutoGenre={isAutoGenre}
          onToggleAuto={() => setIsAutoGenre((v) => !v)}
          error={genreError}
        />
        <QueuePanel
          tracks={tracks}
          currentIndex={currentIndex}
          onSelectTrack={handleSelectTrack}
          onLoadDrive={handleLoadDrive}
          isLoadingDrive={isLoadingDrive}
          isDownloadingTrackId={isDownloadingTrackId}
          driveError={driveError}
        />
        <SynesthesiaModePanel mode={mode} onChange={setMode} />
        <PalettePanel paletteId={paletteId} onChange={setPaletteId} />
      </aside>

      {/* CENTER COLUMN */}
      <main className="flex flex-col gap-3 min-w-0">
        <WaveformDisplay
          peaks={peaks}
          currentTime={currentTime}
          duration={duration}
          onSeek={handleSeek}
          isMicActive={isMicActive}
        />

        <SynesthesiaVisuals
          analyze={analyze}
          isPlaying={activeEngine}
          activeGenre={activeGenre}
          mode={mode}
          paletteId={paletteId}
          visualControls={visualControls}
          reactivity={reactivity}
          effects={effects}
          output={output}
          gains={gains}
          bandEnergiesRef={bandEnergiesRef}
          onVuLevel={setVuLevel}
        />

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_215px] gap-3">
          <TouchableEQ
            energiesRef={bandEnergiesRef}
            setBandGain={setBandGain}
            onResetEQ={() => applyEQGains(EQ_BANDS.map(() => 0))}
            gains={gains}
            isPlaying={activeEngine}
          />
          <PresetsPanel
            presets={presets}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onSavePreset={handleSavePreset}
            onSharePreset={handleSharePreset}
            isSaving={isSavingPreset}
            shareMessage={shareMessage}
          />
        </div>
      </main>

      {/* RIGHT COLUMN */}
      <aside>
        <RightControlsPanel
          visualControls={visualControls}
          onVisualChange={(k, v) => setVisualControls((prev) => ({ ...prev, [k]: v }))}
          reactivity={reactivity}
          onReactivityChange={(k, v) => setReactivity((prev) => ({ ...prev, [k]: v }))}
          effects={effects}
          onEffectsChange={(k, v) => setEffects((prev) => ({ ...prev, [k]: v }))}
          output={output}
          onOutputChange={(k, v) => setOutput((prev) => ({ ...prev, [k]: v }))}
        />
      </aside>
    </div>
  );
}
