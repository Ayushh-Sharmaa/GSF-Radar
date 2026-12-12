/**
 * Google Apps Script for GSF RADAR Newsletter Subscribers Sheet.
 * Supports both Subscribe (with duplicate check) and Unsubscribe (removes matching email rows
 * across any tab and any column, including legacy/old rows with extra spaces).
 *
 * Setup:
 *   Open your Subscribers Google Sheet -> Extensions -> Apps Script -> Code.gs,
 *   paste this file, Save, and Deploy -> Manage deployments -> Edit -> New version -> Deploy.
 */

const SUBSCRIBERS_SHEET = "Subscribers";

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("No active spreadsheet found.");
  getOrCreateSubscribersSheet(ss);
}

function getOrCreateSubscribersSheet(ss) {
  let sheet = ss.getSheetByName(SUBSCRIBERS_SHEET);
  if (!sheet) {
    sheet = ss.getSheets()[0] || ss.insertSheet(SUBSCRIBERS_SHEET);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 5)
      .setValues([["Name", "Email", "Contact", "Source", "Subscribed At"]])
      .setFontWeight("bold")
      .setBackground("#111111")
      .setFontColor("#FAF6ED");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findEmailColumnIndex(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol < 1 || sheet.getLastRow() < 1) return 2;
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  for (let c = 0; c < headers.length; c++) {
    const h = String(headers[c] || "").trim().toLowerCase();
    if (h === "email" || h === "email address" || h === "e-mail") {
      return c + 1;
    }
  }
  return 2; // fallback Col B
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = String(payload.action || "subscribe").trim().toLowerCase();
    const email = String(payload.email || "").trim().toLowerCase();
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === "unsubscribe") {
      if (!email) {
        return ContentService.createTextOutput(
          JSON.stringify({ ok: false, removed: false, error: "Missing email" })
        ).setMimeType(ContentService.MimeType.JSON);
      }

      // Search ALL sheets and ALL columns so legacy/old data in any tab or column is removed
      const allSheets = ss.getSheets();
      let removedCount = 0;

      for (let s = 0; s < allSheets.length; s++) {
        const sheet = allSheets[s];
        const lastRow = sheet.getLastRow();
        if (lastRow < 2) continue;

        const matches = sheet
          .getDataRange()
          .createTextFinder(email)
          .matchCase(false)
          .findAll();

        const rowSet = {};
        for (let i = 0; i < matches.length; i++) {
          const cell = matches[i];
          const r = cell.getRow();
          if (r <= 1) continue; // never delete header row
          const cellVal = String(cell.getValue() || "").trim().toLowerCase();
          if (cellVal === email) {
            rowSet[r] = true;
          }
        }

        const rowsToDelete = Object.keys(rowSet)
          .map(Number)
          .sort((a, b) => b - a);

        for (let j = 0; j < rowsToDelete.length; j++) {
          sheet.deleteRow(rowsToDelete[j]);
          removedCount++;
        }
      }

      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, removed: removedCount > 0, removedCount: removedCount })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Subscribe flow
    const sheet = getOrCreateSubscribersSheet(ss);
    const name = String(payload.name || "").trim();
    const contact = String(payload.contact || "").trim();
    const source = String(payload.source || "GSF RADAR").trim();
    const subscribedAt = String(payload.subscribedAt || new Date().toISOString());

    const lastRow = sheet.getLastRow();
    const emailCol = findEmailColumnIndex(sheet);
    if (lastRow >= 2 && email) {
      const existingMatches = sheet
        .getRange(2, emailCol, lastRow - 1, 1)
        .createTextFinder(email)
        .matchCase(false)
        .findAll();
      for (let i = 0; i < existingMatches.length; i++) {
        if (String(existingMatches[i].getValue() || "").trim().toLowerCase() === email) {
          return ContentService.createTextOutput(
            JSON.stringify({ ok: false, duplicate: true, error: "Duplicate entry: this email address is already subscribed." })
          ).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    sheet.appendRow([name, email, contact, source, subscribedAt]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, status: "subscribed", email: email })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
