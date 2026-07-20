/**
 * End-to-end for the real Next.js app:
 *   real Chromium -> real Next.js server -> real API route -> real
 *   googleSheets.ts -> real HTTP -> real apps-script/backend.gs logic.
 *
 * Only Google's own infrastructure is simulated.
 */
const http = require('http');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { spawn } = require('child_process');
const { chromium, devices } = require('playwright');

const APP_DIR = path.resolve(__dirname, '..');
const GS_PORT = 8899;
const APP_PORT = 3100;
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/abc123/edit';

/* ---- Fixture -----------------------------------------------------------
 * Seed clients ship without a sheetLink, so the test sets one itself and
 * restores the file afterwards. Nothing is left behind in the repo.
 */
const DATA_FILE = path.join(APP_DIR, 'src/lib/mock_data.json');
const ORIGINAL_DATA = fs.readFileSync(DATA_FILE, 'utf8');

function seedFixture() {
  const db = JSON.parse(ORIGINAL_DATA);
  const client = db.clients.find(c => c.id === 'client-ahmed');
  client.sheetLink = SHEET_URL;
  client.products = [];
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function restoreFixture() {
  fs.writeFileSync(DATA_FILE, ORIGINAL_DATA);
}

/* ---- Simulated Sheets API --------------------------------------------- */

class FakeSheet {
  constructor(ro = false) { this.grid = []; this.readOnly = ro; }
  _row(r, c) {
    while (this.grid.length < r) this.grid.push([]);
    const row = this.grid[r - 1];
    while (row.length < c) row.push('');
    return row;
  }
  getLastRow() {
    let last = 0;
    this.grid.forEach((row, i) => { if (row.some(v => v !== '' && v != null)) last = i + 1; });
    return last;
  }
  getRange(row, col, nR = 1, nC = 1) {
    const s = this;
    return {
      setValues(vals) {
        if (s.readOnly) throw new Error('ro');
        vals.forEach((rv, dr) => { const t = s._row(row + dr, col + rv.length - 1); rv.forEach((v, dc) => { t[col + dc - 1] = v; }); });
        return this;
      },
      getValues() {
        const out = [];
        for (let r = 0; r < nR; r++) { const line = []; for (let c = 0; c < nC; c++) line.push((s.grid[row + r - 1] || [])[col + c - 1] ?? ''); out.push(line); }
        return out;
      },
      setValue(v) { if (s.readOnly) throw new Error('ro'); s._row(row, col)[col - 1] = v; return this; },
      setFontWeight() { return this; },
      setBackground() { return this; }
    };
  }
  appendRow(v) { if (this.readOnly) throw new Error('ro'); this.grid[this.getLastRow()] = v.slice(); }
  setFrozenRows() {}
}
class FakeDoc {
  constructor(n, ro = false) { this.name = n; this.tabs = {}; this.readOnly = ro; }
  getName() { return this.name; }
  getSheetByName(n) { return this.tabs[n] || null; }
  insertSheet(n) { this.tabs[n] = new FakeSheet(this.readOnly); return this.tabs[n]; }
}

let REGISTRY = {};
function resetSheets(readOnly = false) {
  REGISTRY = { [SHEET_URL]: new FakeDoc('Al-Bader Inventory', readOnly) };
}
resetSheets();

const sandbox = {
  SpreadsheetApp: { openByUrl(u) { const d = REGISTRY[u]; if (!d) throw new Error('not found'); return d; } },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput(t) { return { _text: t, setMimeType() { return this; } }; } },
  Utilities: { formatDate: () => '2026-07-20 10:00' },
  Session: { getScriptTimeZone: () => 'UTC' },
  Logger: { log: () => {} }, console
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(APP_DIR, 'apps-script/backend.gs'), 'utf8'), sandbox);

/* ---- Mock Apps Script endpoint ---------------------------------------- */

let mode = 'normal'; // normal | down

const gsServer = http.createServer((req, res) => {
  if (mode === 'down') { req.socket.destroy(); return; }
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const out = sandbox.doPost({ postData: { contents: body } });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(out._text);
  });
});

/* ---- Harness ----------------------------------------------------------- */

let pass = 0, fail = 0; const failures = [];
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; failures.push(label); console.log(`  FAIL  ${label}\n          expected ${JSON.stringify(expected)}\n          actual   ${JSON.stringify(actual)}`); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function waitForServer(port, timeoutMs = 120000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function attempt() {
      const req = http.get({ host: 'localhost', port, path: '/' }, res => { res.resume(); resolve(); });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) return reject(new Error('server never came up'));
        setTimeout(attempt, 500);
      });
    })();
  });
}

const tab = () => REGISTRY[SHEET_URL].getSheetByName('Products');

