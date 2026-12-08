import { useEffect, useRef, useState } from "react";
import { content, type GiftAccount } from "../content";
import { Check, Copy } from "../components/Icons";
import { SplitSection } from "../components/SplitSection";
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
    <li className="rounded-[var(--radius-card)] bg-paper p-7 lg:p-8">
      <p className="text-sm font-semibold">{account.provider}</p>
      {/* select-all: long-pressing selects the whole number when copying is blocked */}
      <p className="mt-2 font-display text-[1.75rem] leading-tight tabular-nums select-all">
        {groupDigits(account.number)}
      </p>
      <p className="mt-1 text-base text-ink-soft">a.n. {account.holder}</p>
      <button type="button" onClick={copy} className="btn-secondary mt-5">
        {state === "copied" ? <Check /> : <Copy />}
        {state === "copied" ? "Tersalin" : "Salin nomor"}
      </button>
      <p className="mt-2 min-h-5 text-sm text-ink-soft" aria-live="polite">
        {state === "failed" && "Tidak bisa menyalin otomatis. Tekan lama nomor di atas untuk menyalin."}
        {state === "copied" && <span className="sr-only">Nomor {account.provider} tersalin</span>}
      </p>
    </li>
  );
}

export function Gifts() {
  return (
    <SplitSection
      id="gifts-title"
      title={content.gifts.title}
      intro={content.gifts.intro}
      className="bg-paper-shade"
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {content.gifts.accounts.map((account) => (
          <AccountCard key={`${account.provider}-${account.number}`} account={account} />
        ))}
      </ul>
    </SplitSection>
  );
}
