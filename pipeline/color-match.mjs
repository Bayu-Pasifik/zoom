// T1.6: dekatkan warna rata-rata tiap adegan ke rata-rata semua adegan (hanya geser, kekuatan terbatas).
// Pakai: node color-match.mjs [--strength 0.3]   Masukan: work/chosen, keluaran: work/matched
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const i = process.argv.indexOf('--strength');
const strength = i > 0 ? +process.argv[i + 1] : 0.3;
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'chosen.json'), 'utf8'));
const inDir = path.join(here, 'work/chosen'), outDir = path.join(here, 'work/matched');
fs.mkdirSync(outDir, { recursive: true });

const stats = [];
for (const s of cfg.scenes) {
  const st = await sharp(path.join(inDir, `${s.id}_${s.name}.png`)).removeAlpha().stats();
  stats.push(st.channels.map(c => c.mean));
}
const target = [0, 1, 2].map(c => stats.reduce((a, m) => a + m[c], 0) / stats.length);
console.log('target RGB', target.map(v => v.toFixed(1)).join(' '));
for (let k = 0; k < cfg.scenes.length; k++) {
  const s = cfg.scenes[k];
  const shift = target.map((t, c) => Math.max(-25, Math.min(25, (t - stats[k][c]) * strength)));
  await sharp(path.join(inDir, `${s.id}_${s.name}.png`)).removeAlpha().linear([1, 1, 1], shift).toFile(path.join(outDir, `${s.id}_${s.name}.png`));
  console.log(s.id, 'shift', shift.map(v => v.toFixed(1)).join(' '));
}
