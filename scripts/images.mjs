#!/usr/bin/env node
/**
 * Image pipeline: converts the couple's original photos into responsive WebP files
 * and writes a manifest the app reads (src/generated/images.json).
 *
 *   assets/photos/hero.(jpg|jpeg|png|webp|heic)    hero photo (portrait works best)
 *   assets/photos/groom.*  assets/photos/bride.*  profile photos
 *   assets/photos/og.*                             optional WhatsApp preview image (else cropped from hero)
 *   assets/photos/gallery/*                        up to 12 gallery photos, sorted by file name
 *   assets/photos/story/1.*, 2.*, …                one photo per love-story moment in content.ts (optional)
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
  hero: { widths: [480, 960, 1440, 1920], placeholder: [1200, 1600], label: "Foto Hero" },
  groom: { widths: [400, 800], placeholder: [960, 1200], label: "Foto Mempelai Pria" },
  bride: { widths: [400, 800], placeholder: [960, 1200], label: "Foto Mempelai Wanita" },
};
const GALLERY_WIDTHS = [480, 960, 1440];
const STORY_WIDTHS = [480, 960];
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

/** 1200×630 WhatsApp preview: og.* as-is if provided, otherwise the hero photo with the couple's names. */
async function writeOgImage(heroBuffer) {
  const ogSource = findSource(SRC_DIR, "og");
  if (ogSource) {
    await sharp(ogSource).rotate().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(OG_FILE);
    return;
  }

  const names = `${content.groom.nickname} &amp; ${content.bride.nickname}`;
  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: content.meta.timeZone,
  }).format(new Date(content.events[0].start));

  const overlay = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#1c1a17" stop-opacity="0.78"/>
          <stop offset="0.65" stop-color="#1c1a17" stop-opacity="0.25"/>
          <stop offset="1" stop-color="#1c1a17" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#shade)"/>
      <g fill="#f7f3ec" font-family="Georgia, serif">
        <text x="80" y="230" font-size="24" letter-spacing="8" fill-opacity="0.8">THE WEDDING OF</text>
        <text x="74" y="350" font-size="104" font-style="italic">${names.replace("&amp;", "<tspan fill='#e2a58c'>&amp;</tspan>")}</text>
        <rect x="80" y="400" width="72" height="1.5" fill-opacity="0.6"/>
        <text x="80" y="456" font-size="28" fill-opacity="0.9">${escapeXml(date)}</text>
      </g>
    </svg>`);

  await sharp(heroBuffer)
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .composite([{ input: overlay }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(OG_FILE);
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

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`✓  ${path.relative(ROOT, MANIFEST)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
