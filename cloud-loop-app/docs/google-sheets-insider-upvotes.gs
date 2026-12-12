/**
 * High-Scale 4-Tab Google Apps Script for GSF Radar Upvotes (Threads, Programs & Events).
 *
 * 4-Tab Architecture:
 *   Tab 1: "Thread Upvotes"  — Per-user votes for Insider Threads  [ Vote Key | Slug | Title | Voter | Updated At ]
 *   Tab 2: "Program Upvotes" — Per-user votes for Student Programs [ Vote Key | Slug | Title | Voter | Updated At ]
 *   Tab 3: "Event Upvotes"   — Per-user votes for Events           [ Vote Key | Slug | Title | Voter | Updated At ]
 *   Tab 4: "Upvote Totals"   — Fast script-managed totals for ALL items [ Type | Slug | Title | Total Upvotes | Updated At ]
 *
 * The website reads Tab 4 ("Upvote Totals") + ScriptCache in milliseconds to sort & render up/down counts.
 *
 * Setup:
 *   1. Open your Google Sheet -> Extensions -> Apps Script -> Code.gs
 *   2. Paste this file, Save, and click Run (runs setupSheet)
 *   3. Deploy -> Manage deployments -> Edit -> New version -> Deploy (Execute as: Me | Access: Anyone)
 */

const THREAD_VOTES_SHEET = "Thread Upvotes";
const PROGRAM_VOTES_SHEET = "Program Upvotes";
const EVENT_VOTES_SHEET = "Event Upvotes";
const TOTALS_SHEET = "Upvote Totals";

const CACHE_COUNTS_KEY = "gsf_upvote_totals_v4";
const CACHE_TTL_SECONDS = 300; // 5 minutes; invalidated on every vote

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("No active spreadsheet found. Open Apps Script from inside your Google Sheet.");
  }
  getOrCreateVotesTab(ss, THREAD_VOTES_SHEET);
  getOrCreateVotesTab(ss, PROGRAM_VOTES_SHEET);
  getOrCreateVotesTab(ss, EVENT_VOTES_SHEET);
  getOrCreateTotalsTab(ss);
}

function inferType(slug) {
  const s = String(slug || "");
  if (s.indexOf("event:") === 0) return "Event";
  if (s.indexOf("program:") === 0) return "Program";
  return "Thread";
}

function getVoteTabNameForType(itemType) {
  if (itemType === "Event") return EVENT_VOTES_SHEET;
  if (itemType === "Program") return PROGRAM_VOTES_SHEET;
  return THREAD_VOTES_SHEET;
}

function formatHeaderRow(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight("bold")
    .setBackground("#111111")
    .setFontColor("#FAF6ED");
  sheet.setFrozenRows(1);
}

function getOrCreateVotesTab(ss, tabName) {
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    formatHeaderRow(sheet, ["Vote Key", "Slug", "Title", "Voter", "Updated At"]);
    sheet.setColumnWidths(1, 5, 190);
  }
  return sheet;
}

function getOrCreateTotalsTab(ss) {
  let sheet = ss.getSheetByName(TOTALS_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(TOTALS_SHEET);
    formatHeaderRow(sheet, ["Type", "Slug", "Title", "Total Upvotes", "Updated At"]);
    sheet.setColumnWidths(1, 5, 190);
  }
  return sheet;
}

function readTotalsFromTab4(totalsSheet) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_COUNTS_KEY);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (err) {
      // fall through to Tab 4 read
    }
  }

  const lastRow = totalsSheet.getLastRow();
  const counts = {};
  if (lastRow >= 2) {
    // Col B = Slug, Col C = Title, Col D = Total Upvotes
    const rows = totalsSheet.getRange(2, 2, lastRow - 1, 3).getValues();
    for (let i = 0; i < rows.length; i++) {
      const slug = String(rows[i][0] || "").trim();
      if (!slug) continue;
      counts[slug] = Math.max(0, Number(rows[i][2]) || 0);
    }
  }

  try {
    cache.put(CACHE_COUNTS_KEY, JSON.stringify(counts), CACHE_TTL_SECONDS);
  } catch (err) {
    // ignore cache limit
  }
  return counts;
}

