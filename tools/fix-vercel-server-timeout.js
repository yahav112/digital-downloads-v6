const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const serverPath = path.join(root, "server.js");

if (!fs.existsSync(serverPath)) {
  console.error("ERROR: server.js not found");
  process.exit(1);
}

let content = fs.readFileSync(serverPath, "utf8");

const backupPath = serverPath + ".backup-before-vercel-server-fix";
if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(serverPath, backupPath);
}

content = content.replace(
  /app\.listen\s*\(\s*PORT\s*,\s*\(\)\s*=>\s*\{([\s\S]*?)\}\s*\)\s*;?/m,
  `if (require.main === module) {
  app.listen(PORT, () => {$1});
}

module.exports = app;`
);

if (!content.includes("module.exports = app")) {
  content += "\\n\\nmodule.exports = app;\\n";
}

content = content.replace(
  /\[\s*['"`]data['"`]\s*,\s*['"`]public\/avatars['"`]\s*,\s*['"`]public\/downloads['"`]\s*\]\.forEach\s*\(\s*dir\s*=>\s*\{([\s\S]*?)\}\s*\)\s*;?/m,
  `if (!process.env.VERCEL) {
  ['data', 'public/avatars', 'public/downloads'].forEach(dir => {$1});
}`
);

fs.writeFileSync(serverPath, content, "utf8");

console.log("DONE");
