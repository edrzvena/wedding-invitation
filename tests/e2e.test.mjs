/**
 * End-to-end tests: the real frontend talks to the real Code.gs (running in a VM), wired together
 * by Playwright request routing. Uses the locally installed Google Chrome.
 * Run with: npm run test:e2e
 */
import assert from "node:assert/strict";
import path from "node:path";
import { after, test as t } from "node:test";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { loadCodeGs } from "./gas-harness.mjs";

const ROOT = path.join(import.meta.dirname, "..");
const CODE = path.join(ROOT, "apps-script/Code.gs");

process.env.VITE_API_URL = "https://script.google.com/macros/s/TEST/exec";
const server = await createServer({ root: ROOT, logLevel: "error", server: { port: 0 } });
await server.listen();
const APP = server.resolvedUrls.local[0].replace(/\/$/, "");
const gas = loadCodeGs(CODE);
gas.ctx.setup();
gas.typeName(2, "Budi Santoso");
gas.typeName(3, "Siti Rahma & Keluarga");

let mode = "ok"; // "ok" | "down"
const seen = { posts: [], preflights: 0 };

async function wire(page) {
  await page.route("https://script.google.com/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") seen.preflights++;
    if (mode === "down") return route.abort("internetdisconnected");
    const url = new URL(req.url());
    const headers = { "content-type": "application/json", "access-control-allow-origin": "*" };
    if (req.method() === "GET") {
      return route.fulfill({ status: 200, headers, body: JSON.stringify(gas.get(Object.fromEntries(url.searchParams))) });
    }
    seen.posts.push({ contentType: req.headers()["content-type"], body: req.postData() });
    return route.fulfill({ status: 200, headers, body: JSON.stringify(gas.post(req.postData())) });
  });
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const newPage = async () => {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true })).newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e)));
  await wire(p);
  return p;
};
const open = async (p, query) => {
  await p.goto(`${APP}/${query}`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Buka Undangan" }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  await p.locator("#rsvp").scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
};
after(async () => {
  await browser.close();
  await server.close();
});

t("registered guest: name on cover, RSVP stored in sheet via text/plain POST", async () => {
  const p = await newPage();
  await p.goto(`${APP}/?to=budi-santoso`, { waitUntil: "networkidle" });
  assert.equal((await p.locator('[aria-live="polite"]').first().textContent()).trim(), "Budi Santoso");
  await p.getByRole("button", { name: "Buka Undangan" }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  await p.locator("#rsvp").scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  await p.getByText("Hadir", { exact: true }).click();
  await p.getByRole("button", { name: "Tambah" }).click();
  await p.getByRole("button", { name: "Tambah" }).click();
  await p.getByRole("textbox", { name: /Ucapan/ }).fill("1/2 doa terbaik untuk kalian");
  await p.getByRole("button", { name: "Kirim konfirmasi" }).click();
  await p.locator("#rsvp [role=status]").waitFor();
  assert.match(await p.locator("#rsvp [role=status]").textContent(), /Hadir, 3 orang/);

  const row = gas.sheets.get("RSVP").data.at(-1);
  assert.deepEqual([row[1], row[2], row[3], row[4], row[5]], ["budi-santoso", "Budi Santoso", "ya", 3, "1/2 doa terbaik untuk kalian"]);
  assert.match(seen.posts.at(-1).contentType, /^text\/plain/);
  assert.equal(seen.preflights, 0, "no CORS preflight");

  // New wish is pulled out as the featured quote at the top of the wall
  const first = p.locator('section[aria-labelledby="wishes-title"] figure').first();
  await first.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  assert.match(await first.textContent(), /1\/2 doa terbaik.*Budi Santoso/);
  assert.deepEqual(p.errors, []);
});

t("returning guest sees last status; 'Ubah jawaban' prefills previous answer", async () => {
  const p = await newPage();
  await open(p, "?to=budi-santoso");
  await p.getByRole("button", { name: "Ubah jawaban" }).click();
  assert.equal(await p.locator('input[name="hadir"][value="ya"]').isChecked(), true);
  assert.equal((await p.locator("#rsvp output").textContent()).trim(), "3");
});

t("server-side duplicate guard surfaces a clear error", async () => {
  const p = await newPage();
  await open(p, "?to=budi-santoso");
  await p.getByRole("button", { name: "Ubah jawaban" }).click();
  await p.getByText("Tidak hadir", { exact: true }).click();
  await p.getByRole("button", { name: "Kirim konfirmasi" }).click();
  await p.locator("#rsvp [role=alert]").waitFor();
  assert.match(await p.locator("#rsvp [role=alert]").textContent(), /baru saja terkirim/);
  gas.advance(31_000);
  await p.getByRole("button", { name: "Kirim konfirmasi" }).click();
  await p.locator("#rsvp [role=status]").waitFor();
  assert.match(await p.locator("#rsvp [role=status]").textContent(), /Berhalangan hadir/);
});

t("unknown slug: generic greeting, visitor can still RSVP with a typed name", async () => {
  const p = await newPage();
  await p.goto(`${APP}/?to=orang-asing`, { waitUntil: "networkidle" });
  assert.equal((await p.locator('[aria-live="polite"]').first().textContent()).trim(), "Bapak/Ibu/Saudara/i");
  await p.getByRole("button", { name: "Buka Undangan" }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  await p.locator("#rsvp").scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  const name = p.getByRole("textbox", { name: "Nama" });
  assert.equal(await name.inputValue(), "");
  await name.fill("Pak RT");
  await p.getByText("Tidak hadir", { exact: true }).click();
  await p.getByRole("button", { name: "Kirim konfirmasi" }).click();
  await p.locator("#rsvp [role=status]").waitFor();
  const row = gas.sheets.get("RSVP").data.at(-1);
  assert.deepEqual([row[1], row[2], row[3], row[4]], ["", "Pak RT", "tidak", 0]);
});

t("API down: retry notice above a still-usable form, recovers on retry", async () => {
  mode = "down";
  const p = await newPage();
  await open(p, "?to=siti-rahma-keluarga");
  const alert = p.locator("#rsvp [role=alert]");
  assert.match(await alert.textContent(), /belum berhasil dimuat/);
  assert.equal(await p.getByRole("textbox", { name: "Nama" }).inputValue(), "", "form still usable while offline");
  const wishesAlert = p.locator('section[aria-labelledby="wishes-title"] [role=alert]');
  assert.match(await wishesAlert.textContent(), /Tidak dapat terhubung/);
  mode = "ok";
  await alert.getByRole("button", { name: "Coba lagi" }).click();
  await alert.waitFor({ state: "detached" });
  assert.equal(await p.getByRole("textbox", { name: "Nama" }).inputValue(), "Siti Rahma & Keluarga");
});

t("cached guest renders instantly on reload even with the API down", async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await wire(p);
  await p.goto(`${APP}/?to=budi-santoso`, { waitUntil: "networkidle" });
  mode = "down";
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForTimeout(300);
  assert.equal((await p.locator('[aria-live="polite"]').first().textContent()).trim(), "Budi Santoso");
  mode = "ok";
});

t("love story renders every moment from content.ts", async () => {
  const p = await newPage();
  await open(p, "?to=budi-santoso");
  const items = p.locator('section[aria-labelledby="story-title"] li');
  assert.equal(await items.count(), 3);
  assert.match(await items.first().textContent(), /Maret 2019.*Pertama bertemu/);
});

t("gift account: 'Salin nomor' copies the raw number and confirms", async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  await wire(p);
  await p.goto(`${APP}/?to=budi-santoso`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Buka Undangan" }).click();
  await p.getByRole("dialog").waitFor({ state: "detached" });
  const section = p.locator('section[aria-labelledby="gifts-title"]');
  await section.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  assert.match(await section.textContent(), /1234 5678 90/);
  const button = section.getByRole("button", { name: "Salin nomor" }).first();
  await button.click();
  await section.getByRole("button", { name: "Tersalin" }).waitFor();
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), "1234567890");
});

for (const [label, width, height] of [["desktop", 1440, 900], ["tablet", 768, 1024], ["phone", 360, 740]]) {
  t(`${label} (${width}px): full-width layout without horizontal scrolling`, async () => {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const p = await ctx.newPage();
    await wire(p);
    await p.goto(`${APP}/?to=budi-santoso`, { waitUntil: "networkidle" });
    await p.getByRole("button", { name: "Buka Undangan" }).click();
    await p.getByRole("dialog").waitFor({ state: "detached" });
    const layout = await p.evaluate(() => {
      const main = document.querySelector("main").getBoundingClientRect();
      const img = document.querySelector('section[aria-label="Pembuka"] img').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth - innerWidth, mainWidth: main.width, photoLeft: img.left };
    });
    assert.equal(layout.overflow, 0, "no horizontal scroll");
    assert.equal(layout.mainWidth, width, "main spans the viewport");
    if (width >= 1024) assert.ok(layout.photoLeft >= width / 2 - 40, "hero photo sits on the right page");
    else assert.ok(layout.photoLeft <= 0, "hero photo is full-bleed");
    await ctx.close();
  });
}
