// FridayFinds v2 — the hand-in program.
// Its only job is to hand the site over: copy app/ and screenshots/ out of
// this repository into the output directory, then build the dossier the
// scorer reads from those copies. Node 22, standard library only, no
// network, no build step. When run outside the grader, MAKEFUN_OUTPUT_DIR
// takes the place of /output.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const siteDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

// The caps the competition's own rules put on the hand-in.
const TEXT_MAX_BYTES = 163840;
const SHOT_MAX_BYTES = 262144;
const SHOT_MAX_COUNT = 4;
const APP_MAX_FILES = 993;
const APP_MAX_BYTES = 16777216;

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

function mustExist(dir, label) {
  if (!existsSync(dir)) throw new Error(`missing ${label} in this repository: ${dir}`);
  if (!statSync(dir).isDirectory()) throw new Error(`${label} is not a directory: ${dir}`);
}

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

function totalBytes(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? totalBytes(p) : statSync(p).size;
  }
  return n;
}

// A screenshot is only a screenshot if it is a PNG or a JPEG: check the
// file's magic bytes, not its name, and fail naming the file.
function checkScreenshot(name) {
  const p = join(shotsDir, name);
  const size = statSync(p).size;
  if (size > SHOT_MAX_BYTES) {
    throw new Error(`screenshots/${name} is ${size} bytes, over the ${SHOT_MAX_BYTES} allowed`);
  }
  const head = readFileSync(p).subarray(0, 8);
  const isPng = head.subarray(0, 8).equals(PNG_MAGIC);
  const isJpeg = head.subarray(0, 3).equals(JPEG_MAGIC);
  if (!isPng && !isJpeg) {
    throw new Error(`screenshots/${name} is neither a PNG nor a JPEG (magic bytes do not match)`);
  }
  return size;
}

// Refuse early, with a readable error, instead of handing in half a site.
mustExist(siteDir, 'app/');
mustExist(shotsDir, 'screenshots/');
const shotFiles = readdirSync(shotsDir).filter((f) => !f.startsWith('.'));
if (shotFiles.length < 3 || shotFiles.length > SHOT_MAX_COUNT) {
  throw new Error(`expected 3 or ${SHOT_MAX_COUNT} screenshots, found ${shotFiles.length}`);
}
// Check every screenshot and the app/ caps BEFORE copying anything, so a
// bad file fails here with its own name instead of halfway through the
// dossier build.
for (const f of shotFiles) checkScreenshot(f);
const siteFileCount = countFiles(siteDir);
if (siteFileCount > APP_MAX_FILES) {
  throw new Error(`app/ holds ${siteFileCount} files, over the ${APP_MAX_FILES} allowed`);
}
const siteBytes = totalBytes(siteDir);
if (siteBytes > APP_MAX_BYTES) {
  throw new Error(`app/ holds ${siteBytes} bytes, over the ${APP_MAX_BYTES} allowed`);
}

mkdirSync(outputDir, { recursive: true });
cpSync(siteDir, join(outputDir, 'app'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

// The limits come from the competition's own rules: dossier text capped at
// 160 KiB, screenshots at 4 images of 256 KiB each, app/ at 993 entries and
// 16 MiB. The dossier has to be byte for byte what buildDossier writes
// from the copied app/ and screenshots/, so build it from the copies.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Verify the dossier we just wrote against the files actually handed in,
// instead of trusting the build: the text must fit its cap, every image the
// dossier names must be one of the copied screenshots, within its size cap,
// and its sha256 must match the bytes on disk. Any mismatch fails loudly
// here rather than silently handing in a dossier that does not match.
const written = JSON.parse(readFileSync(dossierPath, 'utf8'));
if (typeof written.text !== 'string') {
  throw new Error('dossier.json: text is missing or not a string');
}
const textBytes = Buffer.byteLength(written.text, 'utf8');
if (textBytes > TEXT_MAX_BYTES) {
  throw new Error(`dossier.json: text is ${textBytes} bytes, over the ${TEXT_MAX_BYTES} allowed`);
}
if (!Array.isArray(written.images) || written.images.length !== shotFiles.length) {
  throw new Error(`dossier.json: lists ${Array.isArray(written.images) ? written.images.length : 0} images, but ${shotFiles.length} screenshots were handed in`);
}
for (const img of written.images) {
  if (!shotFiles.includes(img.name)) {
    throw new Error(`dossier.json: image ${img.name} is not one of the handed-in screenshots`);
  }
  const handedIn = join(outputDir, 'screenshots', img.name);
  const bytes = readFileSync(handedIn);
  if (bytes.length > SHOT_MAX_BYTES) {
    throw new Error(`dossier.json: image ${img.name} is ${bytes.length} bytes, over the ${SHOT_MAX_BYTES} allowed`);
  }
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== img.sha256) {
    throw new Error(`dossier.json: image ${img.name} sha256 ${sha} does not match the dossier's ${img.sha256}`);
  }
}
console.log(`handed in ${siteFileCount} site files and ${shotFiles.length} screenshots`);
console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
