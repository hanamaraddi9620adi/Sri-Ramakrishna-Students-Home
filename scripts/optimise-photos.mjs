/**
 * One-time helper: turn the Home's camera photographs into web-sized
 * JPEGs in public/photos/.
 *
 * The originals (HomePics/, ~2 MB PNG each) are far too heavy to serve
 * — a visitor on a phone would wait half a minute. This makes each one
 * about 150–250 KB with no visible loss, plus a tiny blurred version
 * used as the placeholder while the real photo loads.
 *
 * Run it again whenever new photographs are added:
 *   node scripts/optimise-photos.mjs
 *
 * sharp is a devDependency only — nothing here runs on the server.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "HomePics";
const OUT = path.join("public", "photos");
const MAX_WIDTH = 1800; // plenty for a full-width hero on a laptop

await mkdir(OUT, { recursive: true });

const files = (await readdir(SOURCE))
  .filter((f) => /\.(png|jpe?g)$/i.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

const seen = new Map(); // to skip duplicate photographs
const manifest = [];

for (const file of files) {
  const input = path.join(SOURCE, file);
  const image = sharp(input);
  const meta = await image.metadata();
  const base = file.replace(/\.[^.]+$/, "").toLowerCase();

  const buffer = await image
    .rotate() // honour the camera's orientation tag
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();

  // Two photographs in the folder are byte-identical; keep one.
  const fingerprint = `${meta.width}x${meta.height}:${buffer.length}`;
  if (seen.has(fingerprint)) {
    console.log(`- ${file} → skipped (same as ${seen.get(fingerprint)})`);
    continue;
  }
  seen.set(fingerprint, file);

  await writeFile(path.join(OUT, `${base}.jpg`), buffer);

  // A 20px-wide blur, inlined as the loading placeholder.
  const blur = await sharp(input)
    .rotate()
    .resize({ width: 20 })
    .jpeg({ quality: 40 })
    .toBuffer();

  const out = await sharp(buffer).metadata();
  manifest.push({
    src: `/photos/${base}.jpg`,
    width: out.width,
    height: out.height,
    blurDataURL: `data:image/jpeg;base64,${blur.toString("base64")}`,
  });

  console.log(
    `✓ ${file} → ${base}.jpg  ${(buffer.length / 1024).toFixed(0)} KB  ${out.width}×${out.height}`
  );
}

await writeFile(
  path.join("src", "content", "photo-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);
console.log(`\n${manifest.length} photographs written to ${OUT}`);
