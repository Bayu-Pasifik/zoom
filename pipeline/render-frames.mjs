// Zoom prosedural hibrida (D10). Membuat frame untuk setiap adegan.
// Adegan i memperbesar gambar A_i secara eksponensial; adegan i+1 muncul dari pusat
// dan memenuhi layar tepat di akhir, sehingga frame 0 adegan i+1 == frame akhir adegan i.
// Adegan terakhir menembus ke adegan pertama (modulo), jadi loop tanpa putus (T1.5).
// Pakai: node render-frames.mjs [--w 960] [--h 540] [--frames 60] [--in work/matched] [--out work/frames-raw]
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 960), H = +arg('h', 540), N = +arg('frames', 60);
const inDir = path.resolve(here, arg('in', fs.existsSync(path.join(here, 'work/matched')) ? 'work/matched' : 'work/chosen'));
const outDir = path.resolve(here, arg('out', 'work/frames-raw'));
const cfg = JSON.parse(fs.readFileSync(path.join(here, 'chosen.json'), 'utf8'));

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Muat tiap adegan sebagai gambar sumber 16:9 (cover).
const SRC_W = 1600, SRC_H = 900;
const scenes = [];
for (const s of cfg.scenes) {
  const f = path.join(inDir, `${s.id}_${s.name}.png`);
  const buf = await sharp(f).resize(SRC_W, SRC_H, { fit: 'cover' }).removeAlpha().toBuffer();
  scenes.push({ ...s, buf });
}

async function renderFrame(cur, next, t) {
  const m = Math.pow(cur.zoom, t);
  const bw = Math.round(W * m), bh = Math.round(H * m);
  const big = await sharp(cur.buf).resize(bw, bh, { kernel: 'lanczos3' }).raw().toBuffer();
  const left = Math.round((bw - W) / 2), top = Math.round((bh - H) / 2);
  const out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) big.copy(out, y * W * 3, ((y + top) * bw + left) * 3, ((y + top) * bw + left + W) * 3);
  const fadeIn = smooth(0, 0.2, t);
  if (fadeIn <= 0) return out;

  // Lapisan adegan berikutnya, tumbuh dari pusat sampai selebar layar di t=1.
  const ow = Math.max(2, Math.round(W * m / cur.zoom)), oh = Math.max(2, Math.round(H * m / cur.zoom));
  const ov = await sharp(next.buf).resize(ow, oh, { kernel: 'lanczos3' }).raw().toBuffer();
  const ox = Math.round((W - ow) / 2), oy = Math.round((H - oh) / 2);
  const k = Math.min(1, Math.max(0.45, cur.portalDia * cur.zoom));   // diameter topeng relatif lebar lapisan
  const h = smooth(0.6, 1, t);                                       // peralihan topeng elips -> persegi penuh
  const fw = 0.5 * (1 - h);
  for (let y = 0; y < oh; y++) {
    const py = y + oy; if (py < 0 || py >= H) continue;
    const ny = (y - oh / 2 + 0.5) / (oh / 2);
    for (let x = 0; x < ow; x++) {
      const px = x + ox; if (px < 0 || px >= W) continue;
      const nx = (x - ow / 2 + 0.5) / (ow / 2);
      const r = Math.hypot(nx / k, ny / k);
      const e = 1 - smooth(0.55, 1, r);
      const edge = Math.min(1 - Math.abs(nx), 1 - Math.abs(ny));
      const rect = h >= 0.999 ? 1 : smooth(0, Math.max(fw, 1e-3), edge);
      const a = Math.min(1, (e * (1 - h) + rect * h)) * (h >= 0.999 ? 1 : fadeIn);
      if (a <= 0) continue;
      const i = (py * W + px) * 3, j = (y * ow + x) * 3;
      out[i] += (ov[j] - out[i]) * a; out[i + 1] += (ov[j + 1] - out[i + 1]) * a; out[i + 2] += (ov[j + 2] - out[i + 2]) * a;
    }
  }
  return out;
}

fs.rmSync(outDir, { recursive: true, force: true });
let n = 0;
const manifest = [];
for (let i = 0; i < scenes.length; i++) {
  const cur = scenes[i], next = scenes[(i + 1) % scenes.length];   // modulo: adegan 6 -> 1
  const dir = path.join(outDir, `scene-${String(i + 1).padStart(2, '0')}`);
  fs.mkdirSync(dir, { recursive: true });
  for (let f = 0; f < N; f++) {
    const raw = await renderFrame(cur, next, f / N);               // t di [0,1): frame akhir == frame 0 adegan berikutnya, tidak diduplikasi
    await sharp(raw, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 1 }).toFile(path.join(dir, `${String(f + 1).padStart(4, '0')}.png`));
    n++;
  }
  manifest.push({ id: cur.id, name: cur.name, frames: N });
  console.log(`scene-${i + 1} ${cur.name} ok`);
}
fs.writeFileSync(path.join(outDir, 'render.json'), JSON.stringify({ width: W, height: H, framesPerScene: N, scenes: manifest, total: n }, null, 1));
console.log('total frames', n);
