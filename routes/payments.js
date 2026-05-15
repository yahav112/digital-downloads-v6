const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const USERS_PATH = path.join(__dirname, '../data/users.json');
const PAYMENTS_PATH = path.join(__dirname, '../data/payments.json');

function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const txt = fs.readFileSync(filePath, 'utf8').trim();
    if (!txt) return [];
    return JSON.parse(txt);
  } catch (err) {
    console.error('JSON read error:', filePath, err.message);
    return [];
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function handleTestPayment(req, res) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'צריך להתחבר לפני תשלום'
    });
  }

  const productId = String(req.body.productId || '').trim();

  if (!productId) {
    return res.status(400).json({
      success: false,
      message: 'חסר productId'
    });
  }

  const users = readJSON(USERS_PATH);
  const sessionUser = req.session.user;

  const userIndex = users.findIndex(u =>
    String(u.id || '') === String(sessionUser.id || '') ||
    String(u.email || '').toLowerCase() === String(sessionUser.email || '').toLowerCase()
  );

  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'משתמש לא נמצא'
    });
  }

  if (users[userIndex].status === 'blocked' || users[userIndex].blocked === true) {
    return res.status(403).json({
      success: false,
      message: 'המשתמש חסום'
    });
  }

  if (!Array.isArray(users[userIndex].purchases)) {
    users[userIndex].purchases = [];
  }

  if (!users[userIndex].purchases.map(String).includes(productId)) {
    users[userIndex].purchases.push(productId);
  }

  users[userIndex].paymentStatus = 'שולם';
  writeJSON(USERS_PATH, users);

  const payments = readJSON(PAYMENTS_PATH);
  payments.unshift({
    id: 'pay_' + Date.now(),
    userId: users[userIndex].id,
    email: users[userIndex].email,
    productId: productId,
    status: 'paid',
    type: 'test',
    createdAt: new Date().toISOString()
  });
  writeJSON(PAYMENTS_PATH, payments);

  req.session.user.purchases = users[userIndex].purchases;
  req.session.user.paymentStatus = 'שולם';

  return res.json({
    success: true,
    message: 'התשלום אושר. ההורדה נפתחה.',
    productId: productId
  });
}

// תומך בשני נתיבים כדי שלא יהיה בלבול
router.post('/test-success', handleTestPayment);
router.post('/payment', handleTestPayment);

module.exports = router;
