import { useEffect, useRef, useState } from "react";
import { content } from "./content";
import { Couple } from "./sections/Couple";
import { Countdown } from "./sections/Countdown";
import { Cover } from "./sections/Cover";
import { Closing } from "./sections/Closing";
import { Event } from "./sections/Event";
import { Hero } from "./sections/Hero";
import { Rsvp } from "./sections/Rsvp";
import { Wishes } from "./sections/Wishes";
import { useGuest } from "./lib/useGuest";

export default function App() {
  const { slug, guest, loading } = useGuest();
  const [opened, setOpened] = useState(false);
  const [coverMounted, setCoverMounted] = useState(true);
  const [wishesKey, setWishesKey] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  // Content stays locked (no scroll, not focusable) until the guest presses "Buka Undangan".
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const root = document.documentElement;
    root.style.overflow = opened ? "" : "hidden";
    if (opened) mainRef.current?.removeAttribute("inert");
    else mainRef.current?.setAttribute("inert", "");
  }, [opened]);

  const handleOpen = () => {
    window.scrollTo(0, 0);
    setOpened(true);
  };

  useEffect(() => {
    document.title = guest ? `${content.meta.title} · Untuk ${guest.nama}` : content.meta.title;
  }, [guest]);

  return (
    <>
      {coverMounted && <Cover guestName={guest?.nama ?? null} onOpen={handleOpen} onClosed={() => setCoverMounted(false)} />}

      <main ref={mainRef} className="mx-auto max-w-[480px] overflow-x-clip bg-ivory shadow-[0_0_80px_rgba(43,43,43,0.08)]">
        <Hero />
        <Couple index={1} />
        <Countdown index={2} />
        <Event index={3} />
        <Rsvp
          index={4}
          slug={slug}
          guest={guest}
          guestLoading={loading}
          onSubmitted={(withWish) => withWish && setWishesKey((k) => k + 1)}
        />
        <Wishes index={5} refreshKey={wishesKey} />
        <Closing />
      </main>
    </>
  );
}
