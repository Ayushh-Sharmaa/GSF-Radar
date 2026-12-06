import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const sharp = require(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../cloud-loop-app/node_modules/sharp"));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../cloud-loop-app/public");

async function optimizeImages() {
  console.log("Compressing and auditing images in cloud-loop-app/public...");
  if (!fs.existsSync(publicDir)) {
    console.log("No public directory found.");
    return;
  }

  const files = fs.readdirSync(publicDir);
  let savedBytes = 0;

  for (const file of files) {
    const filePath = path.join(publicDir, file);
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) continue;

    const ext = path.extname(file).toLowerCase();
    if (![".png", ".jpg", ".jpeg"].includes(ext)) continue;

    const originalSize = stat.size;
    if (originalSize < 80 * 1024) {
      console.log(`  OK ${file}: ${Math.round(originalSize / 1024)} KB`);
      continue;
    }

    const inputBuffer = fs.readFileSync(filePath);
    let pipeline = sharp(inputBuffer);
    const meta = await pipeline.metadata();

    if (meta.width && meta.width > 960) {
      pipeline = pipeline.resize({ width: 960, withoutEnlargement: true });
    }

    let outBuffer;
    if (ext === ".png") {
      outBuffer = await pipeline
        .png({ compressionLevel: 9, palette: true, quality: 80 })
        .toBuffer();
    } else {
      outBuffer = await pipeline
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer();
    }

    if (outBuffer.length < originalSize) {
      fs.writeFileSync(filePath, outBuffer);
      const saved = originalSize - outBuffer.length;
      savedBytes += saved;
      console.log(
        `  Compressed ${file}: ${Math.round(originalSize / 1024)} KB -> ${Math.round(outBuffer.length / 1024)} KB`
      );
    } else {
      console.log(`  Kept ${file}: ${Math.round(originalSize / 1024)} KB`);
    }
  }

  console.log(`Done! Total saved: ${Math.round(savedBytes / 1024)} KB`);
}

optimizeImages().catch((err) => {
  console.error("Image compression error:", err);
  process.exit(1);
});
