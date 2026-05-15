const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readJSON, writeJSON } = require('../db');
const { requireAdmin }        = require('../middleware/auth');
const { log }                 = require('../middleware/logger');

// ════════════════════════════════════════════════════════════════════════════
// ANTI-SPAM ENGINE
// Two independent rate-limit layers, both must pass:
//   1. Per normalised email  — max 3 submissions per 60-minute window
//   2. Per client IP         — max 5 submissions per 60-minute window
//
// Storage: plain in-memory Map (survives server restarts only via the
// persisted dmca-blocks.json file for email-level permanent bans).
// No extra npm packages required.
// ════════════════════════════════════════════════════════════════════════════

// ── Config (easy to tune) ────────────────────────────────────────────────────
const SPAM_CFG = {
  email: {
    windowMs:    60 * 60 * 1000,   // 1 hour rolling window
    maxAttempts: 3,                 // max submissions per email per window
    blockMs:     6 * 60 * 60 * 1000, // 6-hour temp-block after limit exceeded
  },
  ip: {
    windowMs:    60 * 60 * 1000,   // 1 hour rolling window
    maxAttempts: 5,                 // max submissions per IP per window
    blockMs:     2 * 60 * 60 * 1000, // 2-hour temp-block
  },
};

// ── In-memory stores ─────────────────────────────────────────────────────────
// Structure: Map<key, { attempts: [{ts}], blockedUntil: number|null }>
const emailStore = new Map();
const ipStore    = new Map();

function getClientIp(req) {
  return (req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown')
    .split(',')[0].trim();
}

// Normalise email so "Legal@Company.COM" and "legal@company.com" are the same key
function normaliseEmail(email) {
  return email.trim().toLowerCase();
}

/**
 * Check and record a submission attempt.
 * @param {Map}    store   - emailStore or ipStore
 * @param {string} key     - email or IP
 * @param {object} cfg     - SPAM_CFG.email or SPAM_CFG.ip
 * @returns {{ blocked: boolean, blockedUntil: Date|null, remaining: number }}
 */
function checkRateLimit(store, key, cfg) {
  const now  = Date.now();
  let entry  = store.get(key);

  if (!entry) {
    entry = { attempts: [], blockedUntil: null };
    store.set(key, entry);
  }

  // Still in a hard block?
  if (entry.blockedUntil && now < entry.blockedUntil) {
    return { blocked: true, blockedUntil: new Date(entry.blockedUntil), remaining: 0 };
  }

  // Expire old attempts outside the rolling window
  entry.attempts = entry.attempts.filter(a => now - a.ts < cfg.windowMs);

  // Record this attempt
  entry.attempts.push({ ts: now });

  // Exceeded limit → apply block
  if (entry.attempts.length > cfg.maxAttempts) {
    entry.blockedUntil = now + cfg.blockMs;
    entry.attempts     = [];            // reset so the block timer is clean
    return { blocked: true, blockedUntil: new Date(entry.blockedUntil), remaining: 0 };
  }

  const remaining = cfg.maxAttempts - entry.attempts.length;
  return { blocked: false, blockedUntil: null, remaining };
}

/**
 * Persist a permanent email block to dmca-blocks.json so it survives restarts.
 */
function persistEmailBlock(email, blockedUntil) {
  const blocks = readJSON('dmca-blocks.json');
  const idx    = blocks.findIndex(b => b.email === email);
  const entry  = { email, blockedUntil: blockedUntil.toISOString() };
  if (idx === -1) blocks.push(entry); else blocks[idx] = entry;
  writeJSON('dmca-blocks.json', blocks);
}

/**
 * On startup, re-hydrate email blocks from disk into memory so bans survive
 * a server restart (IP blocks are always ephemeral).
 */
function hydrateBlocksFromDisk() {
  try {
    const blocks = readJSON('dmca-blocks.json');
    const now    = Date.now();
    blocks.forEach(b => {
      const until = new Date(b.blockedUntil).getTime();
      if (until > now) {                    // still active
        emailStore.set(b.email, { attempts: [], blockedUntil: until });
      }
    });
  } catch { /* file may not exist yet */ }
}
hydrateBlocksFromDisk();

// ── Periodic in-memory cleanup (every 30 min) ────────────────────────────────
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of emailStore) {
    if (entry.blockedUntil && entry.blockedUntil < now) emailStore.delete(key);
    else if (!entry.blockedUntil && entry.attempts.every(a => now - a.ts >= SPAM_CFG.email.windowMs)) emailStore.delete(key);
  }
  for (const [key, entry] of ipStore) {
    if (entry.blockedUntil && entry.blockedUntil < now) ipStore.delete(key);
    else if (!entry.blockedUntil && entry.attempts.every(a => now - a.ts >= SPAM_CFG.ip.windowMs)) ipStore.delete(key);
  }
}, 30 * 60 * 1000);

