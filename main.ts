// The Drowned Archive — entry program (Node 22, standard library only).
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser; no build step, no network). This program hands it in: it
// copies game/ and screenshots/ from beside this file into the output
// directory and writes dossier.json there with the vendored make.fun
// library, exactly the summary the judge reads.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight gates: fail loudly here, with the offending path named, rather
// than handing in an entry the scorer would refuse. The grader keeps a run's
// output from us, so a local run is where these messages get read.
function preflight(): string[] {
  const problems: string[] = [];
  const gameDir = join(here, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing (the page a browser opens)');
  }
  // The game must play offline: no source file may name a network URL.
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  if (existsSync(gameDir)) {
    for (const file of walk(gameDir)) {
      if (!['.html', '.js', '.mjs', '.css', '.json'].includes(extname(file))) continue;
      const text = readFileSync(file, 'utf8');
      if (/https?:\/\//.test(text)) {
        problems.push(`${file.slice(here.length)} names a network URL; the game must load nothing`);
      }
    }
  }
  // Screenshots: 3 or 4 real PNG/JPEG renders, each at most 256 KiB.
  const shotsDir = join(here, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} files; the bounty wants 3 or 4`);
  }
  for (const name of shots) {
    const path = join(shotsDir, name);
    const bytes = statSync(path).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
    const head = readFileSync(path).subarray(0, 3);
    const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither PNG nor JPEG`);
  }
  return problems;
}

const problems = preflight();
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: dossier text, screenshot count/size,
// and the game tree's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier: Buffer;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  console.error(`main.ts: buildDossier refused this entry: ${(err as Error).message}`);
  process.exit(1);
}
writeFileSync(join(out, 'dossier.json'), dossier);

// Read the dossier back and confirm it is the bytes we meant to hand in:
// the gate rebuilds it from game/ and screenshots/ and compares byte for
// byte, so a truncated or stale write must be caught here, not there.
const written = readFileSync(join(out, 'dossier.json'));
if (!written.equals(dossier)) {
  console.error('main.ts: dossier.json on disk differs from the built dossier');
  process.exit(1);
}
const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
console.log(
  `The Drowned Archive handed in: game/, ${shotCount} screenshots and ` +
  `dossier.json (${dossier.length} bytes) written to ${out}`,
);
