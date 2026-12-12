/**
 * Google Apps Script for GSF RADAR Newsletter Subscribers Sheet.
 * Supports both Subscribe (with duplicate email/contact check) and Unsubscribe (removes row by email).
 *
 * Setup:
 *   Open your Subscribers Google Sheet -> Extensions -> Apps Script -> Code.gs,
 *   paste this file, Save, click Run (setupSheet), and Deploy -> Web app (Execute as: Me | Access: Anyone).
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
    // Fallback to the first sheet if already named differently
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

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = String(payload.action || "subscribe").trim().toLowerCase();
    const email = String(payload.email || "").trim().toLowerCase();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getOrCreateSubscribersSheet(ss);

    if (action === "unsubscribe") {
      if (!email) {
        return ContentService.createTextOutput(
          JSON.stringify({ ok: false, removed: false, error: "Missing email" })
        ).setMimeType(ContentService.MimeType.JSON);
      }

      const lastRow = sheet.getLastRow();
      let removedCount = 0;
      if (lastRow >= 2) {
        // Col B = Email; find all matching rows and delete bottom-up
        const matches = sheet
          .getRange(2, 2, lastRow - 1, 1)
          .createTextFinder(email)
          .matchCase(false)
          .matchEntireCell(true)
          .findAll();

        const rowsToDelete = matches.map((m) => m.getRow()).sort((a, b) => b - a);
        for (let i = 0; i < rowsToDelete.length; i++) {
          sheet.deleteRow(rowsToDelete[i]);
          removedCount++;
        }
      }

      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, removed: removedCount > 0, removedCount: removedCount })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // Subscribe flow
    const name = String(payload.name || "").trim();
    const contact = String(payload.contact || "").trim();
    const source = String(payload.source || "GSF RADAR").trim();
    const subscribedAt = String(payload.subscribedAt || new Date().toISOString());

    const lastRow = sheet.getLastRow();
    if (lastRow >= 2 && email) {
      const existingEmail = sheet
        .getRange(2, 2, lastRow - 1, 1)
        .createTextFinder(email)
        .matchCase(false)
        .matchEntireCell(true)
        .findNext();
      if (existingEmail) {
        return ContentService.createTextOutput(
          JSON.stringify({ ok: false, duplicate: true, error: "Duplicate entry: this email address is already subscribed." })
        ).setMimeType(ContentService.MimeType.JSON);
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
