const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const footerCode = `
<div id="fixed-terms-footer" style="
position: fixed;
bottom: 15px;
left: 15px;
z-index: 9999;
">
  <a href="/terms.html" style="
    color:#22d3ee;
    text-decoration:none;
    font-weight:bold;
    font-size:15px;
  ">
    תקנון
  </a>
</div>
`;

function patchFile(filePath) {
    let content = fs.readFileSync(filePath, "utf8");
    const original = content;

    content = content.replace(/<a href="\/terms\.html"[\s\S]*?<\/a>/g, "");
    content = content.replace(/<div id="fixed-terms-footer"[\s\S]*?<\/div>/g, "");

    if (content.includes("</body>")) {
        content = content.replace("</body>", footerCode + "\n</body>");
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
                lower.endsWith(".html") ||
                lower.endsWith(".jsx") ||
                lower.endsWith(".js") ||
                lower.endsWith(".tsx")
            ) {
                if (
                    lower.includes("login") ||
                    lower.includes("index")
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
