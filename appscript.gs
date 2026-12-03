// Google Apps Script — stores booking form submissions in a Google Sheet.
// Setup: open your Google Sheet > Extensions > Apps Script, paste this file,
// then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Copy the Web App URL into SHEET_ENDPOINT in index.js.

const SHEET_NAME = 'Leads';
const HEADERS = ['Timestamp', 'Name', 'Phone', 'Condition', 'Preferred Time', 'Source'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const sheet = getSheet_();

    const time = data.time === 'Choose a preference' ? '' : (data.time || '');

    sheet.appendRow([
      new Date(),
      data.name || '',
      "'" + (data.phone || ''), // keep leading zeros / + sign as text
      data.condition || '',
      time,
      data.source || ''
    ]);

    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ status: 'ok' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
