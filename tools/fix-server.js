const fs = require('fs');
const path = require('path');

const serverPath = path.join(process.cwd(), 'server.js');

if (!fs.existsSync(serverPath)) {
  console.log('server.js not found');
  process.exit(1);
}

let content = fs.readFileSync(serverPath, 'utf8');

// backup
const backup = serverPath + '.backup';
if (!fs.existsSync(backup)) {
  fs.writeFileSync(backup, content, 'utf8');
}

// fix broken app.listen
content = content.replace(
/app\.listen\s*\(\s*PORT\s*,\s*\(\)\s*=>\s*\{[\s\S]*?\}\s*\)\s*;?/m,
`if (require.main === module) {
  app.listen(PORT, () => {
    console.log('Server running on port ' + PORT);
  });
}

module.exports = app;`
);

// fix vercel folder creation
content = content.replace(
/\[\s*['"]data['"][\s\S]*?forEach\s*\(\s*dir\s*=>\s*\{[\s\S]*?\}\s*\)\s*;?/m,
`if (!process.env.VERCEL) {
  ['data','public/avatars','public/downloads'].forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
}`
);

fs.writeFileSync(serverPath, content, 'utf8');

console.log('FIX COMPLETED');
