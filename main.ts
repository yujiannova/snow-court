// Snow Court 雪庭寻异 — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/: two snow-covered plum
// courtyards painted side by side on a canvas, differing in a handful of
// details — a wind chime loses a bell, the stone lantern goes dark, a koi
// appears in the pond. This program copies game/ and screenshots/ to the
// output directory and writes dossier.json with the vendored make.fun
// library, so the dossier always matches the files handed in.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly here rather than in the grader if the screenshots are missing:
// the dossier needs 3 or 4 real renders, the first by name the cover.
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort()
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`Snow Court needs 3 or 4 screenshots, found ${shots.length}: ${shots.join(', ')}`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Snow Court handed in: dossier.json (${dossier.length} bytes) in ${out}`);
