import React from 'react'
import FileUploader from './FileUploader'
import WaveformDisplay from './WaveformDisplay'
import TouchableEQ from './TouchableEQ'
import VolumeKnob from './VolumeKnob'
import PlaceholderPanel from './PlaceholderPanel'
import GenrePanel from './GenrePanel'
import { useGenreClassifier } from '../hooks/useGenreClassifier'
import { useWaveformPeaks } from '../hooks/useWaveformPeaks'
import { useAudioAnalyzer } from '../hooks/useAudioAnalyzer'
import { useFFTAnalyzer } from '../hooks/useFFTAnalyzer'

export default function SynthFlow(){
    const audioRef=React.useRef(null)
    const [audioSrc,setAudioSrc]=React.useState(null)
    const [currentTime,setCurrentTime]=React.useState(0)
    const [fileName,setFileName]=React.useState('')
    const [isPlaying,setIsPlaying]=React.useState(false)
    const [volume,setVolume]=React.useState(0.75)

    const {peaks,duration,decodeFile}=useWaveformPeaks()
    const {initAudio,setBandGain,gains,isReady,audioCtxRef,analyserRef}=useAudioAnalyzer()
    const {analyze,getBandMagnitude}=useFFTAnalyzer(audioCtxRef,analyserRef)
    const { classify, topGenres, isLoading: isClassifying } = useGenreClassifier()

    const handleFileSelect=({url,file})=>{
        setAudioSrc(url)
        setFileName(file.name)
        decodeFile(file)
        classify(file)
    }

    const handlePlay=()=>{
        if(audioCtxRef.current?.state==='suspended'){
          audioCtxRef.current.resume()
        }
        setIsPlaying(true)
    }
    const togglePlay=()=>{
      const audio=audioRef.current
      if(!audio) {
        return 
      }
      if(audio.paused){
        audio.play()
      }
      else{
        audio.pause()
      }
    }

    React.useEffect(()=>{
        const audio=audioRef.current
        if(!audio){
            return 
        }
        const onTimeUpdate=()=>setCurrentTime(audio.currentTime)
        const onPause=()=>setIsPlaying(false)

        audio.addEventListener('timeupdate',onTimeUpdate)
        audio.addEventListener('pause',onPause)

        return ()=>{
            audio.removeEventListener('timeupdate',onTimeUpdate)
            audio.removeEventListener('pause',onPause)
        }
    },[audioSrc])

    React.useEffect(()=>{
      if(audioRef.current) {
        audioRef.current.volume=volume
      }
    },[volume])

    React.useEffect(()=>{
      if(audioSrc&&audioRef.current){
          initAudio(audioRef.current)
        }
    },[audioSrc,initAudio])

    const formatTime=(t)=>{
      if(!t||Number.isNaN(t)){
        return '00.00'
      }
      const m=Math.floor(t/60)
      const s=Math.floor(t%60)
      return `${m}:${s.toString().padStart(2,'0')}`
    }

    return (
    <div className="w-screen max-w-[1800px] mx-auto bg-[#e8e2d4] rounded-2xl p-6 grid grid-cols-[minmax(220px,280px)_1fr_minmax(220px,280px)] gap-4">
      {/* TOP BAR — spans all 3 columns */}
      <div className="col-span-3 flex items-center gap-4 min-w-0">
        {/* logo block */}
        <div className="w-56 shrink-0">
          <h1 className="font-serif italic text-2xl text-black">SynthFlow</h1>
        </div>

        {/* center: file uploader OR playback bar */}
        <div className="flex-1 min-w-0 bg-white/40 rounded-xl px-5 py-3">
          {!audioSrc ? (
            <FileUploader onFileSelect={handleFileSelect} />
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-md bg-neutral-300 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] tracking-widest text-orange-600 font-mono">NOW PLAYING</p>
                <p className="text-sm font-semibold text-neutral-900 truncate max-w-55">{fileName}</p>
              </div>

              <div className="flex items-center gap-2 ml-2">
                <button className="w-9 h-9 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-500" disabled>
                  ⏮
                </button>
                <button
                  onClick={togglePlay}
                  className="w-11 h-11 rounded-full bg-neutral-900 text-white flex items-center justify-center"
                >
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button className="w-9 h-9 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-500" disabled>
                  ⏭
                </button>
              </div>

              <div className="flex-1 flex items-center gap-2 text-[11px] text-neutral-500 font-mono">
                <span>{formatTime(currentTime)}</span>
                <div className="flex-1 h-1 bg-neutral-300 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500"
                    style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                  />
                </div>
                <span>{formatTime(duration)}</span>
              </div>

              <audio ref={audioRef} src={audioSrc} onPlay={handlePlay} className="hidden" />
            </div>
          )}
        </div>

        {/* volume knob */}
         <div className="shrink-0">
          <VolumeKnob volume={volume} onChange={setVolume} />
        </div>
      </div>
      {/* LEFT COLUMN */}
      <div className="flex flex-col gap-4">
        <GenrePanel topGenres={topGenres} isLoading={isClassifying} />
        <PlaceholderPanel label="Synesthesia Mode" className="min-h-37.5" />
        <PlaceholderPanel label="Palette" className="min-h-20" />
      </div>

      {/* CENTER COLUMN */}
      <div className="flex flex-col gap-4">
        <WaveformDisplay peaks={peaks} currentTime={currentTime} duration={duration} />
        <PlaceholderPanel label="Synesthesia Visuals" className="min-h-70 flex-1" />
        <TouchableEQ
            analyze={analyze}
            getBandMagnitude={getBandMagnitude}
            setBandGain={setBandGain}
            gains={gains}
            isPlaying={isPlaying}
        />
      </div>

      {/* RIGHT COLUMN */}
      <div className="flex flex-col gap-4">
        <PlaceholderPanel label="Visual Controls" className="min-h-40" />
        <PlaceholderPanel label="Reactivity" className="min-h-35" />
        <PlaceholderPanel label="Effects" className="min-h-35" />
        <PlaceholderPanel label="Output" className="min-h-20" />
      </div>
    </div>
  );
}