import { useRef, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';

const YAMNET_URL = 'https://tfhub.dev/google/tfjs-model/yamnet/tfjs/1';


const GENRE_MAP = {
  Pop: [211],
  HipHop: [212, 31, 213],
  Rock: [214, 215, 216, 217, 218, 219, 220],
  RnB: [221, 222, 227],
  Reggae: [223, 258],
  Country: [224, 226],
  Folk: [228, 259],
  Jazz: [230, 225],
  Blues: [246],
  Classical: [232, 233],
  Electronic: [234, 235, 236, 237, 238, 239, 240, 242, 269],
  Ambient: [241, 248],
  Latin: [243, 244, 245],
  World: [251, 252, 255, 256, 257, 229],
  Religious: [253, 254],
  Cinematic: [262, 263, 265, 267],
};

export function useGenreClassifier() {
  const modelRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [topGenres, setTopGenres] = useState([]);

  const loadModel = useCallback(async () => {
    if (modelRef.current) return modelRef.current;
    const model = await tf.loadGraphModel(YAMNET_URL, { fromTFHub: true });
    modelRef.current = model;
    return model;
  }, []);

  const decodeAt16kMono = useCallback(async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const tempCtx = new OfflineCtx(1, 16000 * 60 * 15, 16000);
    const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer);
    return audioBuffer.getChannelData(0);
  }, []);

  const classify = useCallback(
    async (file) => {
      setIsLoading(true);
      try {
        const model = await loadModel();
        const samples = await decodeAt16kMono(file);

        const waveform = tf.tensor(samples);
        const [scores] = model.predict(waveform);

        const meanScores = scores.mean(0);
        const scoresArray = await meanScores.array();

        const bucketScores = Object.entries(GENRE_MAP).map(([genre, indices]) => {
          const total = indices.reduce((sum, i) => sum + scoresArray[i], 0);
          return { genre, score: total };
        });

        const overallTotal = bucketScores.reduce((sum, b) => sum + b.score, 0);

        const ranked = bucketScores
          .map((b) => ({
            genre: b.genre,
            confidence: overallTotal > 0 ? (b.score / overallTotal) * 100 : 0,
          }))
          .sort((a, b) => b.confidence - a.confidence)
          .slice(0, 3);

        setTopGenres(ranked);

        waveform.dispose();
        scores.dispose();
        meanScores.dispose();

        return ranked;
      } finally {
        setIsLoading(false);
      }
    },
    [loadModel, decodeAt16kMono]
  );

  return { classify, topGenres, isLoading };
}