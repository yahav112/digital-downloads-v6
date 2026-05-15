const bcrypt = require('bcryptjs');
const { readJSON, writeJSON } = require('./db');

async function resetAdminPassword() {
  const users = readJSON('users.json');

  let admin = users.find(u => u.email === 'admin@test.com');

  if (!admin) {
    admin = {
      id: 'admin-001',
      name: 'Admin',
      email: 'admin@test.com',
      role: 'admin',
      status: 'approved',
      avatar: '/images/default-avatar.png',
      suspicious: false
    };
    users.push(admin);
  }

  admin.password = await bcrypt.hash('123456', 10);
  admin.role = 'admin';
  admin.status = 'approved';

  writeJSON('users.json', users);

  console.log('Admin password reset complete');
  console.log('Email: admin@test.com');
  console.log('Password: 123456');
}

resetAdminPassword();
