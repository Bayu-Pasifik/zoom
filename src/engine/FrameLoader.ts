import type { Manifest } from '../types';
import { mod } from './DepthController';

export interface LoaderOptions {
  /** Jumlah frame yang dipertahankan di arah gerak dan di belakangnya. */
  ahead?: number;
  behind?: number;
  concurrency?: number;
}

/** Offset jendela terurut menurut prioritas: arah gerak lebih dulu, belakang belakangan. */
export function windowOffsets(ahead: number, behind: number, dir: 1 | -1): number[] {
  const out: { o: number; cost: number }[] = [{ o: 0, cost: 0 }];
  for (let d = 1; d <= ahead; d++) out.push({ o: d * dir, cost: d });
  for (let d = 1; d <= behind; d++) out.push({ o: -d * dir, cost: d + 12 });
  return out.sort((a, b) => a.cost - b.cost).map(x => x.o);
}

/** Memuat frame progresif dan menyimpan jendela ImageBitmap di sekitar posisi aktif. */
export class FrameLoader {
  readonly total: number;
  onLoad?: (global: number) => void;
  onError?: (message: string) => void;

  private bitmaps = new Map<number, ImageBitmap>();
  private inflight = new Map<number, AbortController>();
  private failures = new Map<number, { count: number; retryAt: number }>();
  private desired: number[] = [];
  private desiredSet = new Set<number>();
  private pinned = new Set<number>();
  private destroyed = false;
  private readonly o: Required<LoaderOptions>;
  private readonly starts: number[] = [];

  constructor(private manifest: Manifest, private baseUrl: string, opts: LoaderOptions = {}) {
    this.o = { ahead: 70, behind: 40, concurrency: 6, ...opts };
    let acc = 0;
    for (const s of manifest.scenes) { this.starts.push(acc); acc += s.frames; }
    this.total = acc;
  }

  sceneStart(i: number) { return this.starts[i]; }

  /** Adegan dan nomor frame (1-based) dari indeks global. */
  locate(g: number): { scene: number; n: number } {
    g = mod(g, this.total);
    let i = this.starts.length - 1;
    while (this.starts[i] > g) i--;
    return { scene: i, n: g - this.starts[i] + 1 };
  }

  url(g: number): string {
    const { scene, n } = this.locate(g);
    const s = this.manifest.scenes[scene];
    return this.baseUrl + s.pattern.replace('{n}', String(n).padStart(s.pad, '0'));
  }

  get(g: number): ImageBitmap | undefined { return this.bitmaps.get(mod(g, this.total)); }
  get loadedCount() { return this.bitmaps.size; }

  /** Frame terdekat yang sudah siap; tidak pernah null selama ada satu frame termuat. */
  nearest(g: number): { bitmap: ImageBitmap; exact: boolean } | null {
    g = mod(g, this.total);
    const hit = this.bitmaps.get(g);
    if (hit) return { bitmap: hit, exact: true };
    for (let d = 1; d <= this.o.ahead + this.o.behind; d++) {
      const b = this.bitmaps.get(mod(g - d, this.total)) ?? this.bitmaps.get(mod(g + d, this.total));
      if (b) return { bitmap: b, exact: false };
    }
    return null;
  }

  /** Tetapkan jendela di sekitar `center` dengan arah gerak terakhir, buang yang di luar, mulai muat. */
  update(center: number, dir: 1 | -1 = 1) {
    if (this.destroyed) return;
    const c = Math.floor(mod(center, this.total));
    this.desired = windowOffsets(this.o.ahead, this.o.behind, dir).map(o => mod(c + o, this.total));
    this.desiredSet = new Set(this.desired);
    for (const [g, bmp] of this.bitmaps) {
      if (!this.desiredSet.has(g) && !this.pinned.has(g)) { bmp.close(); this.bitmaps.delete(g); }
    }
    for (const [g, ctl] of this.inflight) {
      if (!this.desiredSet.has(g) && !this.pinned.has(g)) { ctl.abort(); this.inflight.delete(g); }
    }
    this.pump();
  }

  /** Tahan frame awal adegan di memori dan tunggu sampai minFrames pertama termuat (default semuanya). Sisanya lanjut di latar belakang. */
  async loadScene(scene: number, onProgress?: (p: number) => void, minFrames?: number): Promise<void> {
    const start = this.starts[scene], n = Math.min(minFrames ?? Infinity, this.manifest.scenes[scene].frames);
    const idx = Array.from({ length: n }, (_, i) => start + i);
    idx.forEach(g => this.pinned.add(g));
    this.update(start, 1);
    const extra = idx.filter(g => !this.desiredSet.has(g));
    extra.forEach(g => this.desired.push(g));
    this.pump();
    return new Promise((resolve, reject) => {
      const check = () => {
        const done = idx.filter(g => this.bitmaps.has(g)).length;
        onProgress?.(done / n);
        if (done === n) { this.onLoad = prev; resolve(); }
      };
      const prev = this.onLoad;
      this.onLoad = g => { prev?.(g); check(); };
      this.onError = m => reject(new Error(m));
      check();
    });
  }

  unpinAll() { this.pinned.clear(); }

  private pump() {
    if (this.destroyed) return;
    const now = performance.now();
    for (const g of this.desired) {
      if (this.inflight.size >= this.o.concurrency) break;
      if (this.bitmaps.has(g) || this.inflight.has(g)) continue;
      const f = this.failures.get(g);
      if (f && f.retryAt > now) continue;
      this.fetchFrame(g);
    }
  }

  private async fetchFrame(g: number) {
    const ctl = new AbortController();
    this.inflight.set(g, ctl);
    try {
      const res = await fetch(this.url(g), { signal: ctl.signal });
      if (!res.ok) throw new Error(`frame ${g}: HTTP ${res.status}`);
      const bmp = await createImageBitmap(await res.blob());
      if (this.destroyed || ctl.signal.aborted || (!this.desiredSet.has(g) && !this.pinned.has(g))) { bmp.close(); return; }
      this.bitmaps.set(g, bmp);
      this.failures.delete(g);
      this.onLoad?.(g);
    } catch (e) {
      if (ctl.signal.aborted || this.destroyed) return;
      const count = (this.failures.get(g)?.count ?? 0) + 1;
      this.failures.set(g, { count, retryAt: performance.now() + 1500 * count });
      if (count >= 3) this.onError?.(String((e as Error).message ?? e));
      setTimeout(() => this.pump(), 1500 * count);
    } finally {
      if (this.inflight.get(g) === ctl) this.inflight.delete(g);
      this.pump();
    }
  }

  destroy() {
    this.destroyed = true;
    this.inflight.forEach(c => c.abort());
    this.inflight.clear();
    this.bitmaps.forEach(b => b.close());
    this.bitmaps.clear();
  }
}
