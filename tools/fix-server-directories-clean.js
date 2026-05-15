const fs = require("fs");
const path = require("path");

const serverPath = path.join(process.cwd(), "server.js");

if (!fs.existsSync(serverPath)) {
  console.error("ERROR: server.js not found. Run this from C:\\digital-downloads");
  process.exit(1);
}

let content = fs.readFileSync(serverPath, "utf8");

const backupPath = serverPath + ".backup-before-directories-clean";
if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(serverPath, backupPath);
  console.log("BACKUP CREATED:", backupPath);
}

const cleanBlock = `// Ensure directories exist
if (!process.env.VERCEL) {
  ['data', 'public/avatars', 'public/downloads'].forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
}
`;

// Replace everything from // Ensure directories exist up to // Middleware
const startMarker = content.indexOf("// Ensure directories exist");
const endMarker = content.indexOf("// Middleware");

if (startMarker === -1 || endMarker === -1 || endMarker <= startMarker) {
  console.error("ERROR: Could not find the broken block.");
  console.error("Need markers: // Ensure directories exist and // Middleware");
  process.exit(1);
}

content = content.slice(0, startMarker) + cleanBlock + "\n" + content.slice(endMarker);

fs.writeFileSync(serverPath, content, "utf8");

console.log("DONE - server.js fixed");
console.log("Now run: npm start");
