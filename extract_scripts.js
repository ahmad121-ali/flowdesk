const fs = require("fs");
const path = require("path");

const root = path.resolve(".");
const subdirs = ["admin", "leader", "member", "shared"];
const pagesDir = path.join(root, "assets", "js", "pages");

if (!fs.existsSync(pagesDir)) {
  fs.mkdirSync(pagesDir, { recursive: true });
}

let extractedCount = 0;

for (const dirName of subdirs) {
  const fullDir = path.join(root, dirName);
  if (!fs.existsSync(fullDir)) continue;

  const files = fs.readdirSync(fullDir).filter((f) => f.endsWith(".html"));

  for (const file of files) {
    const filePath = path.join(fullDir, file);
    let html = fs.readFileSync(filePath, "utf8");

    // Match the inline script at the end of the body (without src)
    const scriptRegex =
      /<script\b(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>\s*<\/body>/i;
    const match = scriptRegex.exec(html);

    if (match) {
      const scriptContent = match[1].trim();
      if (scriptContent.length > 0) {
        const baseName = file.replace(".html", "");
        const jsFileName = `${dirName}-${baseName}.js`;
        const jsFilePath = path.join(pagesDir, jsFileName);

        const banner = `/* =========================================================\n   FlowDesk — ${dirName.toUpperCase()} / ${baseName.toUpperCase()}\n   assets/js/pages/${jsFileName} | v1.0\n   ========================================================= */\n\n`;

        fs.writeFileSync(jsFilePath, banner + scriptContent + "\n", "utf8");

        // Replace in HTML with external script tag
        const replacement = `<script src="../assets/js/pages/${jsFileName}"></script>\n</body>`;
        html = html.replace(scriptRegex, replacement);

        fs.writeFileSync(filePath, html, "utf8");
        extractedCount++;
        console.log(
          `Extracted: ${dirName}/${file} -> assets/js/pages/${jsFileName}`,
        );
      }
    }
  }
}

console.log(
  `\nSuccessfully extracted ${extractedCount} inline scripts into external files!`,
);
