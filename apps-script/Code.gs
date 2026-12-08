/**
 * Wedding invitation API — Google Apps Script Web App backed by Google Sheets.
 *
 * Deploy: Deploy → New deployment → Web app
 *   Execute as: Me · Who has access: Anyone
 * After every change: Manage deployments → Edit → Version: New version (the /exec URL stays the same).
 *
 * Routes (Apps Script has no paths, so routing uses the `action` parameter):
 *   GET  ?action=guest&slug=budi-santoso → { ok, nama, sesi, rsvp: { hadir, jumlah } | null }
 *                                          or { ok: false, notFound: true } for unknown slugs
 *   GET  ?action=wishes&page=1           → { ok, items: [{ nama, ucapan, waktu }], total }
 *   POST text/plain JSON { action: "rsvp", slug, nama, hadir, jumlah, ucapan, website }
 *                                        → { ok: true } | { ok: false, error }
 */

var CONFIG = {
  /** Base URL used by the `link` column in the Tamu sheet. Change it when the domain is ready. */
  BASE_URL: 'http://localhost:5173/',
  /**
   * When true, visitors without a valid personal link can RSVP with a manually typed name
   * (stored with an empty slug, duplicate guard keyed by name).
   * When false, only slugs registered in the Tamu sheet may submit (strongest spam protection).
   * Keep in sync with content.rsvp.allowUnregistered in src/content.ts.
   */
  ALLOW_UNREGISTERED_RSVP: true,
  WISHES_PAGE_SIZE: 10,
  WISHES_CACHE_SECONDS: 60,
  DUPLICATE_WINDOW_SECONDS: 30,
  MAX_NAME_LENGTH: 60,
  MAX_WISH_LENGTH: 300,
  MAX_PARTY_SIZE: 5,
};

var SHEET_GUESTS = 'Tamu';
var SHEET_RSVP = 'RSVP';
var GUEST_HEADERS = ['slug', 'nama', 'sesi', 'link'];
var RSVP_HEADERS = ['timestamp', 'slug', 'nama', 'hadir', 'jumlah', 'ucapan', 'tampil'];
var SESSIONS = ['pemberkatan', 'resepsi', 'keduanya'];

