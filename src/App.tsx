import { content } from "./content";
import { isMockApi } from "./lib/api";
import { useGuest } from "./lib/useGuest";

/** Phase 1 shell: proves the data layer end to end. Real sections arrive in phase 2. */
export default function App() {
  const { guest, loading } = useGuest();
  const name = guest?.nama ?? content.greeting.fallbackGuest;

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col items-center justify-center gap-6 px-8 text-center">
      <p className="text-xs tracking-[0.3em] text-ink-muted uppercase">The Wedding of</p>
      <h1 className="font-display text-6xl leading-none font-light italic">
        {content.groom.nickname} <span className="text-accent">&amp;</span> {content.bride.nickname}
      </h1>
      <div className="h-px w-16 bg-line" />
      <p className="text-sm text-ink-muted">{content.greeting.salutation}</p>
      <p className="font-display text-3xl" aria-live="polite">
        {name}
      </p>
      {loading && <p className="text-xs text-ink-muted">Memuat data tamu…</p>}
      {isMockApi && <p className="text-xs text-accent">Mode mock API (VITE_API_URL kosong)</p>}
    </main>
  );
}
