import { useEffect, useRef, useState } from "react";
import { content, type GiftAccount } from "../content";
import { Check, Copy } from "../components/Icons";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { copyText } from "../lib/clipboard";

/** "1234567890" → "1234 5678 90" for reading; the raw number is what gets copied. */
const groupDigits = (n: string) => n.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

function AccountCard({ account }: { account: GiftAccount }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await copyText(account.number.replace(/\s+/g, ""));
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  };

  return (
    <li className="border-t border-line py-7 first:border-t-0 first:pt-0">
      <p className="eyebrow text-ink-muted">{account.provider}</p>
      {/* select-all: long-pressing selects the whole number when copying is blocked */}
      <p className="mt-3 font-display text-[1.875rem] leading-none tracking-wide lining-nums tabular-nums select-all">
        {groupDigits(account.number)}
      </p>
      <p className="mt-2 text-sm text-ink-muted">a.n. {account.holder}</p>
      <button type="button" onClick={copy} className="btn-outline mt-5 w-full">
        {state === "copied" ? <Check /> : <Copy />}
        {state === "copied" ? "Tersalin" : "Salin nomor"}
      </button>
      <p className="mt-2 min-h-5 text-center text-xs text-ink-muted" aria-live="polite">
        {state === "failed" && "Tidak bisa menyalin otomatis. Tekan lama nomor di atas untuk menyalin."}
        {state === "copied" && <span className="sr-only">Nomor {account.provider} tersalin</span>}
      </p>
    </li>
  );
}

export function Gifts({ index }: { index: number }) {
  return (
    <section aria-labelledby="gifts-title" className="bg-paper px-7 py-24">
      <SectionTitle index={index} id="gifts-title" label={content.gifts.label} title={content.gifts.title} />
      <Reveal>
        <p className="mt-6 mb-12 max-w-[34ch] text-[0.9375rem] leading-relaxed text-ink-muted">{content.gifts.intro}</p>
        <ul className="border border-line bg-ivory p-7">
          {content.gifts.accounts.map((account) => (
            <AccountCard key={`${account.provider}-${account.number}`} account={account} />
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
