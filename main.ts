// FridayFinds v2 — the hand-in program.
// Its only job is to hand the site over: copy app/ and screenshots/ out of
// this repository into the output directory, then build the dossier the
// scorer reads from those copies. Node 22, standard library only, no
// network, no build step. When run outside the grader, MAKEFUN_OUTPUT_DIR
// takes the place of /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const siteDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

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

// Refuse early, with a readable error, instead of handing in half a site.
mustExist(siteDir, 'app/');
mustExist(shotsDir, 'screenshots/');
const shotFiles = readdirSync(shotsDir).filter((f) => !f.startsWith('.'));
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shotFiles.length}`);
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
console.log(`handed in ${countFiles(siteDir)} site files and ${shotFiles.length} screenshots`);
console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
