import React from "react"

export const EQ_BANDS =[60,250,400,1000,2400,6000,12000,16000]
export function useAudioAnalyzer(){
    const audioCtxRef=React.useRef(null)
    const analyserRef=React.useRef(null)
    const sourceRef=React.useRef(null)
    const filtersRef=React.useRef(null)
    const [isPlaying,setIsPlaying]=React.useState(false)
    const [gains,setgains]=React.useState(EQ_BANDS.map(()=>0))
    const [isReady,setIsReady]=React.useState(false)

    const initAudio=React.useCallback((audioElement)=>{
        if(audioCtxRef.current) return

        const AudioContext=window.AudioContext||window.webkitAudioContext
        const ctx=new AudioContext()
        const analyser=ctx.createAnalyser()
        analyser.fftSize=2048

        const source =ctx.createMediaElementSource(audioElement)
        
        const filters=EQ_BANDS.map((freq,i)=>{
            const filter=ctx.createBiquadFilter()
            if(i===0){
                filter.type='lowshelf'
            }
            else if(i===EQ_BANDS.length-1){
                filter.type='highshelf'
            }
            else{
                filter.type='peaking'
            }
            filter.frequency.value=freq
            filter.Q.value=1
            filter.gain.value=0
            return filter
        })

        source.connect(filters[0])
        for(let i=0;i<filters.length-1;i++){
            filters[i].connect(filters[i+1])
        }
        filters[filters.length-1].connect(analyser)
        analyser.connect(ctx.destination)

        audioCtxRef.current=ctx
        analyserRef.current=analyser
        sourceRef.current=source
        filtersRef.current=filters
        setIsReady(true)
    },[])
    const setBandGain=React.useCallback((index,value)=>{
        const clamped=Math.max(-20,Math.min(20,value))
        if(filtersRef.current[index]){
            filtersRef.current[index].gain.value=clamped
        }
        setgains((prevValue)=>{
            const next=[...prevValue]
            next[index]=clamped
            return next
        })
    },[])

    return {
        initAudio,
        setBandGain,
        gains,
        isReady,
        audioCtxRef,
        analyserRef,
    }
}