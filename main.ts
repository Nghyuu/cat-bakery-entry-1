// A Cat Secretly Running a Christmas Bakery — picture entry.
// Copies the shipped bakery.png (1024x1024 PNG) to $MAKEFUN_OUTPUT_DIR/entry.png.
import { copyFileSync, mkdirSync, chmodSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "bakery.png");
const destination = join(outDir, "entry.png");

// Fail loudly rather than ship a picture that misses the contest gate:
// PNG signature, exactly 1024x1024 (IHDR width/height), at most 1 MiB.
const png = readFileSync(source);
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length > 1024 * 1024) {
  throw new Error(`bakery.png is ${png.length} bytes, over the 1 MiB limit`);
}
if (!signature.every((byte, i) => png[i] === byte)) {
  throw new Error("bakery.png does not start with a PNG signature");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`bakery.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, destination);
chmodSync(destination, 0o644);
try {
  chmodSync(outDir, 0o755);
} catch {
  // The grader may own the output directory; that is fine.
}
console.log(`entry.png written: ${width}x${height} PNG, ${png.length} bytes`);
