const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const footerHtml = `
<div id="site-footer-terms" style="
width:100%;
text-align:center;
margin-top:25px;
padding-bottom:20px;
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
    margin-top:10px;
    color:#94a3b8;
    font-size:13px;
  ">
    © כל הזכויות שמורות להורדות דיגיטליות
  </div>
</div>
`;

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;

  content = content.replace(/<div id="fixed-terms-footer"[\s\S]*?<\/div>/g, "");
  content = content.replace(/position:\s*fixed[\s\S]*?תקנון[\s\S]*?<\/div>/g, "");

  if (content.includes("site-footer-terms")) return;

  if (content.includes("</body>")) {
    content = content.replace("</body>", footerHtml + "\n</body>");
  } else {
    content += footerHtml;
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("UPDATED:", filePath);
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
console.log("Restart site:");
console.log("CTRL + C");
console.log("npm start");
console.log("CTRL + F5");
