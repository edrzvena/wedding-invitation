import { useEffect, useRef, useState } from "react";
import { content, type GiftAccount } from "../content";
import { Check, Copy } from "../components/Icons";
import { SplitSection } from "../components/SplitSection";
import { copyText } from "../lib/clipboard";

/** "1234567890" → "1234 5678 90" for reading; the raw number is what gets copied. */
const groupDigits = (n: string) => n.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

/** Copy button with its own "Tersalin" confirmation and a fallback hint when copying is blocked. */
function CopyButton({ text, label, what }: { text: string; label: string; what: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  };

  return (
    <div>
      <button type="button" onClick={copy} className="btn-secondary">
        {state === "copied" ? <Check /> : <Copy />}
        {state === "copied" ? "Tersalin" : label}
      </button>
      <p className="mt-2 min-h-5 text-sm text-ink-soft" aria-live="polite">
        {state === "failed" && "Tidak bisa menyalin otomatis. Tekan lama teks di atas untuk menyalin."}
        {state === "copied" && <span className="sr-only">{what} tersalin</span>}
      </p>
    </div>
  );
}

/** One account per row, like entries in a ledger: provider and holder, the number large, copy on the right. */
function AccountRow({ account }: { account: GiftAccount }) {
  return (
    <li className="py-6 sm:grid sm:grid-cols-[1fr_auto] sm:items-start sm:gap-6">
      <div>
        <p className="text-sm font-semibold">{account.provider}</p>
        {/* select-all: long-pressing selects the whole number when copying is blocked */}
        <p className="mt-1 font-display text-[1.75rem] leading-tight tabular-nums select-all lg:text-[2rem]">
          {groupDigits(account.number)}
        </p>
        <p className="mt-1 text-base text-ink-soft">a.n. {account.holder}</p>
      </div>
      <div className="mt-4 sm:mt-1">
        <CopyButton text={account.number.replace(/\s+/g, "")} label="Salin nomor" what={`Nomor ${account.provider}`} />
      </div>
    </li>
  );
}

function Shipping() {
  const { shipping } = content.gifts;
  const full = `${shipping.recipient} (${shipping.phone}), ${shipping.address}`;
  return (
    <div className="mt-12 rounded-[var(--radius-card)] bg-paper p-7 lg:mt-16 lg:p-9">
      <h3 className="font-display text-[1.75rem] leading-tight lg:text-[2rem]">{shipping.title}</h3>
      <address className="mt-4 text-base leading-relaxed not-italic select-all">
        <span className="block font-semibold">{shipping.recipient}</span>
        <span className="block text-ink-soft">{shipping.phone}</span>
        <span className="mt-1 block max-w-[44ch] text-ink-soft">{shipping.address}</span>
      </address>
      <div className="mt-5">
        <CopyButton text={full} label="Salin alamat" what="Alamat" />
      </div>
    </div>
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
      <ul className="divide-y divide-rule border-y border-rule">
        {content.gifts.accounts.map((account) => (
          <AccountRow key={`${account.provider}-${account.number}`} account={account} />
        ))}
      </ul>
      {content.gifts.shipping.enabled && <Shipping />}
    </SplitSection>
  );
}
