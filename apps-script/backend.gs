/**
 * PixelMind Data Input — Google Sheets backend
 *
 * Google Sheets is the source of truth for product data. This Web App is the
 * only thing that writes to it.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as:      Me
 *   Who has access:  Anyone
 * Then set GOOGLE_SHEETS_WEBHOOK_URL in the Next.js app to the /exec URL.
 *
 * The client's sheet must be reachable by the deploying account — either
 * shared with it, or set to "Anyone with the link -> Editor".
 *
 * Every response is a JSON envelope: { ok: true, ... } or { ok: false, code }.
 * Callers branch on `ok`, never on shape, so a failure can never be mistaken
 * for a successful payload.
 */

var SHEET_NAME = 'Products';

var COLUMNS = [
  'ID', 'Name', 'Barcode', 'Unit', 'Price', 'Stock', 'Cost',
  'Category', 'Start Date', 'End Date', 'Description', 'Client', 'Created At'
];

function doGet() {
  return json({ ok: true, service: 'pixelmind-data-input', version: 1 });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json({ ok: false, code: 'BAD_REQUEST' });
    }

    var req = JSON.parse(e.postData.contents);

    if (req.action === 'validate')     return json(validateSheet(req.sheetUrl));
    if (req.action === 'addProduct')   return json(addProduct(req.sheetUrl, req.product, req.clientName));
    if (req.action === 'listProducts') return json(listProducts(req.sheetUrl));

    return json({ ok: false, code: 'BAD_REQUEST' });
  } catch (err) {
    Logger.log('doPost failed: ' + err);
    return json({ ok: false, code: 'SERVER_ERROR' });
  }
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function openSheet(sheetUrl) {
  if (!sheetUrl || String(sheetUrl).indexOf('/spreadsheets/d/') === -1) {
    throw { code: 'BAD_URL' };
  }

  var file;
  try {
    file = SpreadsheetApp.openByUrl(String(sheetUrl).trim());
  } catch (err) {
    // "Not found" and "not shared with me" are indistinguishable here, and the
    // user's fix is the same either way: share the sheet.
    throw { code: 'NO_ACCESS' };
  }

  // Creating the tab and writing headers are the first writes we attempt. If
  // the sheet opened but these fail, the account has view-only access — report
  // that specifically, since the user can fix it by changing sharing.
  var tab;
  try {
    tab = file.getSheetByName(SHEET_NAME);
    if (!tab) {
      tab = file.insertSheet(SHEET_NAME);
    }
    ensureHeaders(tab);
  } catch (err) {
    throw { code: 'READ_ONLY' };
  }

  return { file: file, tab: tab };
}

function ensureHeaders(tab) {
  if (tab.getLastRow() > 0) return;

  tab.getRange(1, 1, 1, COLUMNS.length)
     .setValues([COLUMNS])
     .setFontWeight('bold')
     .setBackground('#f1f3f4');
  tab.setFrozenRows(1);
}

function validateSheet(sheetUrl) {
  try {
    var target = openSheet(sheetUrl);

    // A read-only open still succeeds, so probe for write access explicitly —
    // otherwise the first save is where the user would discover the problem.
    try {
      target.tab.getRange(1, 1).setValue(COLUMNS[0]);
    } catch (err) {
      return { ok: false, code: 'READ_ONLY' };
    }

    return { ok: true, name: target.file.getName() };
  } catch (err) {
    return { ok: false, code: err.code || 'SERVER_ERROR' };
  }
}

function addProduct(sheetUrl, product, clientName) {
  try {
    if (!product) return { ok: false, code: 'BAD_REQUEST' };

    var name = trim(product.name);
    if (!name) return { ok: false, code: 'MISSING_FIELDS' };

    var target = openSheet(sheetUrl);
    var tab = target.tab;

    var id = trim(product.id) || ('prod-' + new Date().getTime());
    var createdAt = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');

    // Guard against duplicates by id. This also makes a retried save
    // idempotent: the retry matches the existing row instead of appending.
    var lastRow = tab.getLastRow();
    if (lastRow > 1) {
      var ids = tab.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]).trim() === id) {
          return { ok: true, product: rowToProduct(tab.getRange(i + 2, 1, 1, COLUMNS.length).getValues()[0]), duplicate: true };
        }
      }
    }

    var row = [
      id,
      name,
      trim(product.barcode),
      trim(product.unit),
      trim(product.price),
      trim(product.stock),
      trim(product.cost),
      trim(product.category),
      trim(product.startDate),
      trim(product.endDate),
      trim(product.description),
      trim(clientName),
      createdAt
    ];

    // A write failure here means access was downgraded to view-only after the
    // sheet was opened. Report that rather than a generic error.
    try {
      tab.appendRow(row);
    } catch (err) {
      return { ok: false, code: 'READ_ONLY' };
    }

    return { ok: true, product: rowToProduct(row) };
  } catch (err) {
    Logger.log('addProduct failed: ' + err);
    return { ok: false, code: err.code || 'SERVER_ERROR' };
  }
}

function listProducts(sheetUrl) {
  try {
    var target = openSheet(sheetUrl);
    var tab = target.tab;

    var lastRow = tab.getLastRow();
    if (lastRow < 2) return { ok: true, products: [] };

    var rows = tab.getRange(2, 1, lastRow - 1, COLUMNS.length).getValues();
    var products = [];

    for (var i = 0; i < rows.length; i++) {
      // Skip blank rows left behind by manual edits in the sheet.
      if (!trim(rows[i][0]) && !trim(rows[i][1])) continue;
      products.push(rowToProduct(rows[i]));
    }

    return { ok: true, products: products };
  } catch (err) {
    Logger.log('listProducts failed: ' + err);
    return { ok: false, code: err.code || 'SERVER_ERROR' };
  }
}

function rowToProduct(row) {
  return {
    id: String(row[0] || ''),
    name: String(row[1] || ''),
    barcode: String(row[2] || ''),
    unit: String(row[3] || ''),
    price: String(row[4] || ''),
    stock: String(row[5] || ''),
    cost: String(row[6] || ''),
    category: String(row[7] || ''),
    startDate: String(row[8] || ''),
    endDate: String(row[9] || ''),
    description: String(row[10] || ''),
    createdAt: String(row[12] || '')
  };
}

function trim(value) {
  return String(value == null ? '' : value).trim();
}