// ---------------------------------------------------------------------------
// HTTP handlers
// ---------------------------------------------------------------------------

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    switch (params.action) {
      case 'guest':
        return json_(getGuest_(params.slug));
      case 'wishes':
        return json_(getWishes_(parseInt(params.page, 10) || 1));
      default:
        return json_({ ok: false, error: 'Aksi tidak dikenal' });
    }
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Terjadi kesalahan di server' });
  }
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'Format data tidak valid' });
  }

  try {
    if (body.action === 'rsvp') return json_(submitRsvp_(body));
    return json_({ ok: false, error: 'Aksi tidak dikenal' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Terjadi kesalahan di server, coba lagi' });
  }
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

function getGuest_(rawSlug) {
  var slug = normalizeSlug_(rawSlug);
  if (!slug) return { ok: false, notFound: true, error: 'Slug kosong' };

  var guest = findGuest_(slug);
  if (!guest) return { ok: false, notFound: true, error: 'Tamu tidak ditemukan' };

  return { ok: true, nama: guest.nama, sesi: guest.sesi, rsvp: findLatestRsvp_(slug) };
}

function getWishes_(page) {
  page = Math.max(1, page);
  var cache = CacheService.getScriptCache();
  var key = 'wishes:v' + getWishesVersion_() + ':p' + page;
  var cached = cache.get(key);
  if (cached) return JSON.parse(cached);

  var rows = readRows_(SHEET_RSVP);
  var visible = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    var text = String(row.ucapan || '').trim();
    if (text && isTruthy_(row.tampil)) {
      visible.push({ nama: String(row.nama), ucapan: text, waktu: toIso_(row.timestamp) });
    }
  }

  var size = CONFIG.WISHES_PAGE_SIZE;
  var result = {
    ok: true,
    items: visible.slice((page - 1) * size, page * size),
    total: visible.length,
  };
  cache.put(key, JSON.stringify(result), CONFIG.WISHES_CACHE_SECONDS);
  return result;
}

function submitRsvp_(body) {
  // Honeypot: bots fill every field. Pretend success and drop the request.
  if (body.website) return { ok: true };

  var slug = normalizeSlug_(body.slug);
  var nama = clean_(body.nama, CONFIG.MAX_NAME_LENGTH);
  var hadir = body.hadir === 'ya' || body.hadir === 'tidak' ? body.hadir : '';
  var jumlah = parseInt(body.jumlah, 10);
  var ucapan = clean_(body.ucapan, CONFIG.MAX_WISH_LENGTH);

  if (!nama) return { ok: false, error: 'Nama wajib diisi' };
  if (!hadir) return { ok: false, error: 'Pilih konfirmasi kehadiran' };
  if (hadir === 'tidak') jumlah = 0;
  else if (!(jumlah >= 1 && jumlah <= CONFIG.MAX_PARTY_SIZE)) {
    return { ok: false, error: 'Jumlah orang harus 1–' + CONFIG.MAX_PARTY_SIZE };
  }
  if (String(body.ucapan || '').trim().length > CONFIG.MAX_WISH_LENGTH) {
    return { ok: false, error: 'Ucapan maksimal ' + CONFIG.MAX_WISH_LENGTH + ' karakter' };
  }

  var guest = slug ? findGuest_(slug) : null;
  if (!guest && !CONFIG.ALLOW_UNREGISTERED_RSVP) {
    return { ok: false, error: 'Link undangan tidak dikenali. Gunakan link yang dikirim kepada Anda.' };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: 'Server sedang sibuk, coba lagi sebentar' };

  try {
    var cache = CacheService.getScriptCache();
    var dedupeKey = 'rsvp:' + (guest ? slug : 'anon:' + nama.toLowerCase());
    if (cache.get(dedupeKey)) {
      return { ok: false, error: 'RSVP baru saja terkirim. Tunggu sebentar sebelum mengirim ulang.' };
    }

    var sheet = getSheet_(SHEET_RSVP, RSVP_HEADERS);
    sheet.appendRow([
      new Date(),
      guest ? slug : '',
      asText_(nama),
      hadir,
      jumlah,
      ucapan ? asText_(ucapan) : '',
      true,
    ]);
    SpreadsheetApp.flush();

    cache.put(dedupeKey, '1', CONFIG.DUPLICATE_WINDOW_SECONDS);
    if (ucapan) bumpWishesVersion_();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// Sheet helpers
// ---------------------------------------------------------------------------

function findGuest_(slug) {
  var rows = readRows_(SHEET_GUESTS);
  for (var i = 0; i < rows.length; i++) {
    if (normalizeSlug_(rows[i].slug) === slug) {
      var nama = String(rows[i].nama || '').trim();
      if (!nama) return null; // a slug without a name is treated as unregistered
      var sesi = String(rows[i].sesi || '').trim().toLowerCase();
      return {
        nama: nama,
        sesi: SESSIONS.indexOf(sesi) >= 0 ? sesi : 'keduanya',
      };
    }
  }
  return null;
}

function findLatestRsvp_(slug) {
  var rows = readRows_(SHEET_RSVP);
  for (var i = rows.length - 1; i >= 0; i--) {
    if (normalizeSlug_(rows[i].slug) === slug) {
      return { hadir: rows[i].hadir === 'ya' ? 'ya' : 'tidak', jumlah: Number(rows[i].jumlah) || 0 };
    }
  }
  return null;
}

/** Reads a sheet into an array of objects keyed by the header row. */
function readRows_(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h).trim().toLowerCase(); });
  return values.slice(1).map(function (row) {
    var obj = {};
    headers.forEach(function (h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function getSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function getWishesVersion_() {
  return PropertiesService.getScriptProperties().getProperty('WISHES_VERSION') || '0';
}

function bumpWishesVersion_() {
  PropertiesService.getScriptProperties().setProperty('WISHES_VERSION', String(Date.now()));
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function normalizeSlug_(raw) {
  return String(raw || '').trim().toLowerCase();
}

function slugify_(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Trims, strips control characters and caps length. */
function clean_(value, maxLength) {
  return String(value || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Stores user text verbatim. The leading apostrophe (Sheets' "quote prefix") forces a plain-text
 * cell, which blocks formula injection ("=HYPERLINK(...)") and stops Sheets from turning text like
 * "1/2" or "2024" into dates or numbers. getValues() returns the text without the apostrophe.
 */
function asText_(value) {
  return "'" + value;
}

function isTruthy_(value) {
  return value === true || String(value).trim().toUpperCase() === 'TRUE';
}

function toIso_(value) {
  var date = value instanceof Date ? value : new Date(value);
  return isNaN(date.getTime()) ? '' : date.toISOString();
}

// ---------------------------------------------------------------------------
// Sheet setup & automation (run from the Apps Script editor)
// ---------------------------------------------------------------------------

/** One-time setup: creates both sheets with headers, the link formula and the session dropdown. */
function setup() {
  var guests = getSheet_(SHEET_GUESTS, GUEST_HEADERS);
  getSheet_(SHEET_RSVP, RSVP_HEADERS);

  guests.getRange('D2').setFormula(
    '=ARRAYFORMULA(IF(A2:A="", "", "' + CONFIG.BASE_URL + '?to=" & A2:A))'
  );
  guests.getRange('C2:C').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(SESSIONS, true).setAllowInvalid(false).build()
  );
  guests.setFrozenRows(1);
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RSVP).setFrozenRows(1);
}

/**
 * Simple trigger: when a name is typed in the Tamu sheet and its slug cell is empty,
 * fill a unique slug automatically. The slug can still be edited by hand afterwards.
 */
function onEdit(e) {
  var sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_GUESTS || e.range.getColumn() !== 2 || e.range.getRow() < 2) return;

  var names = e.range.getValues();
  var slugRange = sheet.getRange(e.range.getRow(), 1, names.length, 1);
  var slugs = slugRange.getValues();
  var taken = {};
  sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().forEach(function (r) {
    if (r[0]) taken[normalizeSlug_(r[0])] = true;
  });

  for (var i = 0; i < names.length; i++) {
    if (slugs[i][0] || !names[i][0]) continue;
    var base = slugify_(names[i][0]) || 'tamu';
    var candidate = base;
    for (var n = 2; taken[candidate]; n++) candidate = base + '-' + n;
    taken[candidate] = true;
    slugs[i][0] = candidate;
  }
  slugRange.setValues(slugs);
}