(async () => {
  seedFixture();
  await new Promise(r => gsServer.listen(GS_PORT, r));
  console.log(`mock Apps Script on :${GS_PORT}`);

  const app = spawn('npx', ['next', 'start', '-p', String(APP_PORT)], {
    cwd: APP_DIR,
    env: { ...process.env, GOOGLE_SHEETS_WEBHOOK_URL: `http://localhost:${GS_PORT}/exec` },
    shell: true,
    stdio: 'ignore'
  });

  try {
    await waitForServer(APP_PORT);
    console.log(`Next.js on :${APP_PORT}\n`);

    const browser = await chromium.launch();
    const ctx = await browser.newContext({ ...devices['iPhone 12'] });
    const page = await ctx.newPage();
    const ONBOARD = `http://localhost:${APP_PORT}/onboard/client-ahmed`;

    const fillProduct = async p => {
      await page.fill('input[placeholder*="منتج"], input[name="name"]', p.name).catch(async () => {
        await page.locator('form').first().locator('input').first().fill(p.name);
      });
    };

    /* ===== Add a product ============================================== */
    console.log('[1] Add product writes a real row');
    await page.goto(ONBOARD, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Products|المنتجات|الخدمات/ }).first().click().catch(() => {});
    await sleep(600);

    const form = page.locator('form').filter({ has: page.locator('button[type="submit"]') }).first();
    const nameInput = form.locator('input').first();
    await nameInput.fill('Test Widget');
    await form.locator('button[type="submit"]').click();
    await sleep(1500);

    check('row written to sheet', tab() ? tab().getLastRow() : 0, 2);
    check('product name in sheet', tab().getRange(2, 2, 1, 1).getValues()[0][0], 'Test Widget');
    check('client name recorded', tab().getRange(2, 12, 1, 1).getValues()[0][0], 'Al-Bader Tech');

    /* ===== Persistence across refresh ================================= */
    console.log('\n[2] Product survives a full page refresh');
    await page.reload({ waitUntil: 'networkidle' });
    await sleep(1200);

    // Decisive check: ask the API directly, independent of which tab is open.
    const apiProducts = await page.evaluate(async () => {
      const r = await fetch('/api/clients/client-ahmed/products');
      return { status: r.status, body: await r.json() };
    });
    check('GET /products returns 200', apiProducts.status, 200);
    check('API returns the saved product', (apiProducts.body.products || []).map(p => p.name), ['Test Widget']);

    // Then confirm it actually renders once the Products step is open.
    await page.getByRole('button', { name: /Products|المنتجات|الخدمات/ }).first().click().catch(() => {});
    await sleep(800);
    const bodyText = await page.locator('body').innerText();
    check('product visible in UI after reload', bodyText.includes('Test Widget'), true);
    check('sheet still has exactly one row', tab().getLastRow(), 2);

    /* ===== Second product ============================================= */
    console.log('\n[3] Second product appends, does not overwrite');
    await page.getByRole('button', { name: /Products|المنتجات|الخدمات/ }).first().click().catch(() => {});
    await sleep(600);
    const form2 = page.locator('form').filter({ has: page.locator('button[type="submit"]') }).first();
    await form2.locator('input').first().fill('Second Widget');
    await form2.locator('button[type="submit"]').click();
    await sleep(1500);
    check('two rows now', tab().getLastRow(), 3);
    check('first row intact', tab().getRange(2, 2, 1, 1).getValues()[0][0], 'Test Widget');
    check('second row correct', tab().getRange(3, 2, 1, 1).getValues()[0][0], 'Second Widget');

    /* ===== Sheets unreachable ========================================= */
    console.log('\n[4] Sheets unreachable -> honest failure, no fake success');
    mode = 'down';
    await page.reload({ waitUntil: 'networkidle' });
    await sleep(800);
    await page.getByRole('button', { name: /Products|المنتجات|الخدمات/ }).first().click().catch(() => {});
    await sleep(600);
    const form3 = page.locator('form').filter({ has: page.locator('button[type="submit"]') }).first();
    await form3.locator('input').first().fill('Ghost Widget');
    await form3.locator('button[type="submit"]').click();
    await sleep(2500);

    const afterFail = await page.locator('body').innerText();
    check('no success message shown', /تم التسجيل والمزامنة بنجاح|Saved & Synced Successfully/.test(afterFail), false);
    check('an error message IS shown', /تعذر|حاول مرة أخرى|Couldn't|try again/i.test(afterFail), true);
    check('nothing written to sheet', tab().getLastRow(), 3);
    check('ghost product not listed as saved', afterFail.includes('Ghost Widget') && /تم التسجيل|Saved &/.test(afterFail), false);
    mode = 'normal';

    /* ===== Read-only sheet ============================================ */
    console.log('\n[5] Read-only sheet -> actionable message');
    resetSheets(true);
    await page.reload({ waitUntil: 'networkidle' });
    await sleep(800);
    await page.getByRole('button', { name: /Products|المنتجات|الخدمات/ }).first().click().catch(() => {});
    await sleep(600);
    const form4 = page.locator('form').filter({ has: page.locator('button[type="submit"]') }).first();
    await form4.locator('input').first().fill('ReadOnly Widget');
    await form4.locator('button[type="submit"]').click();
    await sleep(2000);
    const roText = await page.locator('body').innerText();
    check('view-only explained to the user', /للقراءة فقط|view-only|محرر|Editor/i.test(roText), true);

    await browser.close();
  } finally {
    app.kill();
    gsServer.close();
    restoreFixture();
    // next start spawns a child; make sure the port is released
    try { spawn('taskkill', ['/F', '/T', '/PID', String(app.pid)], { shell: true, stdio: 'ignore' }); } catch {}
  }

  console.log(`\n${'='.repeat(52)}\n  ${pass} passed, ${fail} failed`);
  if (fail) { console.log('  Failures:\n   - ' + failures.join('\n   - ')); process.exit(1); }
})();
