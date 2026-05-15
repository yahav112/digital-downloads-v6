const fs = require("fs");
const path = require("path");

const jsDir = path.join(__dirname, "..", "public", "js");

const filesToDisable = [
  "simple-auto-translate.js",
  "auto-interface-language.js"
];

filesToDisable.forEach(file => {
  const fullPath = path.join(jsDir, file);

  if (fs.existsSync(fullPath)) {
    const disabledPath = fullPath + ".disabled";

    if (!fs.existsSync(disabledPath)) {
      fs.renameSync(fullPath, disabledPath);
      console.log("DISABLED:", file);
    } else {
      console.log("ALREADY DISABLED:", file);
    }
  } else {
    console.log("NOT FOUND:", file);
  }
});

console.log("DONE");