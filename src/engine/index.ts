import type { Manifest } from '../types';
import { store } from '../store';
import { CanvasRenderer } from './CanvasRenderer';
import { DepthController, mod } from './DepthController';
import { FrameLoader } from './FrameLoader';

export interface EngineOptions {
  baseUrl: string;
  reducedMotion: boolean;
  /** Lapisan awal (deep link), indeks 0-based. */
  initialLayer?: number;
}

/** Merakit input, pemuat frame, dan renderer. Tidak bergantung pada React. */
export class ZoomEngine {
  readonly controller: DepthController;
  readonly loader: FrameLoader;
  readonly renderer: CanvasRenderer;

  private raf = 0;
  private last = 0;
  private dirty = true;
  private lastIndex = -1;
  private dir: 1 | -1 = 1;
  private detach: () => void;
  private destroyed = false;
  private fade: { snap: HTMLCanvasElement; start: number } | null = null;
  private renderMs: number[] = [];
  private currentLayer = -1;
  private startScene = 0;

  constructor(canvas: HTMLCanvasElement, private manifest: Manifest, opts: EngineOptions) {
    this.loader = new FrameLoader(manifest, opts.baseUrl);
    this.renderer = new CanvasRenderer(canvas, 2);
    this.controller = new DepthController({ totalFrames: this.loader.total, framesPerScene: manifest.scenes[0].frames });
    this.controller.reduced = opts.reducedMotion;
    this.controller.onInteract = () => store.set({ hasInteracted: true });
    this.controller.onSceneStep = () => {
      this.fade = { snap: this.renderer.snapshot(), start: performance.now() };
      this.dirty = true;
    };
    this.loader.onLoad = () => { this.dirty = true; };
    this.renderer.onResize = () => { this.dirty = true; };
    this.detach = this.controller.attach(canvas);
    const idx = manifest.scenes.findIndex(sc => sc.layer === opts.initialLayer);
    if (idx > 0) {
      this.startScene = idx;
      this.controller.depth = this.controller.target = this.loader.sceneStart(idx);
    }
  }

  /** Muat adegan 1, lalu mulai render. Menolak bila pemuatan gagal. */
  async start() {
    if (typeof createImageBitmap !== 'function') throw new Error('Peramban tidak mendukung ImageBitmap');
    store.set({ isLoading: true, progress: 0, error: null });
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    // Cukup 12 frame pertama agar bisa digulir cepat (PRD F6); sisanya dimuat sambil jalan.
    await this.loader.loadScene(this.startScene, p => store.set({ progress: p }), 12);
    this.loader.unpinAll();
    store.set({ isLoading: false, progress: 1 });
    this.dirty = true;
  }

  setReducedMotion(on: boolean) {
    this.controller.reduced = on;
    if (on) { // snap ke awal adegan terdekat
      const N = this.manifest.scenes[0].frames;
      const c = this.controller;
      c.depth = c.target = Math.round(c.depth / N) * N;
    }
    this.dirty = true;
  }

  get layerCount() { return this.manifest.layers.length; }
  get currentLayerIndex() { return this.currentLayer < 0 ? 0 : this.currentLayer; }

  /** Pindah ke lapisan; instant melompat tanpa animasi (dipakai deep link). */
  jumpToLayer(layer: number, instant = false) {
    const i = this.manifest.scenes.findIndex(s => s.layer === layer);
    if (i < 0) return;
    this.controller.jumpTo(this.loader.sceneStart(i), !instant);
    if (instant) this.controller.depth = this.controller.target;
    this.dirty = true;
    store.set({ hasInteracted: true });
  }

  stepLayer(dir: 1 | -1) {
    const n = this.layerCount;
    this.jumpToLayer(mod(this.currentLayerIndex + dir, n));
  }

  private frame = (now: number) => {
    if (this.destroyed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = now - this.last;
    this.last = now;
    const c = this.controller;
    const gap = c.target - c.depth;
    if (Math.abs(gap) > 0.01) this.dir = gap > 0 ? 1 : -1;
    const moved = c.tick(dt);

    const g = c.wrapped;
    const i = Math.floor(g);
    if (i !== this.lastIndex) {
      this.loader.update(i, this.dir);
      this.lastIndex = i;
      const layer = this.manifest.scenes[this.loader.locate(i).scene].layer;
      if (layer !== this.currentLayer) { this.currentLayer = layer; store.set({ layer }); }
    }
    const fading = this.fade !== null && now - this.fade.start < 500;
    if (!moved && !this.dirty && !fading && !this.fade) return;

    const base = this.loader.nearest(i);
    if (!base) return;
    const frac = c.reduced ? 0 : g - i;
    const next = base.exact && frac > 0.01 ? this.loader.get(i + 1) ?? null : null;
    const t0 = performance.now();
    this.renderer.draw(base.bitmap, next, frac);
    if (this.fade) {
      const k = (now - this.fade.start) / 500;
      if (k >= 1) this.fade = null; else this.renderer.overlay(this.fade.snap, 1 - k * k * (3 - 2 * k));
    }
    this.trackPerf(performance.now() - t0);
    store.set({ isBuffering: !base.exact });
    this.dirty = !base.exact;               // terus mencoba sampai frame tepat tiba
  };

  /** Turunkan DPR bila rata-rata gambar lambat (WebGL/Canvas lambat, DESIGN §9). */
  private trackPerf(ms: number) {
    this.renderMs.push(ms);
    if (this.renderMs.length < 40) return;
    const avg = this.renderMs.reduce((a, b) => a + b, 0) / this.renderMs.length;
    this.renderMs = [];
    if (avg > 10 && this.renderer.dpr > 1) {
      this.renderer.setDprCap(Math.max(1, this.renderer.dpr - 0.25));
      document.documentElement.dataset.lowperf = '1';
    }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.detach();
    this.renderer.destroy();
    this.loader.destroy();
  }
}
