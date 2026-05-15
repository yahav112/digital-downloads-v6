const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readJSON, writeJSON } = require('../db');
const { requireAdmin } = require('../middleware/auth');
const { log } = require('../middleware/logger');

const productStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/downloads')),
  filename: (req, file, cb) => cb(null, uuidv4() + '-' + file.originalname)
});
const upload = multer({ storage: productStorage });

// Admin dashboard
router.get('/', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// API: Get stats
router.get('/api/stats', requireAdmin, (req, res) => {
  const users    = readJSON('users.json');
  const products = readJSON('products.json');
  const payments = readJSON('payments.json');
  const logs     = readJSON('logs.json');
  const reports  = readJSON('reports.json');
  const dmca     = readJSON('dmca-reports.json');
  const rights   = readJSON('rights-reports.json');
  res.json({
    totalUsers:      users.filter(u => u.role !== 'admin').length,
    pendingUsers:    users.filter(u => u.status === 'pending').length,
    blockedUsers:    users.filter(u => u.status === 'blocked').length,
    suspiciousUsers: users.filter(u => u.suspicious).length,
    totalProducts:   products.length,
    totalPayments:   payments.length,
    paidPayments:    payments.filter(p => p.status === 'paid').length,
    pendingPayments: payments.filter(p => p.status === 'pending').length,
    newReports:      reports.filter(r => r.status === 'new').length,
    newDmca:         dmca.filter(r => r.status === 'new').length,
    newRights:       rights.filter(r => r.status === 'new').length,
    recentLogs:      logs.slice(0, 10)
  });
});

// API: Get all users
router.get('/api/users', requireAdmin, (req, res) => {
  const users = readJSON('users.json');
  res.json(users.map(u => ({ ...u, password: undefined })));
});

// API: Update user status
router.post('/api/users/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const users = readJSON('users.json');
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'משתמש לא נמצא' });
  users[idx].status = status;
  writeJSON('users.json', users);
  log('admin_update', req.session.user.id, `עדכון סטטוס משתמש ${users[idx].email} ל-${status}`, req);
  res.json({ success: true });
});

// API: Toggle suspicious
router.post('/api/users/:id/suspicious', requireAdmin, (req, res) => {
  const users = readJSON('users.json');
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.json({ success: false });
  users[idx].suspicious = !users[idx].suspicious;
  writeJSON('users.json', users);
  log('admin_update', req.session.user.id, `סימון חשוד: ${users[idx].email} = ${users[idx].suspicious}`, req);
  res.json({ success: true, suspicious: users[idx].suspicious });
});

// API: Make admin
router.post('/api/users/:id/make-admin', requireAdmin, (req, res) => {
  const users = readJSON('users.json');
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.json({ success: false });
  users[idx].role = users[idx].role === 'admin' ? 'user' : 'admin';
  writeJSON('users.json', users);
  log('admin_update', req.session.user.id, `שינוי תפקיד: ${users[idx].email} = ${users[idx].role}`, req);
  res.json({ success: true, role: users[idx].role });
});

// API: Delete user
router.delete('/api/users/:id', requireAdmin, (req, res) => {
  let users = readJSON('users.json');
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.json({ success: false });
  users = users.filter(u => u.id !== req.params.id);
  writeJSON('users.json', users);
  log('admin_update', req.session.user.id, `מחיקת משתמש: ${user.email}`, req);
  res.json({ success: true });
});

// API: Get all products
router.get('/api/products', requireAdmin, (req, res) => {
  res.json(readJSON('products.json'));
});

// API: Add product
router.post('/api/products', requireAdmin, upload.single('file'), (req, res) => {
  const { name, description, price, category } = req.body;
  if (!name || !price) return res.json({ success: false, message: 'שם ומחיר חובה' });
  const products = readJSON('products.json');
  const newProduct = {
    id: uuidv4(),
    name,
    description: description || '',
    price: parseFloat(price),
    category: category || 'כללי',
    filename: req.file ? req.file.filename : null,
    originalName: req.file ? req.file.originalname : null,
    fileSize: req.file ? (req.file.size / 1024 / 1024).toFixed(2) + 'MB' : '0MB',
    active: true,
    createdAt: new Date().toISOString()
  };
  products.push(newProduct);
  writeJSON('products.json', products);
  log('admin_update', req.session.user.id, `הוספת מוצר: ${name}`, req);
  res.json({ success: true, product: newProduct });
});

