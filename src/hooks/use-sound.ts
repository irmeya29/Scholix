
'use client';

import { useState, useEffect, useCallback } from 'react';

export const useSound = (soundUrl: string, volume = 1.0) => {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // This effect runs only on the client, where Audio is available.
    const newAudio = new Audio(soundUrl);
    newAudio.volume = volume;
    setAudio(newAudio);

    return () => {
      // Cleanup audio element on unmount
      if (newAudio) {
        newAudio.pause();
      }
    };
  }, [soundUrl, volume]);

  const play = useCallback(() => {
    if (audio) {
      // Rewind to the start and play
      audio.currentTime = 0;
      audio.play().catch(error => {
        // Autoplay can be blocked by the browser, log error if it happens.
        console.error("Audio play failed:", error);
      });
    }
  }, [audio]);

  return play;
};
