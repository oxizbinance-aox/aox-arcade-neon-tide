// Neon Tide — make.fun entry program (program/v1, Node 22 stdlib only).
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts, exactly the way the kit's starter does it.
// All input paths resolve from this file's own location, never from
// process.cwd(), so the grader's sandbox (any working directory) works.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`Neon Tide: missing ${name}/ in ${repoRoot}`);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

function listFiles(dir: string, prefix = ''): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(join(dir, entry.name), rel));
    else out.push(rel);
  }
  return out.sort();
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Self-check: the dossier must parse back, and the output must hold
// exactly the game, the four screenshots and the dossier itself.
const parsed = JSON.parse(readFileSync(dossierPath, 'utf8'));
if (typeof parsed !== 'object' || parsed === null) throw new Error('Neon Tide: dossier did not parse');
const written = listFiles(outDir);
const expected = ['dossier.json', ...listFiles(join(outDir, 'game'), 'game'), ...listFiles(join(outDir, 'screenshots'), 'screenshots')];
if (JSON.stringify(written) !== JSON.stringify(expected)) {
  throw new Error(`Neon Tide: unexpected /output contents: ${written.join(', ')}`);
}
const totalBytes = written.reduce((sum, f) => sum + statSync(join(outDir, f)).size, 0);
console.log(`Neon Tide: wrote ${dossierPath} (${dossier.length} bytes)`);
console.log(`Neon Tide: /output holds ${written.length} files, ${totalBytes} bytes total`);
