# restore-password-field.js

שמור את הקובץ בשם:

```text
restore-password-field.js
```

שים אותו בתוך:

```text
C:\digital-downloads\tools
```

התוכן של הקובץ:

```js
const fs = require('fs');
const path = require('path');

const files = [
  'public/login.html',
  'src/pages/login.jsx',
  'src/pages/Login.jsx',
  'src/pages/login.tsx',
  'src/pages/Login.tsx'
];

for (const file of files) {
  const full = path.join(process.cwd(), file);

  if (!fs.existsSync(full)) continue;

  let data = fs.readFileSync(full, 'utf8');

  if (!data.includes('type="password"')) {
    data = data.replace(
      /(<input[^>]*type=["']email["'][^>]*>)/i,
      `$1\n\n<input type="password" placeholder="סיסמה" className="password-input" />`
    );
  }

  data = data.replace(/וח\\/g, '');
  data = data.replace(/\\וח/g, '');

  fs.writeFileSync(full, data, 'utf8');

  console.log('FIXED:', file);
}

console.log('DONE');
```

להריץ:

```text
cd C:\digital-downloads
node tools\restore-password-field.js
```

אחר כך:

```text
Ctrl + C
npm start
```

ואז בדפדפן:

```text
Ctrl + F5
```