// API: Update product
router.put('/api/products/:id', requireAdmin, (req, res) => {
  const { name, description, price, category, active } = req.body;
  const products = readJSON('products.json');
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.json({ success: false });
  if (name) products[idx].name = name;
  if (description !== undefined) products[idx].description = description;
  if (price) products[idx].price = parseFloat(price);
  if (category) products[idx].category = category;
  if (active !== undefined) products[idx].active = active;
  writeJSON('products.json', products);
  log('admin_update', req.session.user.id, `עדכון מוצר: ${products[idx].name}`, req);
  res.json({ success: true });
});

// API: Delete product
router.delete('/api/products/:id', requireAdmin, (req, res) => {
  let products = readJSON('products.json');
  const prod = products.find(p => p.id === req.params.id);
  if (!prod) return res.json({ success: false });
  products = products.filter(p => p.id !== req.params.id);
  writeJSON('products.json', products);
  log('admin_update', req.session.user.id, `מחיקת מוצר: ${prod.name}`, req);
  res.json({ success: true });
});

// API: Get payments
router.get('/api/payments', requireAdmin, (req, res) => {
  const payments = readJSON('payments.json');
  const users = readJSON('users.json');
  const products = readJSON('products.json');
  const enriched = payments.map(p => ({
    ...p,
    userName: users.find(u => u.id === p.userId)?.name || 'לא ידוע',
    userEmail: users.find(u => u.id === p.userId)?.email || '',
    productName: products.find(pr => pr.id === p.productId)?.name || 'לא ידוע'
  }));
  res.json(enriched);
});

// API: Update payment status
router.post('/api/payments/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'paid', 'unpaid'];
  if (!allowed.includes(status)) return res.json({ success: false, message: 'סטטוס לא חוקי' });

  const payments = readJSON('payments.json');
  const users = readJSON('users.json');
  const idx = payments.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'תשלום לא נמצא' });

  payments[idx].status = status;
  payments[idx].updatedAt = new Date().toISOString();

  const userId = payments[idx].userId;
  const productId = payments[idx].productId;
  const userIdx = users.findIndex(u => u.id === userId);

  if (userIdx !== -1 && productId) {
    if (!Array.isArray(users[userIdx].purchases)) users[userIdx].purchases = [];

    if (status === 'paid') {
      if (!users[userIdx].purchases.includes(productId)) {
        users[userIdx].purchases.push(productId);
      }
    }

    if (status === 'unpaid') {
      users[userIdx].purchases = users[userIdx].purchases.filter(pid => pid !== productId);
    }

    writeJSON('users.json', users);
  }

  writeJSON('payments.json', payments);
  log('admin_update', req.session.user.id, `עדכון תשלום ${req.params.id} ל-${status}`, req);
  res.json({ success: true });
});

// API: Delete payment
router.delete('/api/payments/:id', requireAdmin, (req, res) => {
  const removeAccess = req.query.removeAccess === '1';
  let payments = readJSON('payments.json');
  const users = readJSON('users.json');
  const payment = payments.find(p => p.id === req.params.id);

  if (!payment) return res.json({ success: false, message: 'תשלום לא נמצא' });

  payments = payments.filter(p => p.id !== req.params.id);
  writeJSON('payments.json', payments);

  if (removeAccess && payment.userId && payment.productId) {
    const userIdx = users.findIndex(u => u.id === payment.userId);
    if (userIdx !== -1 && Array.isArray(users[userIdx].purchases)) {
      users[userIdx].purchases = users[userIdx].purchases.filter(pid => pid !== payment.productId);
      writeJSON('users.json', users);
    }
  }

  log('admin_update', req.session.user.id, `מחיקת תשלום ${req.params.id}${removeAccess ? ' והסרת גישה' : ''}`, req);
  res.json({ success: true });
});

// API: Get rights holder reports
router.get('/api/rights-reports', requireAdmin, (req, res) => {
  const reports = readJSON('rights-reports.json');
  res.json(reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// API: Update rights holder report status
router.post('/api/rights-reports/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const allowed = ['new', 'in_progress', 'resolved', 'rejected'];
  if (!allowed.includes(status)) return res.json({ success: false, message: 'סטטוס לא חוקי' });

  const reports = readJSON('rights-reports.json');
  const idx = reports.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'דיווח לא נמצא' });

  reports[idx].status = status;
  reports[idx].updatedAt = new Date().toISOString();
  writeJSON('rights-reports.json', reports);

  log('admin_update', req.session.user.id, `עדכון דיווח בעל זכויות ${req.params.id} ל-${status}`, req);
  res.json({ success: true });
});

