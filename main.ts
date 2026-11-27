// FridayFinds — the hand-in program for the Black Friday deal finder.
// One job: copy the site (app/) and its screenshots (screenshots/) from this
// repository into the output directory, then write the dossier the scorer
// reads. Node 22, standard library only, no network, no build step.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(appDir)) throw new Error('missing app/ in the repository');
if (!existsSync(shotsDir)) throw new Error('missing screenshots/ in the repository');

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// The caps come from the competition's own rules: the dossier text is
// capped at 160 KiB, screenshots at 3-4 images of at most 256 KiB each,
// app/ at 993 entries and 16 MiB. The dossier must be byte for byte what
// buildDossier writes from the copied app/ and screenshots/.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('wrote', join(outDir, 'dossier.json'), dossier.length, 'bytes');
