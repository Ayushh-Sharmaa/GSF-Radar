/**
 * Google Apps Script handler for your existing GSF RADAR Subscription Spreadsheet.
 * Adds support for the "Insider Thread Upvotes" tab alongside your existing
 * subscriber collection in doGet / doPost.
 *
 * Columns created automatically in "Insider Thread Upvotes":
 *   Slug | Thread Heading | Upvote Count | Voter Emails/UIDs | Updated At
 */

const UPVOTE_SHEET_NAME = "Insider Thread Upvotes";

function getOrCreateUpvoteSheet(ss) {
  let sheet = ss.getSheetByName(UPVOTE_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(UPVOTE_SHEET_NAME);
    sheet.appendRow(["Slug", "Thread Heading", "Upvote Count", "Voters", "Updated At"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function handleGetUpvotes(ss, voterEmail) {
  const sheet = getOrCreateUpvoteSheet(ss);
  const rows = sheet.getDataRange().getValues();
  const counts = {};
  const userUpvotedSlugs = [];
  const normalizedVoter = String(voterEmail || "").trim().toLowerCase();

  for (let i = 1; i < rows.length; i++) {
    const slug = String(rows[i][0] || "").trim();
    if (!slug) continue;
    const count = Math.max(0, Number(rows[i][2]) || 0);
    const votersRaw = String(rows[i][3] || "");
    const voters = votersRaw ? votersRaw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
    counts[slug] = count;
    if (normalizedVoter && voters.indexOf(normalizedVoter) !== -1) {
      userUpvotedSlugs.push(slug);
    }
  }

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, counts: counts, userUpvotedSlugs: userUpvotedSlugs })
  ).setMimeType(ContentService.MimeType.JSON);
}

function handlePostUpvote(ss, payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getOrCreateUpvoteSheet(ss);
    const slug = String(payload.slug || "").trim();
    const title = String(payload.title || slug).trim();
    const voter = String(payload.email || payload.uid || "").trim().toLowerCase();
    const rows = sheet.getDataRange().getValues();

    let targetRowIndex = -1;
    let existingVoters = [];
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0] || "").trim() === slug) {
        targetRowIndex = i + 1;
        const rawVoters = String(rows[i][3] || "");
        existingVoters = rawVoters ? rawVoters.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
        break;
      }
    }

    const alreadyVoted = voter && existingVoters.indexOf(voter) !== -1;
    let nextVoters = existingVoters.slice();
    if (alreadyVoted) {
      nextVoters = nextVoters.filter((v) => v !== voter);
    } else if (voter) {
      nextVoters.push(voter);
    }

    const nextCount = nextVoters.length;
    const nowIso = new Date().toISOString();

    if (targetRowIndex === -1) {
      sheet.appendRow([slug, title, nextCount, nextVoters.join(", "), nowIso]);
    } else {
      sheet.getRange(targetRowIndex, 2, 1, 4).setValues([[title, nextCount, nextVoters.join(", "), nowIso]]);
    }

    // Recompute full counts map
    const updatedRows = sheet.getDataRange().getValues();
    const counts = {};
    const userUpvotedSlugs = [];
    for (let i = 1; i < updatedRows.length; i++) {
      const s = String(updatedRows[i][0] || "").trim();
      if (!s) continue;
      const c = Math.max(0, Number(updatedRows[i][2]) || 0);
      const vr = String(updatedRows[i][3] || "");
      const vs = vr ? vr.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean) : [];
      counts[s] = c;
      if (voter && vs.indexOf(voter) !== -1) {
        userUpvotedSlugs.push(s);
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, slug: slug, upvoted: !alreadyVoted, count: nextCount, counts: counts, userUpvotedSlugs: userUpvotedSlugs })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
