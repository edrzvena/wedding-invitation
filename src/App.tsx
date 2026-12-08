import { useCallback, useEffect, useRef, useState } from "react";
import { content } from "./content";
import { MusicToggle } from "./components/MusicToggle";
import { Closing } from "./sections/Closing";
import { Couple } from "./sections/Couple";
import { DressCode } from "./sections/DressCode";
import { Countdown } from "./sections/Countdown";
import { Cover } from "./sections/Cover";
import { Event } from "./sections/Event";
import { Gallery } from "./sections/Gallery";
import { Gifts } from "./sections/Gifts";
import { Hero } from "./sections/Hero";
import { Interlude } from "./sections/Interlude";
import { Rsvp } from "./sections/Rsvp";
import { Rundown } from "./sections/Rundown";
import { Story } from "./sections/Story";
import { Wishes } from "./sections/Wishes";
import { useGuest } from "./lib/useGuest";
import { useMusic } from "./lib/useMusic";

export default function App() {
  const { slug, guest, loading, failed, retry } = useGuest();
  const [opened, setOpened] = useState(false);
  const [coverMounted, setCoverMounted] = useState(true);
  const [wishesKey, setWishesKey] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const music = useMusic(content.music.src);

  // Content stays locked (no scroll, not focusable) until the guest opens the invitation.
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

  return (
    <>
      {coverMounted && <Cover guestName={guest?.nama ?? null} onOpen={handleOpen} onClosed={handleCoverClosed} />}

      <main ref={mainRef} className="relative overflow-x-clip bg-paper">
        <Hero revealed={opened} guestName={guest?.nama ?? null} />
        <Couple />
        {content.story.enabled && content.story.items.length > 0 && <Story />}
        <Countdown />
        <Event guestName={guest?.nama ?? null} />
        {content.rundown.enabled && content.rundown.items.length > 0 && <Rundown />}
        {content.dressCode.enabled && content.dressCode.swatches.length > 0 && <DressCode guestName={guest?.nama ?? null} />}
        <Gallery />
        <Rsvp
          slug={slug}
          guest={guest}
          guestLoading={loading}
          guestFailed={failed}
          onRetryGuest={retry}
          onSubmitted={(withWish) => withWish && setWishesKey((k) => k + 1)}
        />
        <Wishes refreshKey={wishesKey} />
        {content.gifts.enabled && content.gifts.accounts.length > 0 && <Gifts />}
        <Interlude />
        <Closing guestName={guest?.nama ?? null} />
      </main>

      {opened && music.available && <MusicToggle playing={music.playing} onToggle={music.toggle} />}
    </>
  );
}
