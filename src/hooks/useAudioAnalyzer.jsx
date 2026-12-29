import React from 'react';

export const EQ_BANDS = [60, 150, 400, 1000, 2500, 6000, 12000, 16000];

export function useAudioAnalyzer() {
  const audioCtxRef = React.useRef(null);
  const analyserRef = React.useRef(null);
  const sourceRef = React.useRef(null);
  const micSourceRef = React.useRef(null);
  const micStreamRef = React.useRef(null);
  const filtersRef = React.useRef(null);
  const [gains, setGains] = React.useState(() => EQ_BANDS.map(() => 0));
  const [isReady, setIsReady] = React.useState(false);
  const [isMicActive, setIsMicActive] = React.useState(false);
  const [micError, setMicError] = React.useState(null);

  const ensureContextAndFilters = React.useCallback(() => {
    if (audioCtxRef.current && analyserRef.current && filtersRef.current) {
      return {
        ctx: audioCtxRef.current,
        analyser: analyserRef.current,
        filters: filtersRef.current,
      };
    }

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;

    const filters = EQ_BANDS.map((freq, i) => {
      const filter = ctx.createBiquadFilter();
      if (i === 0) {
        filter.type = 'lowshelf';
      } else if (i === EQ_BANDS.length - 1) {
        filter.type = 'highshelf';
      } else {
        filter.type = 'peaking';
      }
      filter.frequency.value = freq;
      filter.Q.value = 1.0;
      filter.gain.value = 0;
      return filter;
    });

    for (let i = 0; i < filters.length - 1; i++) {
      filters[i].connect(filters[i + 1]);
    }
    filters[filters.length - 1].connect(analyser);

    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
    filtersRef.current = filters;
    setIsReady(true);

    return { ctx, analyser, filters };
  }, []);

  const initAudio = React.useCallback(
    (audioElement) => {
      if (!audioElement) return;
      const { ctx, analyser, filters } = ensureContextAndFilters();
      if (!sourceRef.current) {
        const source = ctx.createMediaElementSource(audioElement);
        sourceRef.current = source;
        source.connect(filters[0]);
        analyser.connect(ctx.destination);
      }
    },
    [ensureContextAndFilters]
  );

  const startMicInput = React.useCallback(async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const { ctx, analyser, filters } = ensureContextAndFilters();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect();
        } catch {
          // ignore if not connected
        }
      }
      try {
        analyser.disconnect(ctx.destination);
      } catch {
        // ignore if not connected to destination
      }

      const micSource = ctx.createMediaStreamSource(stream);
      micSource.connect(filters[0]);

      micSourceRef.current = micSource;
      micStreamRef.current = stream;
      setIsMicActive(true);
    } catch (err) {
      setMicError(err?.message || 'Microphone access denied');
      setIsMicActive(false);
    }
  }, [ensureContextAndFilters]);

  const stopMicInput = React.useCallback(() => {
    if (micSourceRef.current) {
      try {
        micSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      micSourceRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }

    const ctx = audioCtxRef.current;
    const analyser = analyserRef.current;
    const filters = filtersRef.current;
    if (sourceRef.current && filters?.[0]) {
      sourceRef.current.connect(filters[0]);
    }
    if (analyser && ctx) {
      try {
        analyser.connect(ctx.destination);
      } catch {
        // ignore if already connected
      }
    }
    setIsMicActive(false);
  }, []);

  const setBandGain = React.useCallback((index, value) => {
    const clamped = Math.max(-12, Math.min(12, value));
    if (filtersRef.current?.[index]) {
      filtersRef.current[index].gain.value = clamped;
    }
    setGains((prev) => {
      const next = [...prev];
      next[index] = clamped;
      return next;
    });
  }, []);

  const applyEQGains = React.useCallback((nextGains) => {
    if (!Array.isArray(nextGains) || nextGains.length !== EQ_BANDS.length) return;
    const clamped = nextGains.map((v) => Math.max(-12, Math.min(12, Number(v) || 0)));
    if (filtersRef.current) {
      clamped.forEach((val, i) => {
        if (filtersRef.current[i]) {
          filtersRef.current[i].gain.value = val;
        }
      });
    }
    setGains(clamped);
  }, []);

  return {
    initAudio,
    startMicInput,
    stopMicInput,
    isMicActive,
    micError,
    setBandGain,
    applyEQGains,
    gains,
    isReady,
    audioCtxRef,
    analyserRef,
  };
}
