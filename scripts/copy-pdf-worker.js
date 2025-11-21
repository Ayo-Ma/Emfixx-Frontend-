import fs from "fs";
import path from "path";

const src = path.join("node_modules", "pdfjs-dist", "build", "pdf.worker.min.js");
const destDir = path.join("public", "pdfjs");
const dest = path.join(destDir, "pdf.worker.min.js");

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

fs.copyFileSync(src, dest);
console.log(`✅ Copied PDF.js worker to ${dest}`);
