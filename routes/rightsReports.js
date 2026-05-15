const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '../data/rights-reports.json');
const UPLOAD_DIR = path.join(__dirname, '../public/uploads/rights');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const txt = fs.readFileSync(filePath, 'utf8').trim();
    if (!txt) return [];
    return JSON.parse(txt);
  } catch (err) {
    console.error('rights reports read error:', err.message);
    return [];
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function safeName(name) {
  return String(name || 'file').replace(/[^\w.\-\u0590-\u05FF]/g, '_');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    cb(null, Date.now() + '_' + safeName(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    const ok = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (ok.includes(file.mimetype)) return cb(null, true);
    cb(new Error('סוג קובץ לא נתמך. אפשר PDF, תמונה או Word בלבד.'));
  }
});

router.get('/rights-holder-report', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/rights-holder-report.html'));
});

router.post('/rights-holder-report', upload.array('proofFiles', 5), (req, res) => {
  try {
    const body = req.body;

    const required = ['companyName', 'representativeName', 'businessEmail', 'productName', 'productUrl', 'signature'];
    for (const key of required) {
      if (!String(body[key] || '').trim()) {
        return res.status(400).json({ success: false, message: 'חסר שדה חובה: ' + key });
      }
    }

    if (!body.declaration) {
      return res.status(400).json({ success: false, message: 'חובה לאשר הצהרת בעל זכויות' });
    }

    if (body.companyWebsite && !String(body.companyWebsite).includes('.')) {
      return res.status(400).json({ success: false, message: 'אתר חברה לא תקין' });
    }

    if (body.officialDomain && !String(body.officialDomain).includes('.')) {
      return res.status(400).json({ success: false, message: 'דומיין רשמי לא תקין' });
    }

    const reports = readJSON(DATA_FILE);
    const newReport = {
      id: 'rights_' + Date.now(),
      type: 'company_rights_holder',
      status: 'new',
      companyName: body.companyName,
      representativeName: body.representativeName,
      role: body.role || '',
      businessEmail: body.businessEmail,
      companyWebsite: body.companyWebsite || '',
      officialDomain: body.officialDomain || '',
      productName: body.productName,
      productUrl: body.productUrl,
      rightType: body.rightType || 'other',
      description: body.description || '',
      signature: body.signature,
      declaration: true,
      proofFiles: (req.files || []).map(file => ({
        originalName: file.originalname,
        filename: file.filename,
        url: '/uploads/rights/' + file.filename,
        size: file.size,
        mimeType: file.mimetype
      })),
      createdAt: new Date().toISOString(),
      updatedAt: null
    };

    reports.unshift(newReport);
    writeJSON(DATA_FILE, reports);

    return res.json({ success: true, message: 'הדיווח נשלח בהצלחה. נבדוק אותו בהקדם.' });
  } catch (err) {
    console.error('rights report submit error:', err);
    return res.status(500).json({ success: false, message: 'שגיאה בשליחת הדיווח' });
  }
});

module.exports = router;
