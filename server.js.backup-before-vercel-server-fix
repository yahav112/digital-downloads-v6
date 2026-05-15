const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure directories exist
['data', 'public/avatars', 'public/downloads'].forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'digital-downloads-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', require('./routes/auth'));
app.use('/admin', require('./routes/admin'));
app.use('/', require('./routes/user'));
app.use('/', require('./routes/dmca'));
app.use('/', require('./routes/rightsReports'));
app.use('/', require('./routes/downloads'))
app.use('/api/payments', require('./routes/payments'));
// Root redirect
app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect(req.session.user.role === 'admin' ? '/admin' : '/dashboard');
  }
  res.redirect('/login');
});

app.listen(PORT, () => {
  console.log(`\n✅ Digital Downloads מופעל!`);
  console.log(`🌐 פתח בדפדפן: http://localhost:${PORT}`);
  console.log(`👤 מנהל: admin@test.com / 123456\n`);
});
