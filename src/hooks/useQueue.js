import React from 'react';

export function useQueue() {
  const [tracks, setTracks] = React.useState([]);
  const [currentIndex, setCurrentIndex] = React.useState(-1);

  const currentTrack =
    currentIndex >= 0 && currentIndex < tracks.length ? tracks[currentIndex] : null;

  const hasNext = currentIndex >= 0 && currentIndex < tracks.length - 1;
  const hasPrev = currentIndex > 0;

  const setQueue = React.useCallback((nextTracks, startIndex = 0) => {
    setTracks(nextTracks);
    setCurrentIndex(nextTracks.length > 0 ? Math.max(0, Math.min(startIndex, nextTracks.length - 1)) : -1);
  }, []);

  const addLocalTrack = React.useCallback(({ file, url }) => {
    const newTrack = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      mimeType: file.type || 'audio/mpeg',
      size: file.size || 0,
      source: 'local',
      file,
      url,
    };

    setTracks((prev) => {
      const next = [...prev, newTrack];
      setCurrentIndex(next.length - 1);
      return next;
    });
    return newTrack;
  }, []);

  const selectTrack = React.useCallback(
    (index) => {
      if (index < 0 || index >= tracks.length) return null;
      setCurrentIndex(index);
      return tracks[index];
    },
    [tracks]
  );

  const nextTrack = React.useCallback(() => {
    if (!hasNext) return null;
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    return tracks[nextIdx];
  }, [hasNext, currentIndex, tracks]);

  const prevTrack = React.useCallback(() => {
    if (!hasPrev) return null;
    const prevIdx = currentIndex - 1;
    setCurrentIndex(prevIdx);
    return tracks[prevIdx];
  }, [hasPrev, currentIndex, tracks]);

  const updateTrackData = React.useCallback((trackId, patch) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, ...patch } : t))
    );
  }, []);

  return {
    tracks,
    currentIndex,
    currentTrack,
    hasNext,
    hasPrev,
    setQueue,
    addLocalTrack,
    selectTrack,
    nextTrack,
    prevTrack,
    updateTrackData,
  };
}
