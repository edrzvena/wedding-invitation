# Original photos

Drop the original photos here, then run `npm run images`.

| File | Used for |
| --- | --- |
| `hero.jpg` | Full-bleed hero photo (portrait works best) |
| `groom.jpg`, `bride.jpg` | Couple profile photos |
| `interlude.jpg` (optional) | Full-bleed landscape photo before the closing; left out if missing |
| `og.jpg` (optional) | WhatsApp preview; otherwise cropped from `hero` |
| `gallery/*.jpg` | Up to 12 gallery photos, ordered by file name (`01.jpg`, `02.jpg`, …) |
| `story/1.jpg`, `story/2.jpg`, … | Love-story photos, one per moment in `src/content.ts` (in the same order) |

Any of jpg, jpeg, png, webp, heic, avif or tif works. Originals are git-ignored;
only the optimized WebP files in `public/images/` and `public/og.jpg` are committed.
