/**
 * Loads apps-script/Code.gs into a Node VM with in-memory fakes of the Apps Script services
 * (SpreadsheetApp, CacheService, LockService, PropertiesService, ContentService), so the real
 * backend code can be tested without deploying it.
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";

export function loadCodeGs(path) {
  const sheets = new Map();
  const cache = new Map();
  const props = new Map();
  let now = Date.now();

  class Range {
    constructor(sheet, row, col, rows, cols) { Object.assign(this, { sheet, row, col, rows, cols }); }
    getValues() {
      return Array.from({ length: this.rows }, (_, r) =>
        Array.from({ length: this.cols }, (_, c) => this.sheet.data[this.row - 1 + r]?.[this.col - 1 + c] ?? ""));
    }
    setValues(v) { v.forEach((row, r) => row.forEach((val, c) => this.sheet.set(this.row + r, this.col + c, val))); }
    setFormula(f) { this.sheet.formulas.push(f); }
    setDataValidation() {}
    getColumn() { return this.col; }
    getRow() { return this.row; }
    getSheet() { return this.sheet; }
  }
  class Sheet {
    constructor(name) { this.name = name; this.data = []; this.formulas = []; }
    set(r, c, v) { while (this.data.length < r) this.data.push([]); this.data[r - 1][c - 1] = v; }
    getName() { return this.name; }
    getLastRow() { return this.data.length; }
    // Like Sheets: a leading apostrophe marks plain text and is not part of the stored value.
    appendRow(row) { this.raw = (this.raw ?? []).concat([row]); this.data.push(Array.from(row, (v) => (typeof v === "string" && v.startsWith("'") ? v.slice(1) : v))); }
    getDataRange() { const cols = Math.max(0, ...this.data.map((r) => r.length)); return new Range(this, 1, 1, this.data.length, cols); }
    getRange(a, b, c, d) {
      if (typeof a === "string") { const m = a.match(/^([A-Z])(\d+)/); return new Range(this, +m[2], m[1].charCodeAt(0) - 64, 1, 1); }
      return new Range(this, a, b, c ?? 1, d ?? 1);
    }
    setFrozenRows() {}
  }
  const ss = {
    getSheetByName: (n) => sheets.get(n) ?? null,
    insertSheet: (n) => { const s = new Sheet(n); sheets.set(n, s); return s; },
  };
  const DateShim = class extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };

  const ctx = vm.createContext({
    console,
    JSON, Math, String, Number, Object, Array, RegExp, parseInt, isNaN,
    Date: DateShim,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ss,
      flush() {},
      newDataValidation: () => ({ requireValueInList() { return this; }, setAllowInvalid() { return this; }, build() { return {}; } }),
    },
    CacheService: { getScriptCache: () => ({
      get: (k) => { const e = cache.get(k); return e && e.exp > now ? e.v : null; },
      put: (k, v, ttl) => cache.set(k, { v, exp: now + ttl * 1000 }),
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v) }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType() { return this; }, text: t }) },
  });
  vm.runInContext(readFileSync(path, "utf8"), ctx);

  return {
    ctx, sheets,
    advance(ms) { now += ms; },
    get: (params) => JSON.parse(ctx.doGet({ parameter: params }).text),
    post: (body) => JSON.parse(ctx.doPost({ postData: { contents: typeof body === "string" ? body : JSON.stringify(body) } }).text),
    typeName(row, name) {
      const s = sheets.get("Tamu");
      s.set(row, 2, name);
      ctx.onEdit({ range: s.getRange(row, 2, 1, 1) });
    },
  };
}