// ── Friendly Hebrew time formatter ───────────────────────────────────────────
function formatBlockTime(date) {
  const diffMs  = date.getTime() - Date.now();
  const diffMin = Math.ceil(diffMs / 60000);
  if (diffMin < 60) return `${diffMin} דקות`;
  const hrs = Math.ceil(diffMin / 60);
  return `${hrs} שעות`;
}

// ════════════════════════════════════════════════════════════════════════════
// DOMAIN BLOCK-LIST
// ════════════════════════════════════════════════════════════════════════════
const BLOCKED_DOMAINS = new Set([
  'gmail.com','googlemail.com','yahoo.com','yahoo.co.il','ymail.com',
  'hotmail.com','hotmail.co.il','outlook.com','live.com','msn.com',
  'walla.co.il','walla.com','walla.net',
  'bezeqint.net','netvision.net.il','internet.il',
  'icloud.com','me.com','mac.com',
  'protonmail.com','proton.me',
  'aol.com','zoho.com',
  'mail.com','inbox.com','yandex.com','yandex.ru',
  'gmx.com','gmx.net',
  '10minutemail.com','mailinator.com','guerrillamail.com','tempmail.com',
  'sharklasers.com','guerrillamailblock.com','grr.la','guerrillamail.info',
  'spam4.me','trashmail.com','throwam.com',
]);

function isBusinessEmail(email) {
  if (!email || !email.includes('@')) return false;
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  if (BLOCKED_DOMAINS.has(domain)) return false;
  const parts = domain.split('.');
  if (parts.length < 2) return false;
  if (parts[parts.length - 1].length < 2) return false;
  return true;
}

// ── Public: Submit DMCA report ────────────────────────────────────────────────

