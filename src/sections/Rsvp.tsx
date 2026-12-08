import { useEffect, useId, useState, type FormEvent } from "react";
import { content } from "../content";
import { Minus, Plus } from "../components/Icons";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { ApiError, MAX_PARTY_SIZE, MAX_WISH_LENGTH, postRsvp } from "../lib/api";
import type { Attendance, Guest, RsvpStatus } from "../lib/types";

interface RsvpProps {
  index: number;
  slug: string;
  guest: Guest | null;
  guestLoading: boolean;
  /** The guest lookup failed (network/server), as opposed to an unknown slug. */
  guestFailed: boolean;
  onRetryGuest: () => void;
  /** Called after a successful submit; `withWish` tells the wishes list to refresh. */
  onSubmitted: (withWish: boolean) => void;
}

interface FormState {
  nama: string;
  hadir: Attendance | "";
  jumlah: number;
  ucapan: string;
  website: string;
}

type Errors = Partial<Record<"nama" | "hadir" | "ucapan", string>>;

function validate(form: FormState): Errors {
  const errors: Errors = {};
  const nama = form.nama.trim();
  if (nama.length < 2) errors.nama = "Nama minimal 2 karakter.";
  else if (nama.length > 60) errors.nama = "Nama maksimal 60 karakter.";
  if (!form.hadir) errors.hadir = "Pilih salah satu.";
  if (form.ucapan.trim().length > MAX_WISH_LENGTH) errors.ucapan = `Ucapan maksimal ${MAX_WISH_LENGTH} karakter.`;
  return errors;
}

function StatusCard({ status, onEdit }: { status: RsvpStatus; onEdit: () => void }) {
  const attending = status.hadir === "ya";
  return (
    <div className="border border-line bg-paper p-7 text-center" role="status">
      <p className="eyebrow text-ink-muted">Konfirmasi terakhir kamu</p>
      <p className="mt-4 font-display text-3xl italic">{attending ? "Insya Allah hadir" : "Berhalangan hadir"}</p>
      {attending && <p className="mt-2 text-sm text-ink-muted">{status.jumlah} orang</p>}
      <p className="mt-5 text-sm leading-relaxed text-ink-muted">
        {attending ? "Terima kasih, sampai jumpa di hari bahagia kami." : "Terima kasih atas doa dan kabarnya."}
      </p>
      <button type="button" onClick={onEdit} className="link-underline mt-4 min-h-11 text-sm">
        Ubah jawaban
      </button>
    </div>
  );
}

