import { SpeakerOff } from "./Icons";

interface MusicToggleProps {
  playing: boolean;
  onToggle: () => void;
}

/**
 * Floating music button in the bottom-right corner. Playing: moving equaliser bars.
 * Paused: a crossed-out speaker, so the state is clear even when animations are reduced.
 */
export function MusicToggle({ playing, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className="fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 lg:right-8 lg:bottom-8 flex size-12 items-center justify-center rounded-full bg-ink text-paper shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-colors duration-150 hover:bg-ink-hover"
    >
      {playing ? (
        <span className="flex h-4 items-end gap-[3px]" aria-hidden>
          {[0.9, 0.5, 1, 0.65].map((h, i) => (
            <span
              key={i}
              className="w-[2px] origin-bottom bg-current motion-safe:animate-[eq_1.1s_ease-in-out_infinite]"
              style={{ height: `${h * 100}%`, animationDelay: `${i * -0.27}s` }}
            />
          ))}
        </span>
      ) : (
        <SpeakerOff width={20} height={20} />
      )}
    </button>
  );
}
