// T1.7: periksa sambungan. Menghitung selisih rata-rata antar frame berurutan (urutan global, termasuk
// sambungan antar adegan dan adegan terakhir -> pertama). Sambungan gagal bila selisihnya jauh di atas
// median selisih frame biasa. Keluar dengan kode 1 bila ada yang gagal.
// Pakai: node check-seams.mjs [--dir work/frames-raw] [--ratio 3]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const dir = path.resolve(here, arg('dir', 'work/frames-raw'));
const ratio = +arg('ratio', 3);
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'render.json'), 'utf8'));
const files = [];
for (let s = 1; s <= meta.scenes.length; s++) {
  const d = path.join(dir, `scene-${String(s).padStart(2, '0')}`);
  for (let f = 1; f <= meta.framesPerScene; f++) files.push({ f: path.join(d, `${String(f).padStart(4, '0')}.png`), scene: s, idx: f });
}
const load = async f => sharp(f).resize(240, 135).removeAlpha().raw().toBuffer();   // kecil, cukup untuk selisih kasar
const diff = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return t / a.length; };

const bufs = [];
for (const x of files) bufs.push(await load(x.f));
const diffs = [];
for (let i = 0; i < files.length; i++) diffs.push(diff(bufs[i], bufs[(i + 1) % files.length]));   // indeks terakhir -> 0 = sambungan loop
const sorted = [...diffs].sort((a, b) => a - b);
const median = sorted[Math.floor(sorted.length / 2)];
const limit = Math.max(median * ratio, 2);
const bad = [];
diffs.forEach((d, i) => { if (d > limit) bad.push({ from: `scene ${files[i].scene} frame ${files[i].idx}`, diff: +d.toFixed(2) }); });
const boundary = files.map((x, i) => x.idx === meta.framesPerScene ? { seam: `${x.scene} -> ${x.scene % meta.scenes.length + 1}`, diff: +diffs[i].toFixed(2) } : null).filter(Boolean);
console.log('median diff', median.toFixed(2), 'limit', limit.toFixed(2), 'max', Math.max(...diffs).toFixed(2));
console.log('sambungan antar adegan (termasuk loop 6 -> 1):'); boundary.forEach(b => console.log(' ', b.seam, b.diff));
if (bad.length) { console.log('GAGAL:', JSON.stringify(bad)); process.exit(1); }
console.log('LULUS: tidak ada lonjakan selisih');