export function Rsvp({ index, slug, guest, guestLoading, guestFailed, onRetryGuest, onSubmitted }: RsvpProps) {
  const ids = useId();
  const [form, setForm] = useState<FormState>({ nama: guest?.nama ?? "", hadir: "", jumlah: 1, ucapan: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [lastStatus, setLastStatus] = useState<RsvpStatus | null>(guest?.rsvp ?? null);
  const [editing, setEditing] = useState(false);

  // The guest usually resolves after the first render: prefill the name unless the user already typed.
  useEffect(() => {
    if (!guest) return;
    setForm((f) => (f.nama ? f : { ...f, nama: guest.nama }));
    setLastStatus((s) => s ?? guest.rsvp);
  }, [guest]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const found = validate(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length > 0) {
      document.getElementById(`${ids}-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setSending(true);
    try {
      const hadir = form.hadir as Attendance;
      const jumlah = hadir === "ya" ? form.jumlah : 0;
      const ucapan = form.ucapan.trim();
      await postRsvp({ slug, nama: form.nama.trim(), hadir, jumlah, ucapan, website: form.website });
      setLastStatus({ hadir, jumlah });
      setEditing(false);
      setForm((f) => ({ ...f, ucapan: "" }));
      onSubmitted(ucapan.length > 0);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Gagal mengirim. Coba lagi sebentar.");
    } finally {
      setSending(false);
    }
  };

  const canRsvp = Boolean(guest) || content.rsvp.allowUnregistered;
  const remaining = MAX_WISH_LENGTH - form.ucapan.trim().length;

  // Changing an answer starts from the previous one instead of an empty form.
  const startEditing = () => {
    if (lastStatus) {
      setForm((f) => ({ ...f, hadir: lastStatus.hadir, jumlah: lastStatus.jumlah > 0 ? lastStatus.jumlah : 1 }));
    }
    setErrors({});
    setServerError("");
    setEditing(true);
  };

  const retryNotice = (
    <div className="border-l-2 border-danger pl-5" role="alert">
      <p className="text-[0.9375rem] leading-relaxed text-ink-muted">
        Data undangan belum berhasil dimuat. Periksa koneksi internet kamu, lalu coba lagi.
      </p>
      <button type="button" onClick={onRetryGuest} disabled={guestLoading} className="link-underline mt-2 min-h-11 text-sm">
        Coba lagi
      </button>
    </div>
  );

  let body;
  if (slug && guestLoading && !guest) {
    // Wait for a personal link to resolve, so a returning guest sees their status rather than an empty form.
    body = <p className="text-sm text-ink-muted">Memuat data undangan…</p>;
  } else if (!canRsvp && guestFailed) {
    body = retryNotice;
  } else if (!canRsvp) {
    body = <p className="border-l-2 border-accent pl-5 text-[0.9375rem] leading-relaxed text-ink-muted">{content.rsvp.unregisteredNotice}</p>;
  } else if (lastStatus && !editing) {
    body = <StatusCard status={lastStatus} onEdit={startEditing} />;
  } else {
    body = (
      <>
      {/* Personal link that failed to load: the guest can still RSVP, but offer to load their details. */}
      {guestFailed && <div className="mb-10">{retryNotice}</div>}
      <form onSubmit={submit} noValidate className="space-y-9">
        {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} />
          </label>
        </div>

        <div>
          <label htmlFor={`${ids}-nama`} className="eyebrow text-ink-muted">
            Nama
          </label>
          <input
            id={`${ids}-nama`}
            type="text"
            autoComplete="name"
            maxLength={60}
            value={form.nama}
            onChange={(e) => update("nama", e.target.value)}
            aria-invalid={Boolean(errors.nama)}
            aria-describedby={errors.nama ? `${ids}-nama-error` : undefined}
            className="field font-display text-2xl"
            placeholder="Nama lengkap"
          />
          {errors.nama && (
            <p id={`${ids}-nama-error`} className="mt-2 text-sm text-danger">
              {errors.nama}
            </p>
          )}
        </div>

        <fieldset aria-describedby={errors.hadir ? `${ids}-hadir-error` : undefined}>
          <legend className="eyebrow text-ink-muted">Kehadiran</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(
              [
                ["ya", "Hadir"],
                ["tidak", "Tidak hadir"],
              ] as const
            ).map(([value, label], i) => (
              <label
                key={value}
                className={`flex min-h-12 cursor-pointer items-center justify-center border text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                  form.hadir === value ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"
                }`}
              >
                <input
                  id={i === 0 ? `${ids}-hadir` : undefined}
                  type="radio"
                  name="hadir"
                  value={value}
                  checked={form.hadir === value}
                  onChange={() => update("hadir", value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
          {errors.hadir && (
            <p id={`${ids}-hadir-error`} className="mt-2 text-sm text-danger">
              {errors.hadir}
            </p>
          )}
        </fieldset>

        {form.hadir === "ya" && (
          <div>
            <p id={`${ids}-jumlah-label`} className="eyebrow text-ink-muted">
              Jumlah orang
            </p>
            <div className="mt-3 flex items-center justify-between border-b border-line" role="group" aria-labelledby={`${ids}-jumlah-label`}>
              <button
                type="button"
                onClick={() => update("jumlah", Math.max(1, form.jumlah - 1))}
                disabled={form.jumlah <= 1}
                aria-label="Kurangi"
                className="flex size-12 items-center justify-center disabled:opacity-30"
              >
                <Minus />
              </button>
              <output aria-live="polite" className="font-display text-3xl tabular-nums lining-nums">
                {form.jumlah}
              </output>
              <button
                type="button"
                onClick={() => update("jumlah", Math.min(MAX_PARTY_SIZE, form.jumlah + 1))}
                disabled={form.jumlah >= MAX_PARTY_SIZE}
                aria-label="Tambah"
                className="flex size-12 items-center justify-center disabled:opacity-30"
              >
                <Plus />
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-muted">Maksimal {MAX_PARTY_SIZE} orang, termasuk kamu.</p>
          </div>
        )}

        <div>
          <label htmlFor={`${ids}-ucapan`} className="eyebrow text-ink-muted">
            Ucapan & doa <span className="normal-case tracking-normal">(opsional)</span>
          </label>
          <textarea
            id={`${ids}-ucapan`}
            rows={4}
            value={form.ucapan}
            onChange={(e) => update("ucapan", e.target.value)}
            aria-invalid={Boolean(errors.ucapan)}
            aria-describedby={`${ids}-ucapan-count${errors.ucapan ? ` ${ids}-ucapan-error` : ""}`}
            className="field resize-none leading-relaxed"
            placeholder="Tulis doa terbaikmu untuk kami"
          />
          <div className="mt-2 flex justify-between gap-4 text-xs">
            <p id={`${ids}-ucapan-error`} className="text-danger">
              {errors.ucapan}
            </p>
            <p id={`${ids}-ucapan-count`} className={remaining < 0 ? "text-danger" : "text-ink-muted"}>
              {remaining} karakter tersisa
            </p>
          </div>
        </div>

        {serverError && (
          <p role="alert" className="border-l-2 border-danger pl-4 text-sm text-danger">
            {serverError}
          </p>
        )}

        <div className="space-y-3">
          <button type="submit" disabled={sending} aria-busy={sending} className="btn-solid w-full">
            {sending ? "Mengirim…" : "Kirim konfirmasi"}
          </button>
          {editing && lastStatus && (
            <button type="button" onClick={() => setEditing(false)} className="btn w-full text-ink-muted">
              Batal
            </button>
          )}
        </div>
      </form>
      </>
    );
  }

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="relative bg-paper px-7 py-24">
      <SectionTitle index={index} id="rsvp-title" label={content.rsvp.label} title={content.rsvp.title} />
      <Reveal>
        <p className="mt-6 mb-12 max-w-[34ch] text-[0.9375rem] leading-relaxed text-ink-muted">{content.rsvp.intro}</p>
        {body}
      </Reveal>
    </section>
  );
}
