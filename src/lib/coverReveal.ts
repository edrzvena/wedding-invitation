/**
 * The opening sequence: the cover's text clears, a print-sized window opens in the paper over the
 * hero photo (like a photo mounted in a card), holds for a beat, then widens until the paper is gone.
 *
 * The window is a hole cut with an even-odd clip-path, so what shows through is the real hero
 * underneath: no duplicate image, and nothing jumps when the cover unmounts.
 */

const DURATION = 1750; // window opening, hold and widening
const TEXT_FADE = 320;
const WINDOW_DELAY = 260; // let the text clear before the paper opens
export const REVEAL_TOTAL = WINDOW_DELAY + DURATION;

const PRINT_RATIO = 4 / 5; // portrait print, width / height

interface Rect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** The cover with a rectangular hole cut out of it. Same vertex count in every frame, so it interpolates. */
function withHole({ x1, y1, x2, y2 }: Rect) {
  const p = (x: number, y: number) => `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${p(x1, y1)}, ${p(x2, y1)}, ${p(x2, y2)}, ${p(x1, y2)}, ${p(x1, y1)})`;
}

/** A portrait "print" centred on the hero photo (the whole hero on phones, its right page on desktop). */
function printRect(photo: DOMRect): Rect {
  let height = photo.height * 0.56;
  let width = height * PRINT_RATIO;
  const maxWidth = photo.width * 0.64;
  if (width > maxWidth) {
    width = maxWidth;
    height = width / PRINT_RATIO;
  }
  const cx = photo.left + photo.width / 2;
  const cy = photo.top + photo.height / 2;
  return { x1: cx - width / 2, y1: cy - height / 2, x2: cx + width / 2, y2: cy + height / 2 };
}

export function playCoverReveal(cover: HTMLElement, text: HTMLElement): Promise<void> {
  const vw = cover.clientWidth;
  const vh = cover.clientHeight;
  const photo = document.querySelector("[data-hero-photo]")?.getBoundingClientRect() ?? new DOMRect(0, 0, vw, vh);
  const print = printRect(photo);
  const closed: Rect = { ...print, y1: print.y2 }; // zero-height slit at the print's bottom edge
  const full: Rect = { x1: -2, y1: -2, x2: vw + 2, y2: vh + 2 };

  text.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(-12px)" },
    ],
    { duration: TEXT_FADE, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
  );

  // On phones the hero names sit over the photo: keep them out of the print, bring them in as it widens.
  document.querySelector("[data-hero-text]")?.animate(
    [
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: 0.7, easing: "ease-out" },
      { opacity: 1, offset: 1 },
    ],
    { duration: DURATION, delay: WINDOW_DELAY, fill: "backwards" },
  );

  const reveal = cover.animate(
    [
      // The print rises into view from its bottom edge...
      { clipPath: withHole(closed), offset: 0, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      { clipPath: withHole(print), offset: 0.4 },
      // ...holds for a beat...
      { clipPath: withHole(print), offset: 0.52, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
      // ...then the window widens past the edges of the screen.
      { clipPath: withHole(full), offset: 1 },
    ],
    { duration: DURATION, delay: WINDOW_DELAY, fill: "both" },
  );

  return reveal.finished.then(() => undefined);
}