function findVoterSlugsInTab(votesSheet, normalizedVoter) {
  if (!normalizedVoter) return [];
  const lastRow = votesSheet.getLastRow();
  if (lastRow < 2) return [];

  // Native TextFinder on Col D (Voter)
  const matches = votesSheet
    .getRange(2, 4, lastRow - 1, 1)
    .createTextFinder(normalizedVoter)
    .matchEntireCell(true)
    .findAll();

  const slugs = [];
  for (let i = 0; i < matches.length; i++) {
    const rowNum = matches[i].getRow();
    const slug = String(votesSheet.getRange(rowNum, 2).getValue() || "").trim();
    if (slug) slugs.push(slug);
  }
  return slugs;
}

function findAllUserUpvotedSlugs(ss, normalizedVoter) {
  if (!normalizedVoter) return [];
  const tabs = [
    getOrCreateVotesTab(ss, THREAD_VOTES_SHEET),
    getOrCreateVotesTab(ss, PROGRAM_VOTES_SHEET),
    getOrCreateVotesTab(ss, EVENT_VOTES_SHEET),
  ];
  const combined = [];
  for (let i = 0; i < tabs.length; i++) {
    const found = findVoterSlugsInTab(tabs[i], normalizedVoter);
    for (let j = 0; j < found.length; j++) {
      combined.push(found[j]);
    }
  }
  return combined;
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const totalsSheet = getOrCreateTotalsTab(ss);

  const normalizedVoter = String((e && e.parameter && e.parameter.email) || "").trim().toLowerCase();
  const counts = readTotalsFromTab4(totalsSheet);
  const userUpvotedSlugs = findAllUserUpvotedSlugs(ss, normalizedVoter);

  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      sheetName: TOTALS_SHEET,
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

    const itemType = inferType(slug);
    const title = String(payload.title || slug).trim();
    const voter = String(payload.email || payload.uid || "").trim().toLowerCase();
    const nowIso = new Date().toISOString();

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const votesSheet = getOrCreateVotesTab(ss, getVoteTabNameForType(itemType));
    const totalsSheet = getOrCreateTotalsTab(ss);

    // 1. Toggle voter in the dedicated category tab (Tab 1, 2, or 3)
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
        votesSheet.appendRow([voteKey, slug, title, voter, nowIso]);
        upvoted = true;
        delta = 1;
      }
    }

    // 2. Update Tab 4 ("Upvote Totals") for fast website sorting & counts
    const totalsLastRow = totalsSheet.getLastRow();
    const existingTotalCell =
      totalsLastRow >= 2
        ? totalsSheet
            .getRange(2, 2, totalsLastRow - 1, 1)
            .createTextFinder(slug)
            .matchEntireCell(true)
            .findNext()
        : null;

    let nextCount = Math.max(0, delta);
    if (existingTotalCell) {
      const rowNum = existingTotalCell.getRow();
      const currentCount = Math.max(0, Number(totalsSheet.getRange(rowNum, 4).getValue()) || 0);
      nextCount = Math.max(0, currentCount + delta);
      totalsSheet.getRange(rowNum, 1, 1, 5).setValues([[itemType, slug, title, nextCount, nowIso]]);
    } else {
      totalsSheet.appendRow([itemType, slug, title, nextCount, nowIso]);
    }

    // 3. Invalidate cache, read Tab 4 totals, and return response
    CacheService.getScriptCache().remove(CACHE_COUNTS_KEY);
    const counts = readTotalsFromTab4(totalsSheet);
    const userUpvotedSlugs = findAllUserUpvotedSlugs(ss, voter);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        type: itemType,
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
