const express = require('express');
const router = express.Router();
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readJSON, writeJSON } = require('../db');
const { requireLogin } = require('../middleware/auth');
const { log } = require('../middleware/logger');

// Dashboard page
router.get('/dashboard', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/dashboard.html'));
});

// API: Current user info
router.get('/api/me', requireLogin, (req, res) => {
  const users = readJSON('users.json');
  const user = users.find(u => u.id === req.session.user.id);
  if (!user) return res.json({ success: false });
  res.json({ ...user, password: undefined });
});

// API: Get products for user
router.get('/api/products', requireLogin, (req, res) => {
  const products = readJSON('products.json');
  const payments = readJSON('payments.json');
  const userPayments = payments.filter(p => p.userId === req.session.user.id && p.status === 'paid');
  const paidIds = userPayments.map(p => p.productId);

  res.json(products.filter(p => p.active).map(p => ({
    ...p,
    purchased: paidIds.includes(p.id)
  })));
});

// API: Purchase product (create pending payment)
router.post('/api/purchase/:productId', requireLogin, (req, res) => {
  const user = req.session.user;
  const products = readJSON('products.json');
  const payments = readJSON('payments.json');

  const product = products.find(p => p.id === req.params.productId);
  if (!product) return res.json({ success: false, message: 'מוצר לא נמצא' });

  const existing = payments.find(p => p.userId === user.id && p.productId === product.id);
  if (existing) return res.json({ success: false, message: 'כבר ביצעת בקשת רכישה למוצר זה' });

  const payment = {
    id: uuidv4(),
    userId: user.id,
    productId: product.id,
    amount: product.price,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  payments.push(payment);
  writeJSON('payments.json', payments);
  log('purchase', user.id, `בקשת רכישה: ${product.name} - ₪${product.price}`, req);
  res.json({ success: true, message: 'בקשת הרכישה נשלחה! ממתין לאישור תשלום' });
});

// API: Download product
router.get('/api/download/:productId', requireLogin, (req, res) => {
  const user = req.session.user;
  const users = readJSON('users.json');
  const fullUser = users.find(u => u.id === user.id);

  if (fullUser.status !== 'approved') {
    log('blocked', user.id, `ניסיון הורדה חסום - לא מאושר: ${req.params.productId}`, req);
    return res.json({ success: false, message: 'חשבונך טרם אושר על ידי מנהל' });
  }

  const payments = readJSON('payments.json');
  const payment = payments.find(
    p => p.userId === user.id && p.productId === req.params.productId && p.status === 'paid'
  );

  if (!payment) {
    log('blocked', user.id, `ניסיון הורדה חסום - לא שולם: ${req.params.productId}`, req);
    return res.json({ success: false, message: 'לא ניתן להוריד - תשלום לא אושר' });
  }

  const products = readJSON('products.json');
  const product = products.find(p => p.id === req.params.productId);
  if (!product || !product.filename) {
    return res.json({ success: false, message: 'קובץ לא נמצא' });
  }

  const filePath = path.join(__dirname, '../public/downloads', product.filename);
  log('download', user.id, `הורדה: ${product.name}`, req);

  // Check if file actually exists, if not send a demo response
  const fs = require('fs');
  if (!fs.existsSync(filePath)) {
    // Send a demo text file
    res.setHeader('Content-Disposition', `attachment; filename="${product.originalName || product.name + '.txt'}"`);
    res.setHeader('Content-Type', 'text/plain');
    return res.send(`קובץ דמו: ${product.name}\nהמוצר נרכש בהצלחה!`);
  }

  res.download(filePath, product.originalName || product.filename);
});

// API: My purchases
router.get('/api/my-purchases', requireLogin, (req, res) => {
  const payments = readJSON('payments.json');
  const products = readJSON('products.json');
  const myPayments = payments.filter(p => p.userId === req.session.user.id);
  const enriched = myPayments.map(p => ({
    ...p,
    productName: products.find(pr => pr.id === p.productId)?.name || 'לא ידוע',
    productPrice: products.find(pr => pr.id === p.productId)?.price || 0
  }));
  res.json(enriched);
});

// API: Submit a user report
router.post('/api/reports', requireLogin, (req, res) => {
  const users   = readJSON('users.json');
  const user    = users.find(u => u.id === req.session.user.id);

  if (!user) return res.status(401).json({ success: false, message: 'לא מחובר' });
  if (user.status === 'blocked') return res.status(403).json({ success: false, message: 'חשבונך חסום ואינך יכול לשלוח דיווח' });

  const { type, description } = req.body;
  const allowedTypes = ['illegal_file', 'illegal_content', 'download_issue', 'payment_issue', 'other'];
  if (!allowedTypes.includes(type)) return res.json({ success: false, message: 'סוג דיווח לא חוקי' });
  if (!description || description.trim().length < 5) return res.json({ success: false, message: 'יש להזין תיאור של לפחות 5 תווים' });

  const { v4: uuidv4 } = require('uuid');
  const reports = readJSON('reports.json');

  const typeLabel = {
    illegal_file: 'קובץ לא חוקי', illegal_content: 'תוכן לא חוקי',
    download_issue: 'בעיית הורדה', payment_issue: 'בעיית תשלום', other: 'אחר'
  };

  const report = {
    id: uuidv4(),
    userId:      user.id,
    type,
    typeLabel:   typeLabel[type],
    description: description.trim(),
    status:      'new',
    createdAt:   new Date().toISOString(),
    updatedAt:   new Date().toISOString(),
  };
  reports.push(report);
  writeJSON('reports.json', reports);
  log('report', user.id, `דיווח חדש מסוג "${typeLabel[type]}": ${description.trim().slice(0, 80)}`, req);

  res.json({ success: true, message: 'הדיווח נשלח בהצלחה. המנהל יטפל בו בהקדם.' });
});

module.exports = router;
