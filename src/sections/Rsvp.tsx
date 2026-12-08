import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { content } from "../content";
import { Minus, Plus } from "../components/Icons";
import { SplitSection } from "../components/SplitSection";
import { ApiError, MAX_PARTY_SIZE, MAX_WISH_LENGTH, postRsvp } from "../lib/api";
import { formatDate } from "../lib/format";
import type { Attendance, Guest, RsvpStatus } from "../lib/types";

interface RsvpProps {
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
    <div className="rounded-[var(--radius-card)] bg-paper p-7 lg:p-9" role="status">
      <p className="text-sm text-ink-soft">Konfirmasi terakhir kamu</p>
      <p className="mt-2 font-display text-[2rem] leading-tight font-medium">
        {attending ? `Hadir, ${status.jumlah} orang` : "Berhalangan hadir"}
      </p>
      <p className="mt-3 text-base leading-relaxed text-ink-soft">
        {attending ? "Terima kasih, sampai jumpa di hari bahagia kami." : "Terima kasih atas doa dan kabarnya."}
      </p>
      <button type="button" onClick={onEdit} className="btn-secondary mt-6">
        Ubah jawaban
      </button>
    </div>
  );
}

function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-[var(--radius-card)] p-5 text-base leading-relaxed ${tone === "error" ? "bg-danger/8 text-danger" : "bg-paper text-ink-soft"}`}
    >
      {children}
    </div>
  );
}

export function Rsvp({ slug, guest, guestLoading, guestFailed, onRetryGuest, onSubmitted }: RsvpProps) {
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
    <Notice tone="error">
      Data undangan belum berhasil dimuat. Periksa koneksi internet kamu, lalu coba lagi.
      <button type="button" onClick={onRetryGuest} disabled={guestLoading} className="text-link mt-2 flex min-h-11 items-center text-sm">
        Coba lagi
      </button>
    </Notice>
  );

  let body;
  if (slug && guestLoading && !guest) {
    // Wait for a personal link to resolve, so a returning guest sees their status rather than an empty form.
    body = <p className="text-base text-ink-soft">Memuat data undangan…</p>;
  } else if (!canRsvp && guestFailed) {
    body = retryNotice;
  } else if (!canRsvp) {
    body = <Notice>{content.rsvp.unregisteredNotice}</Notice>;
  } else if (lastStatus && !editing) {
    body = <StatusCard status={lastStatus} onEdit={startEditing} />;
  } else {
    body = (
      <>
        {/* Personal link that failed to load: the guest can still RSVP, but offer to load their details. */}
        {guestFailed && <div className="mb-8">{retryNotice}</div>}
        <form onSubmit={submit} noValidate className="space-y-7">
          {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
          <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
            <label>
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} />
            </label>
          </div>

          <div>
            <label htmlFor={`${ids}-nama`} className="label">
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
              className="field"
              placeholder="Nama lengkap"
            />
            {errors.nama && (
              <p id={`${ids}-nama-error`} className="mt-2 text-sm text-danger">
                {errors.nama}
              </p>
            )}
          </div>

          <fieldset aria-describedby={errors.hadir ? `${ids}-hadir-error` : undefined}>
            <legend className="label">Kehadiran</legend>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["ya", "Hadir"],
                  ["tidak", "Tidak hadir"],
                ] as const
              ).map(([value, label], i) => (
                <label
                  key={value}
                  className={`flex min-h-12 cursor-pointer items-center justify-center rounded-[var(--radius-field)] border text-base font-medium transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                    form.hadir === value ? "border-ink bg-ink text-paper" : "border-rule bg-paper hover:border-ink/40"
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
              <p id={`${ids}-jumlah-label`} className="label">
                Jumlah orang
              </p>
              <div className="flex items-center gap-4" role="group" aria-labelledby={`${ids}-jumlah-label`}>
                <button
                  type="button"
                  onClick={() => update("jumlah", Math.max(1, form.jumlah - 1))}
                  disabled={form.jumlah <= 1}
                  aria-label="Kurangi"
                  className="flex size-12 items-center justify-center rounded-full border border-rule bg-paper transition-colors duration-150 hover:border-ink/40 disabled:opacity-40"
                >
                  <Minus />
                </button>
                <output aria-live="polite" className="w-8 text-center font-display text-3xl tabular-nums">
                  {form.jumlah}
                </output>
                <button
                  type="button"
                  onClick={() => update("jumlah", Math.min(MAX_PARTY_SIZE, form.jumlah + 1))}
                  disabled={form.jumlah >= MAX_PARTY_SIZE}
                  aria-label="Tambah"
                  className="flex size-12 items-center justify-center rounded-full border border-rule bg-paper transition-colors duration-150 hover:border-ink/40 disabled:opacity-40"
                >
                  <Plus />
                </button>
              </div>
              <p className="mt-2 text-sm text-ink-soft">Maksimal {MAX_PARTY_SIZE} orang, termasuk kamu.</p>
            </div>
          )}

          <div>
            <label htmlFor={`${ids}-ucapan`} className="label">
              Ucapan dan doa <span className="font-normal text-ink-soft">(opsional)</span>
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
            <div className="mt-2 flex justify-between gap-4 text-sm">
              <p id={`${ids}-ucapan-error`} className="text-danger">
                {errors.ucapan}
              </p>
              <p id={`${ids}-ucapan-count`} className={remaining < 0 ? "text-danger" : "text-ink-soft"}>
                {remaining} karakter tersisa
              </p>
            </div>
          </div>

          {serverError && <Notice tone="error">{serverError}</Notice>}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" disabled={sending} aria-busy={sending} className="btn-primary sm:min-w-56">
              {sending ? "Mengirim…" : "Kirim konfirmasi"}
            </button>
            {editing && lastStatus && (
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                Batal
              </button>
            )}
          </div>
        </form>
      </>
    );
  }

  return (
    <SplitSection
      sectionId="rsvp"
      id="rsvp-title"
      title={content.rsvp.title}
      intro={content.rsvp.intro}
      aside={
        content.rsvp.deadline && (
          <p className="text-base text-ink-soft">
            {content.rsvp.deadlineLabel}
            <span className="mt-1 block font-display text-[1.75rem] leading-tight text-ink lg:text-[2rem]">
              {formatDate(content.rsvp.deadline)}
            </span>
          </p>
        )
      }
      className="bg-paper-shade"
    >
      <div className="lg:max-w-xl">{body}</div>
    </SplitSection>
  );
}
