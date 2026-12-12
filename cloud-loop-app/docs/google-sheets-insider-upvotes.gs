/**
 * High-Scale Google Apps Script for "GSF Insider Thread Upvotes" (Threads, Events & Programs).
 *
 * Clean 2-Tab Architecture (No 50,000-char cell limit, fast TextFinder + CacheService):
 *   1. "Insider Thread Upvotes" — Clean summary table (1 row per Thread / Event / Program):
 *      [ Type | Slug | Title | Upvote Count | Updated At ]
 *   2. "Upvote Votes" — Normalized per-user vote ledger (1 row per active vote):
 *      [ Vote Key (slug::voter) | Type | Slug | Voter | Updated At ]
 *
 * Setup:
 *   Open your Google Sheet -> Extensions -> Apps Script -> Code.gs, paste this file,
 *   run setupSheet() once (optional, auto-runs on first request), then:
 *   Deploy -> New deployment -> Web app (Execute as: Me | Access: Anyone).
 */

const SUMMARY_SHEET_NAME = "Insider Thread Upvotes";
const VOTES_SHEET_NAME = "Upvote Votes";
const CACHE_COUNTS_KEY = "gsf_upvote_counts_v2";
const CACHE_TTL_SECONDS = 300; // 5 minutes; invalidated on every vote

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSummarySheet(ss);
  getOrCreateVotesSheet(ss);
}

function inferType(slug) {
  const s = String(slug || "");
  if (s.indexOf("event:") === 0) return "Event";
  if (s.indexOf("program:") === 0) return "Program";
  return "Thread";
}

function formatHeaderRow(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight("bold")
    .setBackground("#111111")
    .setFontColor("#FAF6ED");
  sheet.setFrozenRows(1);
}

function getOrCreateSummarySheet(ss) {
  const targetSs = ss || SpreadsheetApp.getActiveSpreadsheet();
  if (!targetSs) {
    throw new Error("No active spreadsheet found. Open Apps Script from inside your Google Sheet.");
  }
  let sheet = targetSs.getSheetByName(SUMMARY_SHEET_NAME);
  if (!sheet) {
    sheet = targetSs.insertSheet(SUMMARY_SHEET_NAME);
    formatHeaderRow(sheet, ["Type", "Slug", "Title", "Upvote Count", "Updated At"]);
    sheet.setColumnWidths(1, 5, 180);
  }
  return sheet;
}

function getOrCreateVotesSheet(ss) {
  const targetSs = ss || SpreadsheetApp.getActiveSpreadsheet();
  let sheet = targetSs.getSheetByName(VOTES_SHEET_NAME);
  if (!sheet) {
    sheet = targetSs.insertSheet(VOTES_SHEET_NAME);
    formatHeaderRow(sheet, ["Vote Key", "Type", "Slug", "Voter", "Updated At"]);
    sheet.setColumnWidths(1, 5, 180);
  }
  return sheet;
}

function readSummaryCounts(summarySheet) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_COUNTS_KEY);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (err) {
      // fall through to sheet read
    }
  }

  const lastRow = summarySheet.getLastRow();
  const counts = {};
  if (lastRow >= 2) {
    const rows = summarySheet.getRange(2, 2, lastRow - 1, 3).getValues(); // Slug, Title, Upvote Count
    for (let i = 0; i < rows.length; i++) {
      const slug = String(rows[i][0] || "").trim();
      if (!slug) continue;
      counts[slug] = Math.max(0, Number(rows[i][2]) || 0);
    }
  }

  try {
    cache.put(CACHE_COUNTS_KEY, JSON.stringify(counts), CACHE_TTL_SECONDS);
  } catch (err) {
    // ignore cache size limit
  }
  return counts;
}

function findUserUpvotedSlugs(votesSheet, normalizedVoter) {
  if (!normalizedVoter) return [];
  const lastRow = votesSheet.getLastRow();
  if (lastRow < 2) return [];

  // Native TextFinder on Voter column (Col D) — fast even with hundreds of thousands of rows
  const voterRange = votesSheet.getRange(2, 4, lastRow - 1, 1);
  const matches = voterRange.createTextFinder(normalizedVoter).matchEntireCell(true).findAll();
  const slugs = [];
  for (let i = 0; i < matches.length; i++) {
    const rowNum = matches[i].getRow();
    const slug = String(votesSheet.getRange(rowNum, 3).getValue() || "").trim();
    if (slug) slugs.push(slug);
  }
  return slugs;
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const summarySheet = getOrCreateSummarySheet(ss);
  const votesSheet = getOrCreateVotesSheet(ss);

  const normalizedVoter = String((e && e.parameter && e.parameter.email) || "").trim().toLowerCase();
  const counts = readSummaryCounts(summarySheet);
  const userUpvotedSlugs = findUserUpvotedSlugs(votesSheet, normalizedVoter);

  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      sheetName: SUMMARY_SHEET_NAME,
      counts: counts,
      userUpvotedSlugs: userUpvotedSlugs,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const slug = String(payload.slug || "").trim();
    if (!slug) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Missing slug" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const title = String(payload.title || slug).trim();
    const voter = String(payload.email || payload.uid || "").trim().toLowerCase();
    const itemType = inferType(slug);
    const nowIso = new Date().toISOString();

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const summarySheet = getOrCreateSummarySheet(ss);
    const votesSheet = getOrCreateVotesSheet(ss);

    // 1. Check & toggle voter in "Upvote Votes" using native TextFinder on Col A (Vote Key)
    let upvoted = false;
    let delta = 0;

    if (voter) {
      const voteKey = slug + "::" + voter;
      const votesLastRow = votesSheet.getLastRow();
      const existingVoteCell =
        votesLastRow >= 2
          ? votesSheet
              .getRange(2, 1, votesLastRow - 1, 1)
              .createTextFinder(voteKey)
              .matchEntireCell(true)
              .findNext()
          : null;

      if (existingVoteCell) {
        votesSheet.deleteRow(existingVoteCell.getRow());
        upvoted = false;
        delta = -1;
      } else {
        votesSheet.appendRow([voteKey, itemType, slug, voter, nowIso]);
        upvoted = true;
        delta = 1;
      }
    }

    // 2. Update "Insider Thread Upvotes" summary row using native TextFinder on Col B (Slug)
    const summaryLastRow = summarySheet.getLastRow();
    const existingSummaryCell =
      summaryLastRow >= 2
        ? summarySheet
            .getRange(2, 2, summaryLastRow - 1, 1)
            .createTextFinder(slug)
            .matchEntireCell(true)
            .findNext()
        : null;

    let nextCount = Math.max(0, delta);
    if (existingSummaryCell) {
      const rowNum = existingSummaryCell.getRow();
      const currentCount = Math.max(0, Number(summarySheet.getRange(rowNum, 4).getValue()) || 0);
      nextCount = Math.max(0, currentCount + delta);
      summarySheet.getRange(rowNum, 1, 1, 5).setValues([[itemType, slug, title, nextCount, nowIso]]);
    } else {
      summarySheet.appendRow([itemType, slug, title, nextCount, nowIso]);
    }

    // 3. Refresh cache & return updated counts
    CacheService.getScriptCache().remove(CACHE_COUNTS_KEY);
    const counts = readSummaryCounts(summarySheet);
    const userUpvotedSlugs = findUserUpvotedSlugs(votesSheet, voter);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        slug: slug,
        upvoted: upvoted,
        count: nextCount,
        counts: counts,
        userUpvotedSlugs: userUpvotedSlugs,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
