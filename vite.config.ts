import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { content } from "./src/content";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Fills the %SITE_*% placeholders in index.html from src/content.ts, so titles and the WhatsApp
 * preview never drift from the page content.
 *
 * og:image must be absolute for WhatsApp. The site URL comes from VITE_SITE_URL, or from
 * VERCEL_PROJECT_PRODUCTION_URL which Vercel sets automatically.
 */
function siteMeta(siteUrl: string, isBuild: boolean): Plugin {
  return {
    name: "site-meta",
    transformIndexHtml(html) {
      const date = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: content.meta.timeZone,
      }).format(new Date(content.events[0]!.start));

      const ogPath = "public/og.jpg";
      const version = existsSync(ogPath)
        ? createHash("sha1").update(readFileSync(ogPath)).digest("hex").slice(0, 8)
        : "0";
      if (isBuild && !siteUrl) {
        console.warn(
          "\n⚠ VITE_SITE_URL is not set: og:image will be relative and WhatsApp may show no preview image.\n",
        );
      }

      // Preload the hero photo: it sits under the cover and is the page's LCP image once opened.
      const manifestPath = "src/generated/images.json";
      const hero = existsSync(manifestPath)
        ? (JSON.parse(readFileSync(manifestPath, "utf8")) as { hero?: { src: string; srcSet: string } }).hero
        : undefined;
      const heroPreload = hero
        ? `<link rel="preload" as="image" href="${hero.src}" imagesrcset="${hero.srcSet}" imagesizes="(min-width: 1024px) 50vw, 100vw" fetchpriority="high" />`
        : "";

      const values: Record<string, string> = {
        SITE_TITLE: content.meta.title,
        SITE_DESCRIPTION: content.meta.description,
        SITE_OG_DESCRIPTION: `${date} · ${content.meta.description}`,
        SITE_OG_IMAGE: `${siteUrl}/og.jpg?v=${version}`,
      };
      return html
        .replace(/%(SITE_[A-Z_]+)%/g, (match, key: string) => (key in values ? escapeHtml(values[key]!) : match))
        .replace("<!-- %HERO_PRELOAD% -->", heroPreload);
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isBuild = command === "build";

  // Never ship a build that would silently store RSVPs in the in-memory mock.
  if (isBuild && !env.VITE_API_URL?.trim() && env.VITE_USE_MOCK !== "true") {
    throw new Error(
      "VITE_API_URL is required for production builds (the Apps Script /exec URL). " +
        "For a local preview with fake data, run: VITE_USE_MOCK=true npm run build",
    );
  }

  const vercelUrl = env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "";
  const siteUrl = (env.VITE_SITE_URL?.trim() || vercelUrl).replace(/\/+$/, "");

  return {
    plugins: [react(), tailwindcss(), siteMeta(siteUrl, isBuild)],
  };
});
