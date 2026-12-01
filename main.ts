// Verdant Acres — the hand-in program. Node 22, standard library only.
//
// What it hands in is the game/ folder beside this file: plain static files
// that open in a desktop browser with no network request — game/index.html
// and its ES modules, no libraries, no build step. The program stages the
// hand-in by copying game/ and screenshots/ into /output, then writes
// /output/dossier.json with the vendored make.fun library
// (vendor/makefun-game.ts, copied from the kit unchanged). The dossier is
// the summary the judge reads.
//
// To play locally: `node serve.ts`, then open http://localhost:8080.
// To stage locally (MAKEFUN_OUTPUT_DIR stands in for /output outside the
// grader's container):
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// When buildDossier refuses the entry — a screenshot over 256 KiB, game/
// over 48 MiB, a missing index.html, a symlink — this program prints every
// refusal it can find and exits 1, so the problem is fixed here, before the
// grader ever sees the entry.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Paths are resolved from this file's own URL, never from the working
// directory, so the program works wherever it is run from.
const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, from the kit's reference/gate.json. text_max_bytes is
// the only one that shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse anyway: at most 4 screenshots, none over 256 KiB;
// at most 993 entries in game/, 48 MiB of game files in all; no path under
// game/ over 1000 bytes. game/ counts beside /output's own 1000-entry cap,
// its screenshots/ and dossier.json.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
}

copyIntoOutput();

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal it meets. List every refusal
  // instead, each path with the cap it is over, and exit 1 — the grader
  // keeps a run's output from you, so a local run is where this is read.
  console.error(buildRefusalReport(outDir, 'game', caps, err));
  process.exitCode = 1;
}

// ---------------------------------------------------------------------------
// Refusal listing. This section re-implements buildDossier's checks so a
// local run reports all of them at once instead of only the first.
// ---------------------------------------------------------------------------

function pretty(n: number): string {
  return n.toLocaleString('en-US');
}

function isDirectory(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function safeList(path: string, shown: string, found: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    found.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

type TreeEntry = { rel: string; bytes: number; dir: boolean };

function walkTree(treeDir: string, root: 'game' | 'app', found: string[]): TreeEntry[] {
  const entries: TreeEntry[] = [];
  const visit = (rel: string) => {
    const dirPath = rel === '' ? treeDir : join(treeDir, rel);
    const shown = rel === '' ? `${root}/` : `${root}/${rel}/`;
    for (const e of safeList(dirPath, shown, found)) {
      const relPath = rel === '' ? e.name : `${rel}/${e.name}`;
      const full = join(treeDir, relPath);
      const st = lstatSync(full);
      if (st.isDirectory()) {
        entries.push({ rel: relPath, bytes: 0, dir: true });
        visit(relPath);
      } else if (st.isFile()) {
        entries.push({ rel: relPath, bytes: st.size, dir: false });
      } else {
        found.push(`dossier: ${root}/${relPath} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
      }
    }
  };
  visit('');
  return entries;
}

function checkGameTree(dir: string, root: 'game' | 'app', caps: DossierCaps, found: string[]): void {
  const treeDir = join(dir, root);
  const capFor = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const maxEntries = capFor('max_files') ?? Infinity;
  const maxTreeBytes = capFor('max_bytes') ?? Infinity;
  const maxPathBytes = capFor('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir)) {
    found.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
    return;
  }
  const entries = walkTree(treeDir, root, found);
  const files = entries.filter((e) => !e.dir);
  const dirs = entries.filter((e) => e.dir).map((e) => e.rel);

  const overlong = entries.filter((e) => Buffer.byteLength(e.rel) > maxPathBytes);
  for (const e of overlong.slice(0, 5)) {
    found.push(`dossier cap: ${root}/${e.rel} is a path of ${pretty(Buffer.byteLength(e.rel))} bytes (max ${pretty(maxPathBytes)})`);
  }
  if (overlong.length > 5) {
    found.push(`dossier cap: ... and ${pretty(overlong.length - 5)} more paths under ${root}/ over ${pretty(maxPathBytes)} bytes`);
  }
  if (entries.length > maxEntries) {
    const perTop = new Map<string, number>();
    for (const e of entries) {
      const top = e.rel.split('/')[0]!;
      perTop.set(top, (perTop.get(top) ?? 0) + 1);
    }
    const most = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([top, count]) => `${root}/${top}/ (${pretty(count)})`);
    found.push(`dossier cap: ${root}/ has ${pretty(entries.length)} files and directories (max ${pretty(maxEntries)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
  }
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  if (totalBytes > maxTreeBytes) {
    const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
      .map((f) => `${root}/${f.rel} (${pretty(f.bytes)} bytes)`);
    found.push(`dossier cap: ${root}/'s files come to ${pretty(totalBytes)} bytes (max ${pretty(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
  }
  const index = files.find((f) => f.rel === 'index.html');
  if (dirs.includes('index.html')) found.push(`dossier: ${root}/index.html is a directory, not the page`);
  else if (index === undefined) found.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
  else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: ${root}/index.html is ${pretty(index.bytes)} bytes (max ${pretty(INDEX_HTML_MAX_BYTES)})`);
}

function checkScreenshots(dir: string, caps: DossierCaps, found: string[]): void {
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDirectory(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return;
  }
  const shots = safeList(shotsDir, 'screenshots/', found)
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > maxShots) {
    found.push(`dossier cap: screenshots/ has ${pretty(shots.length)} files (max ${pretty(maxShots)}): ${shots.join(', ')}`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const size = lstatSync(path).size;
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    if (size > maxShotBytes) {
      found.push(`dossier cap: screenshots/${name} is ${pretty(size)} bytes (max ${pretty(maxShotBytes)})`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const looksPng = head.equals(pngMagic);
    const looksJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!looksPng && !looksJpeg) {
      found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
}

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line
 * each: a cap (`dossier cap:`) with the path over it and what was measured —
 * a count or bytes — or another rule a file breaks (`dossier:`). Reads only
 * directory listings and each screenshot's first 8 bytes.
 */
function collectRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  checkGameTree(dir, root, caps, found);
  checkScreenshots(dir, caps, found);
  return found;
}

/** What main.ts prints on stderr when buildDossier refuses: every refusal collectRefusals finds, then buildDossier's own words. */
function buildRefusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = collectRefusals(dir, root, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still
    // name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const count = found.length === 1 ? '1 reason' : `${found.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${count}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
