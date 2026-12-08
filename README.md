# Wedding Invitation

Single-page digital wedding invitation with personal guest links, RSVP, and a wishes wall.

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS v4
- **API:** Google Apps Script Web App (`apps-script/Code.gs`)
- **Database:** Google Sheets (`Tamu` and `RSVP` tabs)

## Project structure

```
src/
  content.ts          all invitation copy & event data (edit here)
  sections/           Cover, Hero, Couple, Story, Countdown, Event, Rundown, DressCode, Gallery, Rsvp, Wishes, Gifts, Interlude, Closing
  components/         Picture, SectionTitle, SplitSection, MusicToggle, Icons
  lib/api.ts          fetchGuest, fetchWishes, postRsvp
  lib/mockApi.ts      in-memory API used when VITE_API_URL is empty
  lib/useGuest.ts     reads ?to=<slug> and resolves the guest
  generated/          images.json manifest written by `npm run images`
apps-script/
  Code.gs             doGet / doPost + sheet setup
assets/photos/        original photos (git-ignored)
scripts/images.mjs    photo → responsive WebP + og.jpg pipeline
public/fonts/         self-hosted Bodoni Moda & Instrument Sans (OFL)
```

## Design direction

**A printed invitation**, not a landing page. Keep new work inside these rules so it does not drift
into generic AI-looking design.

| | Decision |
| --- | --- |
| Colour | `paper #FAF9F6`, `paper-shade #F0EEE8` (alternate sections), `ink #1B2333` (text and the one primary button style), `ink-soft #4F5668`, `night #141A26` (dark bands). One ink, no accent colour. |
| Type | Bodoni Moda (upright, optical size pinned) for names and headings; Instrument Sans for everything else. Sentence case everywhere. |
| Shape | Photos are square-cornered like prints; fields 8px; cards 12px; buttons are pills. Portraits and love-story photos sit in a paper mat (`Mount`); hero, interlude and gallery photos run without one. |
| Surface | Flat paper everywhere except the cover, which carries a faint scan of real paper fibres (`public/textures/paper.webp`). No CSS noise or grain. The gallery sits on night like prints in a darkened room, with short captions. |
| Motion | Only two: the opening (a print-sized window cut in the cover paper over the hero photo, which then widens to full screen while the photo settles; `src/lib/coverReveal.ts`), and a light parallax on the hero photo. No scroll-triggered fades, no envelopes. |
| Numbers | Real figures are the display moments: the wedding date set huge on the night band, event times as the largest thing on each card, the year beside each love-story moment. Never decorative numbering. |
| Avoid | Section numbers (01, 02…), tracked all-caps eyebrows above headings, coloured or italic accent words, decorative hairlines and ornaments, "A · B · C" meta strings, arrows on every button, vague tagline headings. |

## Editing the invitation

1. **Text & event data:** edit `src/content.ts` (names, parents, dates, venues, quote, love story,
   gift accounts, copy). Optional parts (love story, programme, dress code, digital envelope, gift
   address, live stream link) each have an `enabled` flag or can be left empty.
   The page title and WhatsApp preview tags in `index.html` are filled from it automatically.
2. **Photos:** put the originals in `assets/photos/` (see the README there) and run `npm run images`.
   This writes responsive WebP files to `public/images/`, `public/og.jpg` (WhatsApp preview with the
   couple's names), and `src/generated/images.json`. Until real photos exist, neutral placeholders are used.
3. **Music:** keep the original in `assets/audio/` (git-ignored) and save a compressed copy as
   `public/audio/song.m4a` (≤ 3 MB). Both are git-ignored (the song is copyrighted), so the file has to
   be provided to the deploy separately. Convert with e.g. `afconvert -f m4af -d aac -b 96000 -q 127 -s 0 assets/audio/<file>.mp3 public/audio/song.m4a`. It starts when the guest
   presses "Buka Undangan" and the floating button toggles it. If the file is missing, the button stays hidden.
4. The `og:image` URL carries a content hash (`?v=…`), so a new `og.jpg` automatically busts WhatsApp's cache.

## Local development

```bash
npm install
cp .env.example .env.local   # optional: leave VITE_API_URL empty to use the mock API
npm run dev
```

Open http://localhost:5173/?to=budi-santoso (in mock mode `budi-santoso` and `siti-rahma` exist).

Test on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the laptop's IP.

## Google Sheet + Apps Script setup

1. Create a new Google Sheet.
2. **Extensions → Apps Script**, replace the default file with the contents of `apps-script/Code.gs`, save.
3. In the editor, select the `setup` function and click **Run** (approve the permissions once).
   This creates the `Tamu` and `RSVP` tabs with headers, the `link` formula, and the `sesi` dropdown.
4. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the `/exec` URL into `.env.local`:
   ```
   VITE_API_URL=https://script.google.com/macros/s/XXXX/exec
   ```
6. After every change to `Code.gs`: **Manage deployments → Edit → Version: New version**. The URL stays the same.

### Managing guests

- Type the guest's name in column **nama** of `Tamu`; the **slug** fills in automatically (unique, e.g. `budi-santoso`, `budi-santoso-2`) and **link** is generated from it.
- You can still edit a slug by hand. Pick **sesi** from the dropdown.
- When the domain changes, update `CONFIG.BASE_URL` in `Code.gs` and re-run `setup` to refresh the link formula.

### Moderating wishes

Set the **tampil** cell of an `RSVP` row to `FALSE` to hide that wish. The wishes list is cached for 60 seconds.

### Spam protection

- Honeypot field (`website`), 300-character wish limit, 30-second duplicate guard per slug, `LockService` on writes.
- `CONFIG.ALLOW_UNREGISTERED_RSVP` (default `true`) lets visitors without a valid personal link RSVP with a
  typed name; their rows have an empty `slug`. Set it to `false` (and `content.rsvp.allowUnregistered`) to
  accept registered guests only.
- User text is stored as plain-text cells, which blocks formula injection and stops Sheets from
  turning wishes like `1/2` into dates.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | for builds | Apps Script `/exec` URL. `npm run build` **fails** without it, so a live site can never store RSVPs in the mock. |
| `VITE_SITE_URL` | recommended | Public URL (e.g. `https://raka-nadia.com`) for the absolute `og:image`. On Vercel it falls back to the production domain. |
| `VITE_USE_MOCK` | no | `true` builds against the mock API, for local previews only. |

## Testing

```bash
npm test            # Code.gs unit tests (in-memory fakes of the Apps Script services)
npm run test:e2e    # browser tests: real frontend ↔ real Code.gs, uses your installed Google Chrome
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check only |
| `npm test` | Run Code.gs unit tests |
| `npm run test:e2e` | Run end-to-end browser tests |
| `npm run images` | Regenerate optimized images and `og.jpg` from `assets/photos/` |
