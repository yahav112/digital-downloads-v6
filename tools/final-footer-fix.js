const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const footer = `
<div id="final-terms-footer" style="
position: fixed;
bottom: 12px;
left: 50%;
transform: translateX(-50%);
z-index: 9999;
text-align: center;
">
  <a href="/terms.html" style="
    color:#22d3ee;
    text-decoration:none;
    font-weight:bold;
    font-size:15px;
  ">
    תקנון
  </a>

  <div style="
    margin-top:4px;
    color:#94a3b8;
    font-size:12px;
  ">
    © כל הזכויות שמורות להורדות דיגיטליות
  </div>
</div>
`;

function cleanOld(content) {
  content = content.replace(/<div id="site-footer-terms"[\s\S]*?<\/div>/g, "");
  content = content.replace(/<div id="fixed-terms-footer"[\s\S]*?<\/div>/g, "");
  content = content.replace(/תקנון[\s\S]*?כל הזכויות שמורות להורדות דיגיטליות/g, "");
  return content;
}

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  content = cleanOld(content);

  if (content.includes("final-terms-footer")) return;

  if (content.includes("</body>")) {
    content = content.replace("</body>", footer + "\n</body>");
  } else {
    content += footer;
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("FIXED:", filePath);
  }
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;

  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else {
      const lower = item.toLowerCase();

      if (
        lower.includes("login") ||
        lower.includes("index")
      ) {
        if (
          lower.endsWith(".html") ||
          lower.endsWith(".jsx") ||
          lower.endsWith(".js") ||
          lower.endsWith(".tsx")
        ) {
          patchFile(full);
        }
      }
    }
  });
}

walk(path.join(root, "public"));
walk(path.join(root, "src"));

console.log("DONE");
console.log("Restart:");
console.log("CTRL + C");
console.log("npm start");
console.log("CTRL + F5");