// API: Delete rights holder report
router.delete('/api/rights-reports/:id', requireAdmin, (req, res) => {
  let reports = readJSON('rights-reports.json');
  const report = reports.find(r => r.id === req.params.id);
  if (!report) return res.json({ success: false, message: 'דיווח לא נמצא' });

  reports = reports.filter(r => r.id !== req.params.id);
  writeJSON('rights-reports.json', reports);

  log('admin_update', req.session.user.id, `מחיקת דיווח בעל זכויות: ${report.companyName || report.businessEmail}`, req);
  res.json({ success: true });
});

// API: Get logs
router.get('/api/logs', requireAdmin, (req, res) => {
  const logs = readJSON('logs.json');
  res.json(logs);
});

// API: Clear logs
router.delete('/api/logs', requireAdmin, (req, res) => {
  writeJSON('logs.json', []);
  res.json({ success: true });
});

// ─── FINANCIAL REPORTS ───────────────────────────────────────────────────────

// API: Financial report summary + full table
router.get('/api/reports/financial', requireAdmin, (req, res) => {
  const payments = readJSON('payments.json');
  const users    = readJSON('users.json');
  const products = readJSON('products.json');

  const enriched = payments.map(p => ({
    ...p,
    userName:    users.find(u => u.id === p.userId)?.name    || 'לא ידוע',
    userEmail:   users.find(u => u.id === p.userId)?.email   || '',
    productName: products.find(pr => pr.id === p.productId)?.name || 'לא ידוע',
  }));

  const paid    = enriched.filter(p => p.status === 'paid');
  const pending = enriched.filter(p => p.status === 'pending');
  const unpaid  = enriched.filter(p => p.status === 'unpaid');

  const totalRevenue = paid.reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingRevenue = pending.reduce((sum, p) => sum + (p.amount || 0), 0);

  res.json({
    summary: {
      totalRevenue,
      pendingRevenue,
      paidCount:    paid.length,
      pendingCount: pending.length,
      unpaidCount:  unpaid.length,
      totalCount:   payments.length,
    },
    rows: enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  });
});

// ─── USER REPORTS (COMPLAINTS) ───────────────────────────────────────────────

// API: Get all reports (admin)
router.get('/api/reports', requireAdmin, (req, res) => {
  const reports = readJSON('reports.json');
  const users   = readJSON('users.json');
  const enriched = reports.map(r => ({
    ...r,
    userName:  users.find(u => u.id === r.userId)?.name  || 'לא ידוע',
    userEmail: users.find(u => u.id === r.userId)?.email || '',
  }));
  res.json(enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// API: Update report status
router.post('/api/reports/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const allowed = ['new', 'in_progress', 'closed'];
  if (!allowed.includes(status)) return res.json({ success: false, message: 'סטטוס לא חוקי' });

  const reports = readJSON('reports.json');
  const idx = reports.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.json({ success: false, message: 'דיווח לא נמצא' });

  const oldStatus = reports[idx].status;
  reports[idx].status    = status;
  reports[idx].updatedAt = new Date().toISOString();
  writeJSON('reports.json', reports);

  const statusLabel = { new: 'חדש', in_progress: 'בטיפול', closed: 'נסגר' };
  log('admin_update', req.session.user.id,
    `עדכון דיווח #${req.params.id.slice(-6)}: ${statusLabel[oldStatus] || oldStatus} → ${statusLabel[status]}`, req);

  res.json({ success: true });
});

// API: Delete report
router.delete('/api/reports/:id', requireAdmin, (req, res) => {
  let reports = readJSON('reports.json');
  const report = reports.find(r => r.id === req.params.id);
  if (!report) return res.json({ success: false });
  reports = reports.filter(r => r.id !== req.params.id);
  writeJSON('reports.json', reports);
  log('admin_update', req.session.user.id, `מחיקת דיווח מסוג "${report.type}" ממשתמש ${report.userId}`, req);
  res.json({ success: true });
});

module.exports = router;
