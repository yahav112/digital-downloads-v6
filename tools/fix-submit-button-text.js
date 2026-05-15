# fix-submit-button-text.js

```js
const fs = require('fs');
const path = require('path');

const publicFolder = path.join(__dirname, '..', 'public');

function walk(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      walk(fullPath);
    } else if (file.endsWith('.html')) {
      fixFile(fullPath);
    }
  }
}

function fixFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  let original = html;

  html = html.replace(
    /<button([^>]*)type=["']submit["']([^>]*)><\/button>/gi,
    '<button$1type="submit"$2>שלח דיווח רשמי</button>'
  );

  html = html.replace(
    /<button([^>]*)class=["']([^"']*submit[^"']*)["']([^>]*)><\/button>/gi,
    '<button$1class="$2"$3>שלח דיווח רשמי</button>'
  );

  if (html !== original) {
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('FIXED:', filePath);
  }
}

walk(publicFolder);

console.log('DONE - submit button text restored');
```

## איך להשתמש

1. צור תיקייה בשם:

```text
tools
```

בתוך:

```text
C:\digital-downloads
```

2. שמור את הקובץ בשם:

```text
fix-submit-button-text.js
```

3. פתח CMD בתוך:

```text
C:\digital-downloads
```

4. תריץ:

```bash
node tools\fix-submit-button-text.js
```

5. אחרי שזה מסיים:

```bash
npm start
```

6. ואז:

```text
Ctrl + F5
```

זה יחזיר את הטקסט:

```text
שלח דיווח רשמי
```

לכפתור של דיווח זכויות יוצרים / חברה.
