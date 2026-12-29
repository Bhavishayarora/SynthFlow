import { useRef, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';

const YAMNET_URL = 'https://tfhub.dev/google/tfjs-model/yamnet/tfjs/1';

export const GENRE_LIST = [
  'Electronic',
  'Lo-Fi',
  'Ambient',
  'HipHop',
  'Rock',
  'Cinematic',
  'Jazz',
  'Classical',
  'Pop',
  'RnB',
  'Folk',
];

const GENRE_MAP = {
  Pop: [211],
  HipHop: [212, 31, 213],
  Rock: [214, 215, 216, 217, 218, 219, 220],
  RnB: [221, 222, 227],
  Folk: [224, 226, 228, 259],
  Jazz: [225, 230, 246],
  Classical: [232, 233],
  Electronic: [234, 235, 236, 237, 238, 239, 240, 242, 269],
  'Lo-Fi': [223, 258, 247],
  Ambient: [241, 248],
  Cinematic: [262, 263, 265, 267],
};

export function useGenreClassifier() {
  const modelRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [topGenres, setTopGenres] = useState([]);
  const [error, setError] = useState(null);

  const loadModel = useCallback(async () => {
    if (modelRef.current) return modelRef.current;
    const model = await tf.loadGraphModel(YAMNET_URL, { fromTFHub: true });
    modelRef.current = model;
    return model;
  }, []);

  const decodeAt16kMono = useCallback(async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    // Decode up to 2 minutes at 16kHz mono for fast, responsive YAMNet inference
    const tempCtx = new OfflineCtx(1, 16000 * 120, 16000);
    const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
    const channelData = audioBuffer.getChannelData(0);
    const maxSamples = Math.min(channelData.length, 16000 * 60);
    return channelData.subarray(0, maxSamples);
  }, []);

  const classify = useCallback(
    async (file) => {
      setIsLoading(true);
      setError(null);
      try {
        const model = await loadModel();
        const samples = await decodeAt16kMono(file);

        const waveform = tf.tensor1d(samples);
        const [scores] = model.predict(waveform);

        const meanScores = scores.mean(0);
        const scoresArray = await meanScores.array();

        const bucketScores = Object.entries(GENRE_MAP).map(([genre, indices]) => {
          const total = indices.reduce((sum, idx) => sum + (scoresArray[idx] || 0), 0);
          return { genre, score: total };
        });

        const overallTotal = bucketScores.reduce((sum, b) => sum + b.score, 0);

        const ranked = bucketScores
          .map((b) => ({
            genre: b.genre,
            confidence: overallTotal > 0 ? (b.score / overallTotal) * 100 : 0,
          }))
          .sort((a, b) => b.confidence - a.confidence)
          .slice(0, 6);

        setTopGenres(ranked);

        waveform.dispose();
        scores.dispose();
        meanScores.dispose();

        return ranked;
      } catch (err) {
        console.error('YAMNet classification failed:', err);
        setError('Model unavailable offline');
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [loadModel, decodeAt16kMono]
  );

  return { classify, topGenres, isLoading, error };
}
