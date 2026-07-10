import React from 'react'

const MIN_ANGLE=-135
const MAX_ANGLE=135

export default function VolumeKnob({volume,onChange}){
    const [isDragging,setIsDragging]=React.useState(false)
    const dragStartRef=React.useRef({y:0,volume:0})

    const angle = MIN_ANGLE + volume*(MAX_ANGLE-MIN_ANGLE)

    const handlePointerDown=React.useCallback(
        (e)=>{
            setIsDragging(true)
            dragStartRef.current=({y:e.clientY,volume})
        },
        [volume]
    )
    
    React.useEffect(()=>{

        if(!isDragging){
            return 
        }
        const onMove=(e)=>{
            const deltaY=dragStartRef.current.y-e.clientY
            const deltaVolume =deltaY/150
            const next=Math.max(0,Math.min(1,dragStartRef.current.volume+deltaVolume))
            onChange(next)
        }
        const onUp=()=>setIsDragging(false)
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
        return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        }
    },[isDragging,onChange])

        return (
        <div className="flex flex-col items-center gap-1 select-none">
        <span className="text-[10px] tracking-widest text-neutral-500 font-mono">VOLUME</span>

        <div
            className="relative w-16 h-16 rounded-full bg-linear-to-b from-neutral-200 to-neutral-400 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.3)] cursor-ns-resize"
            onPointerDown={handlePointerDown}
        >
            {/* rotating indicator line */}
            <div
            className="absolute left-1/2 top-1/2 w-0.5 h-6 bg-orange-500 origin-bottom rounded-full"
            style={{
                transform: `translate(-50%, -100%) rotate(${angle}deg)`,
            }}
            />
            {/* center cap */}
            <div className="absolute inset-3 rounded-full bg-neutral-300 shadow-inner" />
        </div>

        <div className="flex justify-between w-16 text-[9px] text-neutral-500 font-mono">
            <span>MIN</span>
            <span>MAX</span>
        </div>
        </div>
    )
}