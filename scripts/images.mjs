#!/usr/bin/env node
/**
 * Image pipeline: converts the couple's original photos into responsive WebP files
 * and writes a manifest the app reads (src/generated/images.json).
 *
 *   assets/photos/hero.(jpg|jpeg|png|webp|heic)    hero photo (portrait works best)
 *   assets/photos/groom.*  assets/photos/bride.*  profile photos
 *   assets/photos/og.*                             optional WhatsApp preview image (else cropped from hero)
 *   assets/photos/interlude.*                      optional full-bleed landscape photo near the end (skipped if missing)
 *   assets/photos/gallery/*                        up to 12 gallery photos, sorted by file name
 *   assets/photos/story/1.*, 2.*, …                one photo per love-story moment in content.ts (optional)
 *
 * Also writes the browser-tab icons from the couple's initials in src/content.ts
 * (public/favicon.svg, favicon-32.png for browsers without SVG icons, apple-touch-icon.png).
 *
 * Missing photos are replaced with neutral placeholders so the layout can be reviewed early.
 * Usage: npm run images
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { content } from "../src/content.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "assets/photos");
const OUT_DIR = path.join(ROOT, "public/images");
const MANIFEST = path.join(ROOT, "src/generated/images.json");
const OG_FILE = path.join(ROOT, "public/og.jpg");
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".avif", ".tif", ".tiff"];
const MAX_GALLERY = 12;
const QUALITY = 76;

const SINGLES = {
  hero: { widths: [480, 720, 960, 1440, 1920], placeholder: [1200, 1600], label: "Foto Hero" },
  groom: { widths: [400, 800], placeholder: [960, 1200], label: "Foto Mempelai Pria" },
  bride: { widths: [400, 800], placeholder: [960, 1200], label: "Foto Mempelai Wanita" },
};
const GALLERY_WIDTHS = [480, 960, 1440];
const STORY_WIDTHS = [480, 960];
const INTERLUDE_WIDTHS = [720, 1440, 2400];
const GALLERY_PLACEHOLDERS = [
  [1200, 1600], [1200, 1200], [1200, 1500], [1600, 1200], [1200, 1600], [1200, 1200],
];

function findSource(dir, name) {
  for (const ext of EXTENSIONS) {
    const file = path.join(dir, name + ext);
    if (existsSync(file)) return file;
  }
  return null;
}

function placeholderSvg(width, height, label, seed) {
  const tones = [
    ["#c9b8a3", "#8f7a66"],
    ["#b9a894", "#6f5f52"],
    ["#d3c4b0", "#9a8470"],
  ];
  const [from, to] = tones[seed % tones.length];
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <rect x="${width * 0.06}" y="${width * 0.06}" width="${width * 0.88}" height="${height - width * 0.12}"
        fill="none" stroke="#f7f3ec" stroke-opacity="0.35" stroke-width="2"/>
      <text x="50%" y="${height - width * 0.11}" text-anchor="middle" fill="#f7f3ec" fill-opacity="0.75"
        font-family="Georgia, serif" font-size="${Math.round(width / 34)}" letter-spacing="${Math.round(width / 160)}">${label.toUpperCase()} · PLACEHOLDER</text>
    </svg>`);
}

async function loadImage(source, fallback) {
  if (source) return { image: sharp(source, { failOn: "none" }).rotate(), placeholder: false };
  const [w, h, label, seed] = fallback;
  return { image: sharp(placeholderSvg(w, h, label, seed)), placeholder: true };
}

/** Writes one WebP per width and returns the manifest entry. */
async function processImage(name, source, widths, fallback) {
  const { image, placeholder } = await loadImage(source, fallback);
  const buffer = await image.toBuffer();
  const meta = await sharp(buffer).metadata();
  const { dominant } = await sharp(buffer).stats();
  const toHex = (n) => n.toString(16).padStart(2, "0");

  const usable = widths.filter((w) => w <= meta.width);
  if (usable.length === 0) usable.push(meta.width);

  const files = [];
  for (const width of usable) {
    const file = `${name}-${width}.webp`;
    await sharp(buffer).resize({ width }).webp({ quality: QUALITY }).toFile(path.join(OUT_DIR, file));
    files.push({ width, src: `/images/${file}` });
  }

  return {
    src: files.at(-1).src,
    srcSet: files.map((f) => `${f.src} ${f.width}w`).join(", "),
    width: meta.width,
    height: meta.height,
    color: `#${toHex(dominant.r)}${toHex(dominant.g)}${toHex(dominant.b)}`,
    placeholder,
    buffer,
  };
}

const escapeXml = (s) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * 1200×630 WhatsApp preview: og.* as-is if provided. Otherwise a two-page spread like the desktop
 * hero: names on paper on the left, the hero photo (uncropped portrait) on the right. Avoids
 * automatic landscape crops that can cut the couple out of a portrait photo.
 */
