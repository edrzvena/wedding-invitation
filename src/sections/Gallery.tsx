import { useEffect, useRef, useState, type TouchEvent } from "react";
import { content } from "../content";
import { ArrowLeft, ArrowRight, Close } from "../components/Icons";
import { Picture } from "../components/Picture";
import { SectionTitle } from "../components/SectionTitle";
import { images } from "../lib/images";

const photos = images.gallery;
/** The first landscape photo opens the gallery full width; the rest follow in a tidy grid. */
const leadIndex = Math.max(0, photos.findIndex((p) => p.width > p.height));
const rest = photos.map((_, i) => i).filter((i) => i !== leadIndex);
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

  const thumb = (i: number, className: string, sizes: string) => (
    <button type="button" onClick={() => setOpen(i)} aria-label={`Perbesar ${alt(i).toLowerCase()}`} className="block w-full overflow-hidden">
      <Picture image={photos[i]!} alt="" sizes={sizes} className={`w-full object-cover transition-opacity duration-150 hover:opacity-90 ${className}`} />
    </button>
  );

  return (
    <section aria-labelledby="gallery-title" className="py-20 lg:py-32">
      <div className="page">
        <SectionTitle id="gallery-title" title={content.gallery.title} />
      </div>

      {/* One photo across the full width, then the rest at one shape in a straight grid:
          a single column on phones, two large columns on wider screens. */}
      <div className="mt-10 lg:mt-16">{thumb(leadIndex, "aspect-[4/5] sm:aspect-[16/9] lg:max-h-[88svh]", "100vw")}</div>

      <ul className="page mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4 lg:mt-6 lg:gap-6">
        {rest.map((i, n) => {
          // An odd one out at the end spans both columns instead of leaving a gap.
          const last = n === rest.length - 1 && rest.length % 2 === 1;
          return (
            <li key={photos[i]!.src} className={last ? "sm:col-span-2" : ""}>
              {thumb(i, last ? "aspect-[4/5] sm:aspect-[3/2]" : "aspect-[4/5]", last ? "(min-width: 640px) 1240px, 100vw" : "(min-width: 640px) 50vw, 100vw")}
            </li>
          );
        })}
      </ul>

      {open !== null && <Lightbox index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
