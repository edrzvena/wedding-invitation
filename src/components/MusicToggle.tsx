interface MusicToggleProps {
  playing: boolean;
  onToggle: () => void;
}

/** Floating play/pause button, pinned to the bottom-right corner of the centered card. */
export function MusicToggle({ playing, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,calc(50vw-240px+1.25rem))] z-40 flex size-12 items-center justify-center rounded-full border border-ink/10 bg-ivory/90 text-ink shadow-[0_6px_24px_rgba(43,43,43,0.12)] backdrop-blur transition-colors hover:text-accent"
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden>
        {[0.9, 0.5, 1, 0.65].map((h, i) => (
          <span
            key={i}
            className={`w-[2px] origin-bottom bg-current motion-safe:animate-[eq_1.1s_ease-in-out_infinite] ${playing ? "" : "[animation-play-state:paused]"}`}
            style={{ height: `${h * 100}%`, animationDelay: `${i * -0.27}s` }}
          />
        ))}
      </span>
    </button>
  );
}
