// T1.9: ubah frame mentah menjadi WebP di public/frames dan tulis public/manifest.json.
// Pakai: node build-assets.mjs [--quality 72]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const q = (() => { const i = process.argv.indexOf('--quality'); return i > 0 ? +process.argv[i + 1] : 72; })();
const raw = path.join(here, 'work/frames-raw');
const pub = path.join(root, 'public');
const meta = JSON.parse(fs.readFileSync(path.join(raw, 'render.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'chosen.json'), 'utf8'));

const layers = [
  { index: 0, name: 'Mata', subtitle: 'Mulai dari sini.' },
  { index: 1, name: 'Kota', subtitle: 'Di dalam mata.' },
  { index: 2, name: 'Gudang', subtitle: 'Di dalam kota.' },
  { index: 3, name: 'Gerbang', subtitle: 'Di dalam gudang.' },
  { index: 4, name: 'Dunia lain', subtitle: 'Di dalam gerbang.' },
];

fs.rmSync(path.join(pub, 'frames'), { recursive: true, force: true });
let bytes = 0;
const scenes = [];
for (let s = 0; s < meta.scenes.length; s++) {
  const id = `scene-${String(s + 1).padStart(2, '0')}`;
  const outDir = path.join(pub, 'frames', id);
  fs.mkdirSync(outDir, { recursive: true });
  for (let f = 1; f <= meta.framesPerScene; f++) {
    const name = `${String(f).padStart(4, '0')}`;
    const info = await sharp(path.join(raw, id, `${name}.png`)).webp({ quality: q, effort: 4 }).toFile(path.join(outDir, `${name}.webp`));
    bytes += info.size;
  }
  scenes.push({ id, name: meta.scenes[s].name, layer: cfg.scenes[s].layer, frames: meta.framesPerScene, pattern: `frames/${id}/{n}.webp`, pad: 4, focus: [0.5, 0.5] });
  console.log(id, 'ok');
}
const manifest = { version: 1, width: meta.width, height: meta.height, fps: 24, format: 'webp', totalFrames: scenes.reduce((a, x) => a + x.frames, 0), totalBytes: bytes, layers, scenes };
fs.writeFileSync(path.join(pub, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`total ${manifest.totalFrames} frame, ${(bytes / 1048576).toFixed(1)} MB`);