router.post('/api/dmca', (req, res) => {
  const { company, name, email, product, link, proof, declaration } = req.body;
  const clientIp = getClientIp(req);

  // ── 1. Field presence validation ──────────────────────────────────────────
  const missing = [];
  if (!company?.trim())  missing.push('שם החברה');
  if (!name?.trim())     missing.push('שם מלא');
  if (!email?.trim())    missing.push('אימייל רשמי');
  if (!product?.trim())  missing.push('שם המוצר');
  if (!link?.trim())     missing.push('קישור למוצר');
  if (!proof?.trim())    missing.push('הוכחת בעלות');
  if (!declaration)      missing.push('הצהרה משפטית');

  if (missing.length) {
    return res.json({ success: false, message: `שדות חסרים: ${missing.join(', ')}` });
  }

  // ── 2. Business email validation ──────────────────────────────────────────
  if (!isBusinessEmail(email.trim())) {
    return res.json({
      success: false,
      message: 'יש להזין אימייל עסקי רשמי. אימיילים ממספקים חינמיים (Gmail, Walla וכד׳) אינם מתקבלים.'
    });
  }

  // ── 3. URL validation ────────────────────────────────────────────────────
  try { new URL(link.trim()); } catch {
    return res.json({ success: false, message: 'הקישור למוצר אינו תקין. יש לכלול http:// או https://' });
  }

  const normEmail = normaliseEmail(email);

  // ── 4. ANTI-SPAM: IP check (fast, before email check) ────────────────────
  const ipResult = checkRateLimit(ipStore, clientIp, SPAM_CFG.ip);
  if (ipResult.blocked) {
    log('DMCA_SPAM', 'anonymous',
      `IP חסום: ${clientIp} — ניסיון שליחת DMCA לאחר חריגה (חסום עד ${ipResult.blockedUntil.toISOString()})`, req);
    return res.status(429).json({
      success: false,
      blocked: true,
      reason:  'ip',
      message: `יותר מדי ניסיונות מכתובת ה-IP שלך. הגישה חסומה למשך ${formatBlockTime(ipResult.blockedUntil)}.`,
    });
  }

  // ── 5. ANTI-SPAM: Email check ─────────────────────────────────────────────
  const emailResult = checkRateLimit(emailStore, normEmail, SPAM_CFG.email);
  if (emailResult.blocked) {
    // Persist to disk so a server restart won't lift the ban
    persistEmailBlock(normEmail, emailResult.blockedUntil);
    log('DMCA_SPAM', 'anonymous',
      `אימייל חסום: ${normEmail} מ-IP ${clientIp} — חריגת מכסה (חסום עד ${emailResult.blockedUntil.toISOString()})`, req);
    return res.status(429).json({
      success: false,
      blocked: true,
      reason:  'email',
      message: `האימייל ${normEmail} שלח יותר מדי דיווחים בזמן קצר. החשבון חסום לשליחה למשך ${formatBlockTime(emailResult.blockedUntil)}.`,
    });
  }

  // ── 6. Save report ────────────────────────────────────────────────────────
  const report = {
    id:          uuidv4(),
    company:     company.trim(),
    name:        name.trim(),
    email:       normEmail,
    product:     product.trim(),
    link:        link.trim(),
    proof:       proof.trim(),
    declaration: true,
    status:      'new',
    ip:          clientIp,
    timestamp:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };

  const reports = readJSON('dmca-reports.json');
  reports.unshift(report);
  writeJSON('dmca-reports.json', reports);

  log('DMCA_REPORT', 'anonymous',
    `דיווח DMCA חדש מ-${report.company} (${normEmail} / IP:${clientIp}) על מוצר "${report.product}" — נותרו ${emailResult.remaining} שליחות בשעה הקרובה`, req);

  // Warn in response if close to limit
  const warningMsg = emailResult.remaining <= 1
    ? ` שים לב: נותרה שליחה אחת נוספת מאימייל זה בשעה הקרובה.`
    : '';

  res.json({
    success: true,
    message: `דיווח ה-DMCA התקבל בהצלחה. נחזור אליך בהקדם.${warningMsg}`,
  });
});

// ── Admin: List all DMCA reports ─────────────────────────────────────────────

router.get('/admin/api/dmca', requireAdmin, (req, res) => {
  const reports = readJSON('dmca-reports.json');
  res.json(reports);
});

// ── Admin: Get spam status (blocks) ──────────────────────────────────────────

router.get('/admin/api/dmca/spam-status', requireAdmin, (req, res) => {
  const now = Date.now();
  const emailBlocks = [];
  const ipBlocks    = [];

  for (const [email, entry] of emailStore) {
    if (entry.blockedUntil && entry.blockedUntil > now) {
      emailBlocks.push({
        email,
        blockedUntil: new Date(entry.blockedUntil).toISOString(),
        remainingMs:  entry.blockedUntil - now,
      });
    }
  }
  for (const [ip, entry] of ipStore) {
    if (entry.blockedUntil && entry.blockedUntil > now) {
      ipBlocks.push({
        ip,
        blockedUntil: new Date(entry.blockedUntil).toISOString(),
        remainingMs:  entry.blockedUntil - now,
      });
    }
  }

  res.json({ emailBlocks, ipBlocks });
});

