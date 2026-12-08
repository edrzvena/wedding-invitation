// Unit tests for apps-script/Code.gs. Run with: npm test
import assert from "node:assert/strict";
import path from "node:path";
import { test as t } from "node:test";
import { loadCodeGs } from "./gas-harness.mjs";

const CODE = path.join(import.meta.dirname, "../apps-script/Code.gs");

const gas = loadCodeGs(CODE);
gas.ctx.setup();
const tamu = gas.sheets.get("Tamu");
const rsvp = gas.sheets.get("RSVP");

t("setup creates headers and link formula", () => {
  assert.deepEqual(tamu.data[0], ["slug", "nama", "sesi", "link"]);
  assert.deepEqual(rsvp.data[0], ["timestamp", "slug", "nama", "hadir", "jumlah", "ucapan", "tampil"]);
  assert.match(tamu.formulas[0], /ARRAYFORMULA\(IF\(A2:A="", "", "http:\/\/localhost:5173\/\?to=" & A2:A\)\)/);
});

t("onEdit generates unique, accent-free slugs", () => {
  gas.typeName(2, "Budi Santoso");
  gas.typeName(3, "Budi Santoso");
  gas.typeName(4, "  Renée & Andrés (Bandung) ");
  assert.equal(tamu.data[1][0], "budi-santoso");
  assert.equal(tamu.data[2][0], "budi-santoso-2");
  assert.equal(tamu.data[3][0], "renee-andres-bandung");
});

t("onEdit keeps a manually edited slug", () => {
  tamu.set(5, 1, "custom-slug");
  gas.typeName(5, "Someone Else");
  assert.equal(tamu.data[4][0], "custom-slug");
});

t("guest lookup: found, case-insensitive, unknown, empty, slug without name", () => {
  tamu.set(2, 3, "resepsi");
  assert.deepEqual(gas.get({ action: "guest", slug: " Budi-Santoso " }), { ok: true, nama: "Budi Santoso", sesi: "resepsi", rsvp: null });
  assert.equal(gas.get({ action: "guest", slug: "budi-santoso-2" }).sesi, "keduanya"); // missing sesi defaults
  assert.equal(gas.get({ action: "guest", slug: "nobody" }).notFound, true);
  assert.equal(gas.get({ action: "guest" }).notFound, true);
  tamu.set(6, 1, "ghost");
  assert.equal(gas.get({ action: "guest", slug: "ghost" }).notFound, true);
});

t("unknown action is rejected", () => {
  assert.equal(gas.get({ action: "list" }).ok, false);
  assert.equal(gas.post({ action: "drop" }).ok, false);
  assert.equal(gas.post("not json").ok, false);
});

const base = { action: "rsvp", slug: "budi-santoso", nama: "Budi Santoso", hadir: "ya", jumlah: 2, ucapan: "Selamat!", website: "" };

t("validation: name, attendance, party size, wish length", () => {
  assert.equal(gas.post({ ...base, nama: " " }).error, "Nama wajib diisi");
  assert.equal(gas.post({ ...base, hadir: "maybe" }).error, "Pilih konfirmasi kehadiran");
  assert.match(gas.post({ ...base, jumlah: 6 }).error, /Jumlah orang/);
  assert.match(gas.post({ ...base, jumlah: 0 }).error, /Jumlah orang/);
  assert.match(gas.post({ ...base, ucapan: "x".repeat(301) }).error, /maksimal 300/);
  assert.equal(rsvp.data.length, 1, "nothing written");
});

t("unregistered slug is rejected when ALLOW_UNREGISTERED_RSVP is false", () => {
  gas.ctx.CONFIG.ALLOW_UNREGISTERED_RSVP = false;
  assert.match(gas.post({ ...base, slug: "nobody" }).error, /tidak dikenali/);
  assert.match(gas.post({ ...base, slug: "" }).error, /tidak dikenali/);
  assert.equal(rsvp.data.length, 1, "nothing written");
  gas.ctx.CONFIG.ALLOW_UNREGISTERED_RSVP = true;
});

