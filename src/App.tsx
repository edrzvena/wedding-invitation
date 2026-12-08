import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { content } from "./content";
import { MusicToggle } from "./components/MusicToggle";
import { Couple } from "./sections/Couple";
import { Countdown } from "./sections/Countdown";
import { Cover } from "./sections/Cover";
import { Closing } from "./sections/Closing";
import { Event } from "./sections/Event";
import { Gallery } from "./sections/Gallery";
import { Gifts } from "./sections/Gifts";
import { Hero } from "./sections/Hero";
import { Rsvp } from "./sections/Rsvp";
import { Story } from "./sections/Story";
import { Wishes } from "./sections/Wishes";
import { images } from "./lib/images";
import { useGuest } from "./lib/useGuest";
import { useMusic } from "./lib/useMusic";

const hasGallery = images.gallery.length > 0;

export default function App() {
  const { slug, guest, loading, failed, retry } = useGuest();
  const [opened, setOpened] = useState(false);
  const [coverMounted, setCoverMounted] = useState(true);
  const [wishesKey, setWishesKey] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const music = useMusic(content.music.src);

  // Content stays locked (no scroll, not focusable) until the guest presses "Buka Undangan".
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    document.documentElement.style.overflow = opened ? "" : "hidden";
    if (opened) mainRef.current?.removeAttribute("inert");
    else mainRef.current?.setAttribute("inert", "");
  }, [opened]);

  useEffect(() => {
    document.title = guest ? `${content.meta.title} · Untuk ${guest.nama}` : content.meta.title;
  }, [guest]);

  const handleCoverClosed = useCallback(() => setCoverMounted(false), []);

  const handleOpen = () => {
    music.start(); // must run inside the click handler for mobile autoplay rules
    window.scrollTo(0, 0);
    setOpened(true);
  };

  let index = 0;
  const next = () => ++index;

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        {coverMounted && <Cover guestName={guest?.nama ?? null} onOpen={handleOpen} onClosed={handleCoverClosed} />}

        <main ref={mainRef} className="relative overflow-x-clip bg-ivory">
          <Hero opened={opened} />
          <Couple index={next()} />
          {content.story.enabled && content.story.items.length > 0 && <Story index={next()} />}
          <Countdown index={next()} />
          <Event index={next()} />
          {hasGallery && <Gallery index={next()} />}
          <Rsvp
            index={next()}
            slug={slug}
            guest={guest}
            guestLoading={loading}
            guestFailed={failed}
            onRetryGuest={retry}
            onSubmitted={(withWish) => withWish && setWishesKey((k) => k + 1)}
          />
          <Wishes index={next()} refreshKey={wishesKey} />
          {content.gifts.enabled && content.gifts.accounts.length > 0 && <Gifts index={next()} />}
          <Closing />
        </main>

        {opened && music.available && <MusicToggle playing={music.playing} onToggle={music.toggle} />}
      </MotionConfig>
    </LazyMotion>
  );
}
