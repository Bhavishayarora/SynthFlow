import React from "react"

function computePeaks(audioBuffer,numPeaks){
    const channelData=audioBuffer.getChannelData(0)
    const blockSize=Math.floor(channelData.length/numPeaks)
    const peaks=new Array(numPeaks)

    for (let i = 0; i < numPeaks; i++) {
    const start = i * blockSize;
    let min = 0;
    let max = 0;
    for (let j = 0; j < blockSize; j++) {
      const val = channelData[start + j] ?? 0;
      if (val > max) max = val;
      if (val < min) min = val;
    }
    peaks[i] = [min, max];
  }
  return peaks;
  
}

export function useWaveformPeaks(){
    const [peaks,setPeaks]=React.useState(null)
    const [duration,setDuration]=React.useState(0)
    const [isDecoding,setIsDecoding]=React.useState(false)

    const decodeFile=React.useCallback((file,numPeaks=400)=>{
        setIsDecoding(true)

        const AudioContext=window.AudioContext || window.webkitAudioContext
        const ctx= new AudioContext()

        file.arrayBuffer()
            .then((arrayBuffer)=>ctx.decodeAudioData(arrayBuffer))
            .then((audioBuffer)=>{
                setPeaks(computePeaks(audioBuffer,numPeaks))
                setDuration(audioBuffer.duration)
                setIsDecoding(false)
                ctx.close()
            })
            .catch((err)=>{
                console.error("Failed to Decode Audio File",err)
                setIsDecoding(false)
            })       
    },[])

    return {peaks,duration,isDecoding,decodeFile }
}