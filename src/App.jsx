import { useRef, useState, useEffect } from 'react';
import WaveformDisplay from './components/WaveformDisplay';
import FileUploader from './components/FileUploader';
import { useWaveformPeaks } from './hooks/useWaveformPeaks';
import './index.css';

function App() {
  const audioRef = useRef(null);
  const [audioSrc, setAudioSrc] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const { peaks, duration, decodeFile } = useWaveformPeaks();

  const handleFileSelect = ({ url, file }) => {
    setAudioSrc(url);
    decodeFile(file);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    audio.addEventListener('timeupdate', onTimeUpdate);
    return () => audio.removeEventListener('timeupdate', onTimeUpdate);
  }, [audioSrc]);

  return (
    <div className="min-h-screen bg-neutral-800 p-8 flex flex-col items-center gap-4">
      <h1 className="text-neutral-100 text-lg font-semibold">SynthFlow — Waveform</h1>
      <FileUploader onFileSelect={handleFileSelect} />
      {audioSrc && (
        <div className="w-full max-w-3xl flex flex-col gap-4">
          <audio ref={audioRef} src={audioSrc} controls className="w-full" />
          <WaveformDisplay peaks={peaks} currentTime={currentTime} duration={duration} />
        </div>
      )}
    </div>
  );
}

export default App;
