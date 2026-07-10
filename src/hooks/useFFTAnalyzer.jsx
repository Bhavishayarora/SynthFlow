import React from 'react'
import { magnitudeSpectrum,spectralCentroid,frequencyToBin } from '../lib/fft'

const FFT_SIZE=2048

export function useFFTAnalyzer(audioCtxRef,analyserRef){
    const timeDataRef=React.useRef(new Float32Array(FFT_SIZE))

    const getRawSamples=React.useCallback(()=>{
        if(!analyserRef.current){
            return null
        }
        const analyser=analyserRef.current
        const buf = timeDataRef.current
        if(analyser.fftSize<FFT_SIZE){
            analyser.fftSize=FFT_SIZE
        }
        analyser.getFloatTimeDomainData(buf)
        return buf
    },[analyserRef])

    const analyze=React.useCallback(()=>{
        const samples=getRawSamples()
        if(!samples||!audioCtxRef.current){
            return null
        }

    const sampleRate = audioCtxRef.current.sampleRate
    const magnitudes = magnitudeSpectrum(samples)
    const centroid = spectralCentroid(magnitudes, FFT_SIZE, sampleRate)

    return {magnitudes,centroid,sampleRate,fftSize:FFT_SIZE}
    },[getRawSamples,audioCtxRef])

    const getBandMagnitude=React.useCallback((magnitudes,loFreq,hiFreq,sampleRate)=>{
        const loBin=frequencyToBin(loFreq,FFT_SIZE,sampleRate)
        const hiBin=frequencyToBin(hiFreq,FFT_SIZE,sampleRate)
        let sum=0
        let count=0
        for(let i=loBin;i<=hiBin&&i<magnitudes.length;i++){
            sum+=magnitudes[i]
            count++
        }
        return count===0?0:sum/count
    },[])

    return {analyze,getBandMagnitude,FFT_SIZE}
}