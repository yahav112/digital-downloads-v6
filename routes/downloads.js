const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const PRIVATE_DIR = path.join(__dirname, '..', 'private-downloads');
const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');
const PRODUCTS_FILE = path.join(__dirname, '..', 'data', 'products.json');
const PAYMENTS_FILE = path.join(__dirname, '..', 'data', 'payments.json');

function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const txt = fs.readFileSync(filePath, 'utf8').trim();
    if (!txt) return [];
    return JSON.parse(txt);
  } catch (e) {
    console.error('[downloads] JSON error:', filePath, e.message);
    return [];
  }
}

function isAuthenticated(req) {
  return !!(req.session && req.session.user && (req.session.user.id || req.session.user.email));
}

function getCurrentUser(req) {
  return req.session && req.session.user ? req.session.user : null;
}

function findUser(sessionUser) {
  const users = readJSON(USERS_FILE);
  return users.find(u =>
    String(u.id || '') === String(sessionUser.id || '') ||
    String(u.email || '').toLowerCase() === String(sessionUser.email || '').toLowerCase()
  );
}

function findProduct(productId) {
  const products = readJSON(PRODUCTS_FILE);
  return products.find(p => String(p.id) === String(productId));
}

function hasPaid(user, productId) {
  if (!user) return false;
  if (user.blocked || user.status === 'blocked') return false;

  if (Array.isArray(user.purchases) && user.purchases.map(String).includes(String(productId))) {
    return true;
  }

  const payments = readJSON(PAYMENTS_FILE);
  return payments.some(p =>
    String(p.productId) === String(productId) &&
    (p.status === 'paid' || p.status === 'שולם') &&
    (
      String(p.userId || '') === String(user.id || '') ||
      String(p.email || '').toLowerCase() === String(user.email || '').toLowerCase() ||
      String(p.userEmail || '').toLowerCase() === String(user.email || '').toLowerCase()
    )
  );
}

router.get('/downloads/:file', (req, res) => {
  return res.status(403).send('גישה חסומה. הורדה רק אחרי תשלום.');
});

router.get('/private-downloads/:file', (req, res) => {
  return res.status(403).send('גישה חסומה. הורדה רק אחרי תשלום.');
});

router.get('/api/shop/products', (req, res) => {
  const products = readJSON(PRODUCTS_FILE).filter(p => p.status !== 'disabled');
  res.json(products.map(p => ({
    id: p.id,
    name: p.name,
    price: p.price,
    description: p.description || '',
    status: p.status || 'active'
  })));
});

router.get('/api/download/access/:productId', (req, res) => {
  const productId = req.params.productId;

  if (!isAuthenticated(req)) {
    return res.json({ allowed: false, message: 'צריך להתחבר' });
  }

  const sessionUser = getCurrentUser(req);
  const user = findUser(sessionUser);

  if (!user) return res.json({ allowed: false, message: 'משתמש לא נמצא' });
  if (user.blocked || user.status === 'blocked') {
    return res.json({ allowed: false, message: 'החשבון חסום' });
  }

  const product = findProduct(productId);
  if (!product) {
    return res.json({ allowed: false, message: 'המוצר לא קיים' });
  }

  if (!hasPaid(user, productId)) {
    return res.json({ allowed: false, message: 'אין גישה. צריך לשלם קודם.' });
  }

  return res.json({ allowed: true, url: '/secure-download/' + encodeURIComponent(productId) });
});

router.get('/secure-download/:productId', (req, res) => {
  const productId = req.params.productId;

  if (!isAuthenticated(req)) {
    return res.status(401).send('צריך להתחבר');
  }

  const sessionUser = getCurrentUser(req);
  const user = findUser(sessionUser);

  if (!user) return res.status(403).send('משתמש לא נמצא');
  if (user.blocked || user.status === 'blocked') {
    return res.status(403).send('החשבון חסום');
  }

  const product = findProduct(productId);
  if (!product) {
    return res.status(404).send('המוצר לא קיים');
  }

  if (!hasPaid(user, productId)) {
    return res.status(403).send('אין גישה. צריך לשלם קודם.');
  }

  const fileName = path.basename(product.downloadFile || '');
  if (!fileName) {
    return res.status(404).send('לא מוגדר קובץ הורדה למוצר');
  }

  const filePath = path.join(PRIVATE_DIR, fileName);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send('קובץ ההורדה לא נמצא בשרת');
  }

  return res.download(filePath, fileName);
});

router.get('/download/product/:productId', (req, res) => {
  res.redirect('/secure-download/' + encodeURIComponent(req.params.productId));
});

module.exports = router;
