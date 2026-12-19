/**
 * Kanaad - contact form backend (Google Apps Script)
 *
 * What it does, every time someone submits the form:
 *   1. Receives the data (doPost)
 *   2. Validates it again on the server
 *   3. Saves it as a new row in the Google Sheet it is attached to
 *   4. Emails you the message (Reply goes straight to the visitor)
 *   5. Sends back a small JSON answer: {ok: true} or {ok: false, error: "..."}
 *
 * It runs on Google's servers, free, no card needed.
 */

const OWNER_EMAIL = "kanadquantum@gmail.com";   // where notifications are sent
const SHEET_NAME  = "Messages";                  // tab name inside the spreadsheet

function doPost(e) {
  // Prevents two simultaneous submissions from overwriting each other.
  const lock = LockService.getScriptLock();   
  try {
    lock.waitLock(10000);

    const p = (e && e.parameter) || {};

    // Honeypot: real people leave this empty. Pretend success so bots learn nothing.
    if (p.website) return json({ ok: true });

    const name         = clean(p.name, 100);
    const email        = clean(p.email, 150);
    const organization = clean(p.organization, 150);
    const message      = clean(p.message, 3000);

    if (!name)                                   return json({ ok: false, error: "Please enter your name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "Please enter a valid email address." });
    if (message.length < 10)                     return json({ ok: false, error: "Your message is too short." });

    saveToSheet([new Date(), name, email, organization, message]);

    MailApp.sendEmail({
      to: OWNER_EMAIL,
      replyTo: email,                                   // hit "Reply" in Gmail to answer the visitor
      subject: "Kanaad website enquiry from " + name,
      body:
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Organization: " + (organization || "-") + "\n\n" +
        message
    });

    return json({ ok: true });

  } catch (err) {
    console.error(err);                                  // visible in Apps Script > Executions
    return json({ ok: false, error: "Server error. Please email us directly." });
  } finally {
    lock.releaseLock();
  }
}

// Opening the URL in a browser sends a GET request: handy to check the deployment is alive.
function doGet() {
  return json({ ok: true, service: "kanaad-contact" });
}

/* ---------------- helpers ---------------- */

function saveToSheet(row) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Time", "Name", "Email", "Organization", "Message"]);
    sheet.setFrozenRows(1);
  }
  // A leading ' stops Sheets from running text like "=1+1" as a formula (formula injection).
  sheet.appendRow(row.map(v => (typeof v === "string" && /^[=+\-@]/.test(v)) ? "'" + v : v));
}

function clean(value, maxLen) {
  return String(value || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, maxLen);
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this ONCE manually from the editor to grant permissions and test email + sheet. */
function testSetup() {
  saveToSheet([new Date(), "Test", "test@example.com", "Test Org", "This is a test row."]);
  MailApp.sendEmail(OWNER_EMAIL, "Kanaad backend test", "If you got this, the email part works.");
}
