const fs = require("fs");
const path = require("path");
const CleanCSS = require("clean-css");
const terser = require("terser");
const htmlMinifier = require("html-minifier-terser");

const cleanCssInstance = new CleanCSS({
  level: 2,
  inline: ["none"],
});

async function minifyFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const original = fs.readFileSync(filePath, "utf8");
  let originalSize = Buffer.byteLength(original, "utf8");
  let minified = original;

  try {
    if (ext === ".css") {
      const output = cleanCssInstance.minify(original);
      if (output.styles) {
        minified = output.styles;
      }
    } else if (ext === ".js") {
      const result = await terser.minify(original, {
        mangle: {
          toplevel: false,
          keep_fnames: true,
        },
        compress: {
          drop_console: false,
          keep_fnames: true,
          passes: 1,
        },
        format: {
          comments: false,
        },
      });
      if (result.code) {
        minified = result.code;
      }
    } else if (ext === ".html") {
      minified = await htmlMinifier.minify(original, {
        collapseWhitespace: true,
        removeComments: true,
        removeRedundantAttributes: false,
        useShortDoctype: true,
        removeEmptyAttributes: false,
        minifyCSS: true,
        minifyJS: false,
      });
    }

    const minSize = Buffer.byteLength(minified, "utf8");
    fs.writeFileSync(filePath, minified, "utf8");
    const saving = (
      ((originalSize - minSize) / (originalSize || 1)) *
      100
    ).toFixed(1);
    console.log(
      `Minified: ${path.relative(".", filePath)}: ${originalSize}B -> ${minSize}B (-${saving}%)`,
    );
  } catch (err) {
    console.error(`Error processing ${filePath}:`, err.message);
  }
}

async function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      await walk(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if ([".html", ".css", ".js"].includes(ext)) {
        if (entry.name === "minify.js" || entry.name === "extract_scripts.js")
          continue;
        await minifyFile(fullPath);
      }
    }
  }
}

(async () => {
  console.log("Starting in-place minification...");
  const start = Date.now();
  await walk(".");
  console.log(
    `Minification completed in ${((Date.now() - start) / 1000).toFixed(2)}s`,
  );
})();