async function writeOgImage(heroBuffer) {
  const ogSource = findSource(SRC_DIR, "og");
  if (ogSource) {
    await sharp(ogSource).rotate().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(OG_FILE);
    return;
  }

  const W = 1200, H = 630, PHOTO_W = 480;
  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: content.meta.timeZone,
  }).format(new Date(content.events[0].start));

  // Rendered by librsvg with system fonts; Bodoni 72 ships with macOS (Georgia as fallback).
  const panel = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W - PHOTO_W}" height="${H}">
      <rect width="100%" height="100%" fill="#FAF9F6"/>
      <g fill="#1B2333" font-family="'Bodoni 72', Didot, Georgia, serif">
        <text x="72" y="250" font-size="92">${escapeXml(content.groom.nickname)}</text>
        <text x="76" y="318" font-size="44" fill="#4F5668">&amp;</text>
        <text x="72" y="410" font-size="92">${escapeXml(content.bride.nickname)}</text>
      </g>
      <text x="74" y="478" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#4F5668">${escapeXml(date)}</text>
    </svg>`);

  const photo = await sharp(heroBuffer).resize(PHOTO_W, H, { fit: "cover", position: "centre" }).toBuffer();

  await sharp({ create: { width: W, height: H, channels: 3, background: "#FAF9F6" } })
    .composite([{ input: panel, left: 0, top: 0 }, { input: photo, left: W - PHOTO_W, top: 0 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(OG_FILE);
}

/** Tab icon: the couple's initials in the display face, paper on ink, like the cover. */
async function writeIcons() {
  const initials = `${content.groom.nickname.trim()[0] ?? ""}&amp;${content.bride.nickname.trim()[0] ?? ""}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1B2333"/><text x="32" y="42" text-anchor="middle" font-family="'Bodoni Moda', 'Bodoni 72', Didot, Georgia, serif" font-size="26" fill="#FAF9F6">${initials}</text></svg>\n`;
  const PUBLIC = path.join(ROOT, "public");
  await writeFile(path.join(PUBLIC, "favicon.svg"), svg);
  // PNGs are rendered by librsvg with system fonts (Bodoni 72 ships with macOS, Georgia otherwise).
  await sharp(Buffer.from(svg), { density: 300 }).resize(32, 32).png().toFile(path.join(PUBLIC, "favicon-32.png"));
  // iOS home-screen icon: square, iOS rounds the corners itself.
  const square = svg.replace('rx="12"', 'rx="0"');
  await sharp(Buffer.from(square), { density: 600 }).resize(180, 180).png().toFile(path.join(PUBLIC, "apple-touch-icon.png"));
}

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(path.dirname(MANIFEST), { recursive: true });

  const manifest = { gallery: [], story: [] };
  let heroBuffer;
  let seed = 0;

  for (const [name, cfg] of Object.entries(SINGLES)) {
    const source = findSource(SRC_DIR, name);
    const { buffer, ...entry } = await processImage(name, source, cfg.widths, [...cfg.placeholder, cfg.label, seed++]);
    manifest[name] = entry;
    if (name === "hero") heroBuffer = buffer;
    console.log(`${source ? "✓" : "○ placeholder"}  ${name}`);
  }

  // Optional: no placeholder, the section is simply left out without a photo.
  const interludeSource = findSource(SRC_DIR, "interlude");
  if (interludeSource) {
    const { buffer: _buffer, ...entry } = await processImage("interlude", interludeSource, INTERLUDE_WIDTHS, null);
    manifest.interlude = entry;
  }
  console.log(`${interludeSource ? "✓" : "–  none"}  interlude`);

  const galleryDir = path.join(SRC_DIR, "gallery");
  const gallerySources = existsSync(galleryDir)
    ? (await readdir(galleryDir))
        .filter((f) => EXTENSIONS.includes(path.extname(f).toLowerCase()))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((f) => path.join(galleryDir, f))
    : [];

  if (gallerySources.length > MAX_GALLERY) {
    console.warn(`! ${gallerySources.length} gallery photos found, only the first ${MAX_GALLERY} are used.`);
  }

  const galleryInputs = gallerySources.length
    ? gallerySources.slice(0, MAX_GALLERY).map((src) => ({ src }))
    : GALLERY_PLACEHOLDERS.map((size, i) => ({ fallback: [...size, `Galeri ${i + 1}`, i] }));

  for (const [i, input] of galleryInputs.entries()) {
    const { buffer: _buffer, ...entry } = await processImage(`gallery-${i + 1}`, input.src ?? null, GALLERY_WIDTHS, input.fallback);
    manifest.gallery.push(entry);
  }
  console.log(`${gallerySources.length ? "✓" : "○ placeholder"}  gallery (${manifest.gallery.length})`);

  // Love story: story/1.jpg belongs to the first moment in content.ts, story/2.jpg to the second, …
  const storyDir = path.join(SRC_DIR, "story");
  const moments = content.story.enabled ? content.story.items : [];
  let realStory = 0;
  for (const [i] of moments.entries()) {
    const source = findSource(storyDir, String(i + 1));
    if (source) realStory++;
    const { buffer: _buffer, ...entry } = await processImage(`story-${i + 1}`, source, STORY_WIDTHS, [1200, 900, `Cerita ${i + 1}`, i + 1]);
    manifest.story.push(entry);
  }
  if (moments.length) console.log(`${realStory === moments.length ? "✓" : "○ placeholder"}  story (${realStory}/${moments.length} photos)`);

  await writeOgImage(heroBuffer);
  console.log("✓  public/og.jpg (1200×630)");

  await writeIcons();
  console.log("✓  public/favicon.svg, favicon-32.png, apple-touch-icon.png");

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`✓  ${path.relative(ROOT, MANIFEST)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
