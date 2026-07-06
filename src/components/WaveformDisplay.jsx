import React from "react"

export default function WaveformDisplay({peaks,currentTime,duration}){
    const canvasRef=React.useRef(null)

    React.useEffect(()=>{
        const canvas=canvasRef.current
        if(!canvas||!peaks)
        {
            return 
        }
        const ctx=canvas.getContext('2d')
        const {width,height}=canvas
        const mid=height/2 
        
        ctx.clearRect(0,0,width,height)

        const barWidth=width/peaks.length
        const playedRatio = duration > 0 ? currentTime / duration : 0
        const playedIndex = Math.floor(playedRatio * peaks.length)   
        
        peaks.forEach(([min, max], i) => {
        const x = i * barWidth
        const barHeight = Math.max(1, (max - min) * mid)
        ctx.fillStyle = i < playedIndex ? '#e8724a' : '#d8cfc0'
        ctx.fillRect(x, mid - barHeight / 2, Math.max(1, barWidth - 1), barHeight)
        })

        
        ctx.fillStyle = '#e8724a'
        ctx.fillRect(playedIndex * barWidth, 0, 2, height)
    }, [peaks, currentTime, duration])

        return (
            <div className="rounded-lg bg-neutral-900 p-3">
            <div className="mb-2 text-xs font-mono tracking-wider text-neutral-400">WAVEFORM</div>
            <canvas ref={canvasRef} width={900} height={140} className="w-full h-35" />
            </div>
        )
}