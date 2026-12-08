import { useEffect, useRef, useState, type TouchEvent } from "react";
import { content } from "../content";
import { ArrowLeft, ArrowRight, Close } from "../components/Icons";
import { Picture } from "../components/Picture";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { images } from "../lib/images";

const photos = images.gallery;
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
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 text-ivory backdrop:bg-ink/80"
    >
      <div
        className="flex h-full flex-col"
        onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
        onTouchEnd={onTouchEnd}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <p className="pl-2 font-display text-lg tracking-[0.2em] tabular-nums lining-nums" aria-live="polite">
            {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
          </p>
          <button type="button" onClick={onClose} aria-label="Tutup galeri" className="flex size-12 items-center justify-center">
            <Close width={22} height={22} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center px-2 py-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <Picture
            key={photo.src}
            image={photo}
            alt={alt(index)}
            sizes="100vw"
            priority
            className="max-h-full w-auto max-w-full animate-[fade-in_400ms_ease-out] object-contain"
            style={{ backgroundColor: "transparent" }}
          />
        </div>

        <div className="flex justify-center gap-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={prev} aria-label="Foto sebelumnya" className="flex size-12 items-center justify-center border border-ivory/30 hover:bg-ivory hover:text-ink">
            <ArrowLeft width={20} height={20} />
          </button>
          <button type="button" onClick={next} aria-label="Foto berikutnya" className="flex size-12 items-center justify-center border border-ivory/30 hover:bg-ivory hover:text-ink">
            <ArrowRight width={20} height={20} />
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Gallery({ index }: { index: number }) {
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length === 0) return null;

  return (
    <section aria-labelledby="gallery-title" className="py-24 lg:py-36">
      <div className="page">
        <SectionTitle index={index} id="gallery-title" label={content.gallery.label} title={content.gallery.title} />
      </div>

      {/* Phones: every third photo runs full width, the rest sit in pairs (cropped to a rhythm).
          Desktop: a 3-column masonry that keeps each photo's own proportions. */}
      <ul className="mt-14 grid grid-cols-2 gap-1.5 px-1.5 lg:page lg:mt-20 lg:block lg:columns-3 lg:gap-4">
        {photos.map((photo, i) => {
          const wide = i % 3 === 0;
          return (
            <li key={photo.src} className={`lg:mb-4 lg:break-inside-avoid ${wide ? "col-span-2" : ""}`}>
              <Reveal delay={wide ? 0 : (i % 3) * 0.08}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`Perbesar ${alt(i).toLowerCase()}`}
                  className="group block w-full overflow-hidden"
                >
                  <Picture
                    image={photo}
                    alt=""
                    sizes={wide ? "(min-width: 1024px) 380px, 100vw" : "(min-width: 1024px) 380px, 50vw"}
                    className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] lg:aspect-auto ${wide ? "aspect-[4/3]" : "aspect-[3/4]"}`}
                  />
                </button>
              </Reveal>
            </li>
          );
        })}
      </ul>

      {open !== null && <Lightbox index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
