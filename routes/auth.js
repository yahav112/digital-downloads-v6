const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const { readJSON, writeJSON } = require('../db');
const { log } = require('../middleware/logger');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/avatars')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('קבצי תמונה בלבד'));
  }
});

// GET /login
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

// GET /register
router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.sendFile(path.join(__dirname, '../public/register.html'));
});

// POST /register
router.post('/register', upload.single('avatar'), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.json({ success: false, message: 'כל השדות חובה' });
    }
    if (!req.file) {
      return res.json({ success: false, message: 'תמונת משתמש חובה' });
    }
    const users = readJSON('users.json');
    if (users.find(u => u.email === email)) {
      return res.json({ success: false, message: 'אימייל כבר קיים' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      id: uuidv4(),
      name,
      email,
      password: hashed,
      role: 'user',
      status: 'pending',
      suspicious: false,
      avatar: '/avatars/' + req.file.filename,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeJSON('users.json', users);
    log('register', newUser.id, `הרשמה חדשה: ${email}`, req);
    res.json({ success: true, message: 'נרשמת בהצלחה! ממתין לאישור מנהל' });
  } catch (err) {
    res.json({ success: false, message: 'שגיאה בהרשמה' });
  }
});

// POST /login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readJSON('users.json');
  const user = users.find(u => u.email === email);

  if (!user) {
    log('login_fail', null, `ניסיון כניסה נכשל: ${email} - משתמש לא קיים`, req);
    return res.json({ success: false, message: 'אימייל או סיסמה שגויים' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    log('login_fail', user.id, `ניסיון כניסה נכשל: ${email} - סיסמה שגויה`, req);
    return res.json({ success: false, message: 'אימייל או סיסמה שגויים' });
  }

  if (user.status === 'blocked') {
    log('blocked', user.id, `ניסיון כניסה - משתמש חסום: ${email}`, req);
    return res.json({ success: false, message: 'חשבונך חסום. פנה למנהל' });
  }

  req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatar: user.avatar,
    suspicious: user.suspicious
  };

  log('login', user.id, `כניסה מוצלחת: ${email}`, req);

  if (user.role === 'admin') {
    res.json({ success: true, redirect: '/admin' });
  } else {
    res.json({ success: true, redirect: '/dashboard' });
  }
});

// GET /logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
