// Jamu Senja — Kartu Pendakian Kawah (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ beside this file into
// the output directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally)
// and writes dossier.json there with buildDossier from vendor/makefun-game.ts.
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Before building the dossier it validates the hand-in locally — the
// entrypoint, the screenshot count and sizes (by magic bytes, not just
// names), and the game tree against the scorer's caps — and reports every
// problem at once, because the grader's own output never reaches the
// entrant: a local run is where a refusal has to be understood.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const SHOT_MIN = 3;

function listFiles(dir: string, prefix = ''): { rel: string; bytes: number }[] {
  const found: { rel: string; bytes: number }[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...listFiles(join(dir, entry.name), rel));
    else if (entry.isFile()) found.push({ rel, bytes: statSync(join(dir, entry.name)).size });
  }
  return found;
}

function imageKind(path: string): 'jpeg' | 'png' | null {
  const head = readFileSync(path).subarray(0, 8);
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpeg';
  if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  return null;
}

/** Every hand-in problem the local tree has, one line each; empty means clean. */
function validate(): string[] {
  const problems: string[] = [];
  const gameDir = join(here, 'game');
  const shotsDir = join(here, 'screenshots');

  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing beside main.ts');
  }
  if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) {
    problems.push('vendor/makefun-game.ts is missing (the kit copy must ship unchanged)');
  }

  if (existsSync(gameDir)) {
    const files = listFiles(gameDir);
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (files.length > (caps.game_max_files ?? Infinity)) {
      problems.push(`game/ holds ${files.length} files, over the cap of ${caps.game_max_files}`);
    }
    if (total > (caps.game_max_bytes ?? Infinity)) {
      problems.push(`game/ weighs ${total} bytes, over the cap of ${caps.game_max_bytes}`);
    }
    for (const f of files) {
      if (Buffer.byteLength(`game/${f.rel}`) > (caps.game_path_max_bytes ?? Infinity)) {
        problems.push(`game/${f.rel} has a path over ${caps.game_path_max_bytes} bytes`);
      }
    }
  }

  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort()
    : [];
  if (shots.length < SHOT_MIN) {
    problems.push(`screenshots/ holds ${shots.length} image(s); the bounty asks for ${SHOT_MIN} or 4`);
  }
  if (shots.length > (caps.screenshots?.max ?? Infinity)) {
    problems.push(`screenshots/ holds ${shots.length} images, over the cap of ${caps.screenshots?.max}`);
  }
  for (const name of shots) {
    const path = join(shotsDir, name);
    const bytes = statSync(path).size;
    if (bytes > (caps.screenshots?.max_bytes ?? Infinity)) {
      problems.push(`screenshots/${name} is ${bytes} bytes, over the cap of ${caps.screenshots?.max_bytes}`);
    }
    if (imageKind(path) === null) {
      problems.push(`screenshots/${name} is not a JPEG or PNG by its first bytes`);
    }
  }
  return problems;
}

const problems = validate();
if (problems.length > 0) {
  console.error('main.ts: the hand-in is not ready:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const gameFiles = listFiles(join(here, 'game'));
  const shots = readdirSync(join(here, 'screenshots')).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort();
  console.log(`Jamu Senja handed in: dossier.json (${Buffer.byteLength(dossier)} bytes) written to ${out}`);
  console.log(`  game/: ${gameFiles.length} files, ${gameFiles.reduce((s, f) => s + f.bytes, 0)} bytes`);
  for (const name of shots) {
    console.log(`  screenshots/${name}: ${statSync(join(here, 'screenshots', name)).size} bytes (${imageKind(join(here, 'screenshots', name))})`);
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
