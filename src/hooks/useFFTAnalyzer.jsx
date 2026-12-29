import React from 'react';
import { magnitudeSpectrum, spectralCentroid, frequencyToBin } from '../lib/fft';
import { EQ_BANDS } from './useAudioAnalyzer';

const FFT_SIZE = 2048;

export function useFFTAnalyzer(audioCtxRef, analyserRef) {
  const timeDataRef = React.useRef(new Float32Array(FFT_SIZE));

  const getRawSamples = React.useCallback(() => {
    if (!analyserRef.current) {
      return null;
    }
    const analyser = analyserRef.current;
    const buf = timeDataRef.current;
    if (analyser.fftSize < FFT_SIZE) {
      analyser.fftSize = FFT_SIZE;
    }
    analyser.getFloatTimeDomainData(buf);
    return buf;
  }, [analyserRef]);

  const getBandMagnitude = React.useCallback((magnitudes, loFreq, hiFreq, sampleRate) => {
    const loBin = frequencyToBin(loFreq, FFT_SIZE, sampleRate);
    const hiBin = frequencyToBin(hiFreq, FFT_SIZE, sampleRate);
    let sum = 0;
    let count = 0;
    for (let i = loBin; i <= hiBin && i < magnitudes.length; i++) {
      sum += magnitudes[i];
      count++;
    }
    return count === 0 ? 0 : sum / count;
  }, []);

  const analyze = React.useCallback(() => {
    const samples = getRawSamples();
    if (!samples || !audioCtxRef.current) {
      return null;
    }

    const sampleRate = audioCtxRef.current.sampleRate;
    const magnitudes = magnitudeSpectrum(samples);
    const centroid = spectralCentroid(magnitudes, FFT_SIZE, sampleRate);

    let sumSq = 0;
    for (let i = 0; i < samples.length; i++) {
      sumSq += samples[i] * samples[i];
    }
    const rms = Math.sqrt(sumSq / samples.length);

    const bass = getBandMagnitude(magnitudes, 20, 250, sampleRate);
    const mid = getBandMagnitude(magnitudes, 250, 4000, sampleRate);
    const high = getBandMagnitude(magnitudes, 4000, 16000, sampleRate);

    const bandEnergies = EQ_BANDS.map((freq) =>
      getBandMagnitude(magnitudes, freq * 0.8, freq * 1.2, sampleRate)
    );

    return {
      magnitudes,
      samples,
      centroid,
      rms,
      bass,
      mid,
      high,
      bandEnergies,
      sampleRate,
      fftSize: FFT_SIZE,
    };
  }, [getRawSamples, audioCtxRef, getBandMagnitude]);

  return { analyze, getBandMagnitude, FFT_SIZE };
}
