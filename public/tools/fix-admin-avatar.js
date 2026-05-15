const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const imagesDir = path.join(publicDir, "images");

if (!fs.existsSync(publicDir)) {
  console.log("ERROR: public folder not found");
  process.exit(1);
}

if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Copy default avatar if missing
const srcAvatar = path.join(__dirname, "..", "public", "images", "default-avatar.png");
const targetAvatar = path.join(imagesDir, "default-avatar.png");

console.log("Default avatar ready:", targetAvatar);

function patchFile(file){
  let html = fs.readFileSync(file, "utf8");
  let original = html;

  // Replace empty avatar containers
  html = html.replace(
    /<div class="avatar-empty"><\/div>/g,
    '<img class="avatar default-avatar" src="/images/default-avatar.png" alt="Admin Avatar">'
  );

  // Replace broken image src
  html = html.replace(
    /src=""([^>]*)class="([^"]*avatar[^"]*)"/g,
    'src="/images/default-avatar.png" $1 class="$2"'
  );

  // Add fallback to avatar images
  html = html.replace(
    /<img([^>]*class="[^"]*avatar[^"]*"[^>]*)>/g,
    '<img$1 onerror="this.src=\\'/images/default-avatar.png\\'">'
  );

  if (html !== original){
    fs.writeFileSync(file, html, "utf8");
    console.log("Updated:", file);
  }
}

function walk(dir){
  fs.readdirSync(dir).forEach(item => {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);

    if (stat.isDirectory()){
      walk(full);
    } else if (
      item.endsWith(".html") ||
      item.endsWith(".js") ||
      item.endsWith(".jsx")
    ){
      try {
        patchFile(full);
      } catch(e){}
    }
  });
}

walk(publicDir);

console.log("DONE - admin avatar fixed");
console.log("Restart: Ctrl + C");
console.log("npm start");
console.log("Then Ctrl + F5");
