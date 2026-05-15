const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

const cssTargets = [
  path.join(root, 'public', 'css'),
  path.join(root, 'css')
];

const cssPatch = `

/* FIX RTL/LTR PROFILE LAYOUT */

.user-card,
.profile-card,
.dashboard-user-box,
.sidebar-user-box,
.profile-box,
.user-box,
.account-box,
.profile-header{
    display:flex !important;
    flex-direction:row !important;
    align-items:center !important;
    gap:14px !important;
}

html[dir="rtl"] .user-card,
html[dir="rtl"] .profile-card,
html[dir="rtl"] .dashboard-user-box,
html[dir="rtl"] .sidebar-user-box,
html[dir="rtl"] .profile-box,
html[dir="rtl"] .user-box,
html[dir="rtl"] .account-box,
html[dir="rtl"] .profile-header{
    flex-direction:row !important;
}

.user-card img,
.profile-card img,
.dashboard-user-box img,
.sidebar-user-box img,
.profile-box img,
.user-box img{
    flex-shrink:0 !important;
}
`;

let updated = false;

for (const dir of cssTargets) {

  if (!fs.existsSync(dir)) continue;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.css'));

  for (const fileName of files) {

    const full = path.join(dir, fileName);

    let content = fs.readFileSync(full, 'utf8');

    if (!content.includes('FIX RTL/LTR PROFILE LAYOUT')) {
      content += cssPatch;
      fs.writeFileSync(full, content, 'utf8');
      console.log('עודכן:', full);
      updated = true;
    }
  }
}

if (!updated) {
  console.log('לא נמצאו קבצי CSS לעדכון.');
}

console.log('');
console.log('עכשיו תריץ:');
console.log('Ctrl + C');
console.log('npm start');
console.log('Ctrl + F5');
