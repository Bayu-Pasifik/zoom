// T2.10: aset sementara (gradien + nomor frame) agar web jalan tanpa aset AI.
// Pakai: npm run assets:placeholder, lalu buka http://localhost:5173/?placeholder
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(root, 'pipeline/package.json'))('sharp');
const out = path.join(root, 'public/_placeholder');
const W = 480, H = 270, N = 30, S = 5;
const hues = [200, 30, 210, 260, 40];
fs.rmSync(out, { recursive: true, force: true });

const base = JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.json'), 'utf8'));
const scenes = [];
for (let s = 0; s < S; s++) {
  const id = `scene-${String(s + 1).padStart(2, '0')}`;
  fs.mkdirSync(path.join(out, 'frames', id), { recursive: true });
  for (let f = 1; f <= N; f++) {
    const r = (f / N) * 40 + 4;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs><radialGradient id="g"><stop offset="0" stop-color="hsl(${hues[s]},70%,${60 - f}%)"/><stop offset="1" stop-color="hsl(${hues[s]},40%,8%)"/></radialGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <circle cx="${W / 2}" cy="${H / 2}" r="${r * 2}" fill="none" stroke="#f2a65a" stroke-width="2"/>
      <text x="16" y="32" fill="#e8e6df" font-family="sans-serif" font-size="22">adegan ${s + 1} · frame ${f}</text></svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 60 }).toFile(path.join(out, 'frames', id, `${String(f).padStart(4, '0')}.webp`));
  }
  scenes.push({ id, name: `placeholder-${s + 1}`, layer: Math.min(s, 4), frames: N, pattern: `_placeholder/frames/${id}/{n}.webp`, pad: 4, focus: [0.5, 0.5] });
}
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ ...base, width: W, height: H, totalFrames: N * S, totalBytes: 0, scenes }, null, 1));
console.log('placeholder siap:', N * S, 'frame');
