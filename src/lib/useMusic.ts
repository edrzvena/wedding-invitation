import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Background music. Playback can only start from a user gesture (iOS/Android autoplay rules),
 * so `start()` must be called synchronously inside the "Buka Undangan" click handler.
 */
export function useMusic(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);
  const resumeOnVisible = useRef(false);

  const getAudio = () => {
    if (!audioRef.current) {
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = "none";
      audio.addEventListener("play", () => setPlaying(true));
      audio.addEventListener("pause", () => setPlaying(false));
      audio.addEventListener("error", () => {
        setAvailable(false);
        setPlaying(false);
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  const start = useCallback(() => {
    getAudio()
      .play()
      .catch(() => setPlaying(false));
  }, [src]);

  const toggle = useCallback(() => {
    const audio = getAudio();
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [src]);

  // Pause when the guest switches apps or tabs, resume when they come back.
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        resumeOnVisible.current = !audio.paused;
        audio.pause();
      } else if (resumeOnVisible.current) {
        audio.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      audioRef.current?.pause();
    };
  }, []);

  return { playing, available, start, toggle };
}
