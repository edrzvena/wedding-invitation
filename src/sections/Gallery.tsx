import { useEffect, useRef, useState, type TouchEvent } from "react";
import { content } from "../content";
import { ArrowLeft, ArrowRight, Close } from "../components/Icons";
import { Picture } from "../components/Picture";
import { SectionTitle } from "../components/SectionTitle";
import { images } from "../lib/images";

const photos = images.gallery;
const captions = content.gallery.captions;
interface Slot {
  className: string;
  /** Rendered width on desktop, for `sizes`. */
  size: string;
}

/**
 * Desktop: photos go in rows of two at unequal widths, decided by their shape so nothing ends up
 * oversized or postage-stamp small. Landscape beside portrait: the landscape one gets 7 columns and
 * the portrait 4, bottoms aligned. Two of the same shape: 5 + 5, the second dropped lower, shifting
 * left and right on alternate rows. A photo left on its own sits off-centre.
 */
function desktopSlots(): Slot[] {
  const landscape = (i: number) => photos[i]!.width > photos[i]!.height;
  const slots: Slot[] = [];
  for (let i = 0, row = 0; i < photos.length; i += 2, row++) {
    if (i + 1 >= photos.length) {
      slots.push({ className: "lg:col-span-5 lg:col-start-4", size: "500px" });
    } else if (landscape(i) && !landscape(i + 1)) {
      slots.push({ className: "lg:col-span-7 lg:self-end", size: "700px" });
      slots.push({ className: "lg:col-span-4 lg:col-start-9 lg:self-end", size: "400px" });
    } else if (!landscape(i) && landscape(i + 1)) {
      slots.push({ className: "lg:col-span-4 lg:self-end", size: "400px" });
      slots.push({ className: "lg:col-span-7 lg:col-start-6 lg:self-end", size: "700px" });
    } else {
      const shift = row % 2 === 1;
      slots.push({ className: `lg:col-span-5 ${shift ? "lg:col-start-1" : "lg:col-start-2"} lg:self-start`, size: "500px" });
      slots.push({ className: `lg:col-span-5 ${shift ? "lg:col-start-7" : "lg:col-start-8"} lg:self-start lg:mt-32`, size: "500px" });
    }
  }
  return slots;
}

const DESKTOP_SLOTS = desktopSlots();
const alt = (i: number) => `Foto galeri ${i + 1} dari ${photos.length}`;

function Lightbox({ index, onChange, onClose }: { index: number; onChange: (i: number) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const photo = photos[index]!;
  const prev = () => onChange((index - 1 + photos.length) % photos.length);
  const next = () => onChange((index + 1) % photos.length);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    // No dialog.close() here: its async "close" event would call onClose and unmount the lightbox
    // during StrictMode's effect re-run. Unmounting removes the dialog from the top layer anyway.
    return () => {
      root.style.overflow = previous;
    };
  }, []);

  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0]!.clientX - touchX.current;
    if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
    touchX.current = null;
  };

  const control =
    "flex size-12 items-center justify-center rounded-full bg-paper/10 text-paper transition-colors duration-150 hover:bg-paper/20";

  return (
    <dialog
      ref={dialogRef}
      aria-label="Galeri foto"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-night p-0 text-paper backdrop:bg-night"
    >
      <div className="flex h-full flex-col" onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)} onTouchEnd={onTouchEnd}>
        <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <p className="pl-2 text-sm text-paper/75 tabular-nums" aria-live="polite">
            {index + 1} dari {photos.length}
            {captions[index] && <span className="ml-3 text-paper/60">{captions[index]}</span>}
          </p>
          <button type="button" onClick={onClose} aria-label="Tutup galeri" className={control}>
            <Close width={20} height={20} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center px-2 py-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <Picture
            key={photo.src}
            image={photo}
            alt={alt(index)}
            sizes="100vw"
            priority
            className="max-h-full w-auto max-w-full animate-[fade-in_200ms_ease-out] object-contain"
            style={{ backgroundColor: "transparent" }}
          />
        </div>

        <div className="flex justify-center gap-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={prev} aria-label="Foto sebelumnya" className={control}>
            <ArrowLeft width={20} height={20} />
          </button>
          <button type="button" onClick={next} aria-label="Foto berikutnya" className={control}>
            <ArrowRight width={20} height={20} />
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length === 0) return null;

  return (
    // Night background, like prints hung in a darkened room: the photos carry the light.
    <section aria-labelledby="gallery-title" className="bg-night py-20 text-paper lg:py-32 [&_*:focus-visible]:outline-paper">
      <div className="page">
        <SectionTitle id="gallery-title" title={content.gallery.title} />
        <p className="mt-4 text-base text-paper/60">{photos.length} foto</p>
      </div>

      {/* Phones: every third photo runs full width at its own proportions, the rest sit in pairs.
          Desktop: an editorial spread. Photos keep their own proportions and come in pairs of
          unequal width (wide + narrow, then two offset mid-size), so no two rows look alike. */}
      <ul className="page mt-10 grid grid-cols-2 gap-x-3 gap-y-8 lg:mt-16 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-24">
        {photos.map((photo, i) => {
          const wide = i % 3 === 0;
          const slot = DESKTOP_SLOTS[i]!;
          const caption = captions[i];
          return (
            <li key={photo.src} className={`${wide ? "col-span-2" : ""} ${slot.className}`}>
              <figure>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`Perbesar ${alt(i).toLowerCase()}`}
                  className="block w-full overflow-hidden"
                >
                  <Picture
                    image={photo}
                    alt=""
                    sizes={`(min-width: 1024px) ${slot.size}, ${wide ? "92vw" : "46vw"}`}
                    className={`w-full object-cover transition-opacity duration-150 hover:opacity-90 lg:aspect-auto ${wide ? "aspect-auto" : "aspect-[3/4]"}`}
                  />
                </button>
                {caption && <figcaption className="mt-3 text-sm text-paper/60">{caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ul>

      {open !== null && <Lightbox index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
