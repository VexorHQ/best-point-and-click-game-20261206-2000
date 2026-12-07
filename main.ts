// main.ts — hands the game in. Copies game/ and screenshots/ from this
// repository into the output directory (MAKEFUN_OUTPUT_DIR, or /output) and
// writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only, no network, no timestamps, no randomness:
// two runs write byte-identical output.

import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(import.meta.dirname);
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

mkdirSync(outDir, { recursive: true });

// /output is a mount point in the grader: never remove it, only its entries.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
// The grader reads /output as another user: dossier must be world-readable
// whatever the process umask is.
chmodSync(join(outDir, 'dossier.json'), 0o644);
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