// ── Admin: Manually unblock an email ─────────────────────────────────────────

router.post('/admin/api/dmca/unblock-email', requireAdmin, (req, res) => {
  const { email } = req.body;
  if (!email) return res.json({ success: false, message: 'אימייל חסר' });
  const norm = normaliseEmail(email);
  emailStore.delete(norm);

  // Remove from persisted blocks too
  let blocks = readJSON('dmca-blocks.json');
  blocks = blocks.filter(b => b.email !== norm);
  writeJSON('dmca-blocks.json', blocks);

  log('admin_update', req.session.user.id, `הסרת חסימת DMCA לאימייל: ${norm}`, req);
  res.json({ success: true });
});

// ── Admin: Manually unblock an IP ────────────────────────────────────────────

router.post('/admin/api/dmca/unblock-ip', requireAdmin, (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.json({ success: false, message: 'IP חסר' });
  ipStore.delete(ip);
  log('admin_update', req.session.user.id, `הסרת חסימת DMCA ל-IP: ${ip}`, req);
  res.json({ success: true });
});

// ── Admin: Update status ──────────────────────────────────────────────────────

router.post('/admin/api/dmca/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const allowed = ['new', 'resolved', 'rejected'];
  if (!allowed.includes(status)) return res.json({ success: false, message: 'סטטוס לא חוקי' });

  const reports = readJSON('dmca-reports.json');
  const idx     = reports.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'דיווח לא נמצא' });

  const report = reports[idx];
  report.status    = status;
  report.updatedAt = new Date().toISOString();
  writeJSON('dmca-reports.json', reports);

  const label = { resolved: 'אושר ומוצר הוסר', rejected: 'נדחה', new: 'חדש' };
  log('admin_update', req.session.user.id,
    `DMCA #${req.params.id.slice(-6)} מ-${report.company}: ${label[status]}`, req);

  res.json({ success: true });
});

// ── Admin: Approve + auto-delete matching product ────────────────────────────

router.post('/admin/api/dmca/:id/approve', requireAdmin, (req, res) => {
  const reports = readJSON('dmca-reports.json');
  const idx     = reports.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'דיווח לא נמצא' });

  const report = reports[idx];

  let products      = readJSON('products.json');
  const productName = report.product.toLowerCase();
  const matchIdx    = products.findIndex(p =>
    p.name.toLowerCase().includes(productName) || productName.includes(p.name.toLowerCase())
  );
  let removedProduct = null;

  if (matchIdx !== -1) {
    removedProduct = products[matchIdx];
    products.splice(matchIdx, 1);
    writeJSON('products.json', products);
  }

  report.status    = 'resolved';
  report.updatedAt = new Date().toISOString();
  writeJSON('dmca-reports.json', reports);

  const logMsg = removedProduct
    ? `DMCA אושר: דיווח מ-${report.company} — מוצר "${removedProduct.name}" הוסר`
    : `DMCA אושר: דיווח מ-${report.company} — לא נמצא מוצר תואם לשם "${report.product}"`;

  log('admin_update', req.session.user.id, logMsg, req);

  res.json({ success: true, removedProduct: removedProduct ? removedProduct.name : null });
});

// ── Admin: Delete DMCA report ────────────────────────────────────────────────

router.delete('/admin/api/dmca/:id', requireAdmin, (req, res) => {
  let reports = readJSON('dmca-reports.json');
  const report = reports.find(r => r.id === req.params.id);
  if (!report) return res.json({ success: false });

  reports = reports.filter(r => r.id !== req.params.id);
  writeJSON('dmca-reports.json', reports);

  log('admin_update', req.session.user.id,
    `מחיקת דיווח DMCA מ-${report.company} (${report.email})`, req);

  res.json({ success: true });
});

module.exports = router;