t("unregistered visitors can RSVP by name (default), stored without a slug", () => {
  assert.equal(gas.ctx.CONFIG.ALLOW_UNREGISTERED_RSVP, true, "default must match content.rsvp.allowUnregistered");
  assert.deepEqual(gas.post({ ...base, slug: "typo-slug", nama: "Tamu Umum", ucapan: "" }), { ok: true });
  const row = rsvp.data.at(-1);
  assert.equal(row[1], "", "unknown slug is not stored");
  assert.equal(row[2], "Tamu Umum");
  assert.match(gas.post({ ...base, slug: "", nama: "tamu umum", ucapan: "" }).error, /baru saja terkirim/, "dedupe by name, case-insensitive");
  assert.deepEqual(gas.post({ ...base, slug: "", nama: "Tamu Lain", ucapan: "" }), { ok: true }, "different name is fine");
  rsvp.data.splice(1); // reset RSVP rows for the next tests
  rsvp.raw = [];
});

t("honeypot silently drops the request", () => {
  assert.deepEqual(gas.post({ ...base, website: "http://spam" }), { ok: true });
  assert.equal(rsvp.data.length, 1);
});

t("valid RSVP is stored and reflected in guest lookup", () => {
  assert.deepEqual(gas.post(base), { ok: true });
  const row = rsvp.data[1];
  assert.equal(row[1], "budi-santoso");
  assert.equal(row[3], "ya");
  assert.equal(row[4], 2);
  assert.equal(row[6], true);
  assert.deepEqual(gas.get({ action: "guest", slug: "budi-santoso" }).rsvp, { hadir: "ya", jumlah: 2 });
});

t("duplicate submit within 30s is blocked, allowed after", () => {
  assert.match(gas.post(base).error, /baru saja terkirim/);
  gas.advance(31_000);
  assert.deepEqual(gas.post({ ...base, hadir: "tidak", jumlah: 4, ucapan: "" }), { ok: true });
  assert.equal(rsvp.data.at(-1)[4], 0, "jumlah forced to 0 when not attending");
  assert.deepEqual(gas.get({ action: "guest", slug: "budi-santoso" }).rsvp, { hadir: "tidak", jumlah: 0 }, "latest RSVP wins");
});

t("user text is written as plain text (formula injection, auto-dates)", () => {
  gas.advance(31_000);
  gas.post({ ...base, slug: "budi-santoso-2", nama: "=HYPERLINK(\"x\")", ucapan: "+cmd" });
  const raw = rsvp.raw.at(-1);
  assert.equal(raw[2], "'=HYPERLINK(\"x\")");
  assert.equal(raw[5], "'+cmd");
  assert.equal(rsvp.data.at(-1)[5], "+cmd", "stored value has no apostrophe");
  gas.advance(31_000);
  gas.post({ ...base, ucapan: "" });
  assert.equal(rsvp.raw.at(-1)[5], "", "empty wish stays empty");
});

t("wishes: newest first, hidden rows and empty wishes excluded, paginated", () => {
  for (let i = 0; i < 12; i++) rsvp.appendRow([new Date(Date.UTC(2027, 0, 1, 0, i)), "x", `Tamu ${i}`, "ya", 1, `Ucapan ${i}`, i === 5 ? false : "TRUE"]);
  gas.ctx.bumpWishesVersion_();
  const p1 = gas.get({ action: "wishes", page: "1" });
  assert.equal(p1.ok, true);
  assert.equal(p1.items.length, 10);
  assert.equal(p1.items[0].nama, "Tamu 11");
  assert.ok(!p1.items.some((w) => w.nama === "Tamu 5"), "tampil=FALSE hidden");
  assert.ok(!p1.items.some((w) => w.ucapan === ""), "empty wishes skipped");
  assert.match(p1.items[0].waktu, /^2027-01-01T00:11:00/);
  const p2 = gas.get({ action: "wishes", page: "2" });
  assert.equal(p1.total, p2.total);
  assert.equal(p1.total, 13); // 11 visible seeded + "Selamat!" + "+cmd"
  assert.equal(p2.items.length, 3);
  assert.equal(gas.get({ action: "wishes", page: "abc" }).items.length, 10, "bad page falls back to 1");
});

t("wishes cache is invalidated by a new wish", () => {
  const before = gas.get({ action: "wishes", page: "1" }).total;
  gas.advance(31_000);
  gas.post({ ...base, ucapan: "Doa terbaik" });
  const after = gas.get({ action: "wishes", page: "1" });
  assert.equal(after.total, before + 1);
  assert.equal(after.items[0].ucapan, "Doa terbaik");
});

t("control characters are stripped and long names capped", () => {
  gas.advance(31_000);
  gas.post({ ...base, nama: "Budi\u0000\u0007 " + "x".repeat(80), ucapan: "ok" });
  const row = rsvp.data.at(-1);
  assert.ok(!/[\u0000\u0007]/.test(row[2]));
  assert.equal(row[2].length, 60);
});

