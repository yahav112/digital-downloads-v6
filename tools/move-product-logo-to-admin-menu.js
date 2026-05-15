const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const jsDir = path.join(publicDir, "js");

if (!fs.existsSync(publicDir) || !fs.existsSync(jsDir)) {
  console.log("ERROR: public/js folder not found");
  process.exit(1);
}

const jsPath = path.join(jsDir, "product-logo-upload-safe.js");

if (!fs.existsSync(jsPath)) {
  console.log("ERROR: product-logo-upload-safe.js not found");
  process.exit(1);
}

let js = fs.readFileSync(jsPath, "utf8");

js = js.replace(
  /document\.body\.appendChild\(panel\);/g,
  `
const sidebar =
  document.querySelector(".sidebar") ||
  document.querySelector("aside") ||
  document.querySelector("nav") ||
  document.querySelector("[class*='sidebar']");

if (sidebar) {
  const logsItem =
    Array.from(sidebar.querySelectorAll("*")).find(el =>
      (el.innerText || "").includes("Logs")
    );

  if (logsItem && logsItem.parentElement) {
    logsItem.parentElement.insertBefore(panel, logsItem.nextSibling);
  } else {
    sidebar.appendChild(panel);
  }
} else {
  document.body.appendChild(panel);
}
`
);

fs.writeFileSync(jsPath, js, "utf8");

console.log("DONE");
console.log("Restart site with npm start and Ctrl+F5");
