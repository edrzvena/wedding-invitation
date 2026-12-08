# Wedding Invitation

Single-page digital wedding invitation with personal guest links, RSVP, and a wishes wall.

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS v4
- **API:** Google Apps Script Web App (`apps-script/Code.gs`)
- **Database:** Google Sheets (`Tamu` and `RSVP` tabs)

## Project structure

```
src/
  content.ts        all invitation copy & event data (edit here)
  lib/api.ts        fetchGuest, fetchWishes, postRsvp
  lib/mockApi.ts    in-memory API used when VITE_API_URL is empty
  lib/useGuest.ts   reads ?to=<slug> and resolves the guest
  sections/         page sections (phase 2)
  components/       shared UI (phase 2+)
apps-script/
  Code.gs           doGet / doPost + sheet setup
```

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
- `CONFIG.ALLOW_UNREGISTERED_RSVP` (default `false`) controls whether visitors without a valid personal link may RSVP.
- User text starting with `= + - @` is escaped to prevent spreadsheet formula injection.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check only |
