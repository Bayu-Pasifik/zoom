/** Kedalaman virtual (dalam satuan frame, tak terbatas). Murni TypeScript, tanpa React. */

export const mod = (a: number, n: number) => ((a % n) + n) % n;

export interface DepthOptions {
  totalFrames: number;
  framesPerScene: number;
  /** Piksel gulir per frame. Roda mouse 100 px ≈ 7 frame. */
  pxPerFrame?: number;
  /** Laju lerp per detik; 8 ≈ 0,12 per frame pada 60 fps. */
  smoothing?: number;
  /** Batas kecepatan frame per detik. */
  maxSpeed?: number;
  /** Selisih maksimum target dan depth, agar balik arah tetap responsif. */
  maxLead?: number;
}

export class DepthController {
  depth = 0;
  target = 0;
  reduced = false;
  /** Dipanggil pada input pertama pengguna. */
  onInteract?: () => void;
  /** Mode reduced motion: dipanggil saat berpindah adegan (dari, ke, indeks frame global). */
  onSceneStep?: (fromFrame: number, toFrame: number) => void;

  private velocity = 0;           // frame per detik, inersia sentuhan
  private boost = 0;              // sisa waktu (detik) kecepatan tinggi untuk lompatan
  private lastStep = -Infinity;
  private readonly o: Required<DepthOptions>;

  constructor(opts: DepthOptions) {
    this.o = { pxPerFrame: 14, smoothing: 8, maxSpeed: 180, maxLead: 120, ...opts };
  }

  get totalFrames() { return this.o.totalFrames; }

  /** Posisi dalam satu putaran, [0, totalFrames). */
  get wrapped() { return mod(this.depth, this.o.totalFrames); }

  addPixels(dy: number) {
    if (this.reduced) return this.stepScene(dy > 0 ? 1 : -1, performance.now());
    this.addFrames(dy / this.o.pxPerFrame);
  }

  addFrames(df: number) {
    this.onInteract?.();
    const lead = this.o.maxLead;
    this.target = Math.max(this.depth - lead, Math.min(this.depth + lead, this.target + df));
  }

  /** Lompat ke frame global (dengan jalur terpendek pada loop). `fast` memakai kecepatan tinggi. */
  jumpTo(frame: number, fast = true) {
    const n = this.o.totalFrames;
    const delta = mod(frame - this.depth + n / 2, n) - n / 2;
    if (this.reduced) {
      const from = this.depth;
      this.depth = this.target = this.depth + delta;
      this.onSceneStep?.(from, this.depth);
      return;
    }
    this.target = this.depth + delta;
    if (fast) this.boost = 1.5;
  }

  /** Langkah satu adegan ke depan (+1) atau belakang (-1), snap ke batas adegan. */
  stepScene(dir: 1 | -1, now = performance.now()) {
    if (this.reduced && now - this.lastStep < 600) return;
    this.lastStep = now;
    this.onInteract?.();
    const N = this.o.framesPerScene;
    const base = this.reduced ? this.depth : this.target;
    const t = dir > 0 ? Math.floor(base / N + 1e-6) * N + N : Math.ceil(base / N - 1e-6) * N - N;
    if (this.reduced) {
      const from = this.depth;
      this.depth = this.target = t;
      this.onSceneStep?.(from, t);
    } else {
      this.target = t;
      this.boost = 1.5;
    }
  }

  /** Awal adegan saat ini (dir -1) atau awal adegan berikutnya (+1). */
  stepToBoundary(dir: 1 | -1) {
    const N = this.o.framesPerScene;
    const t = dir < 0 ? Math.floor(this.target / N + 1e-6) * N : (Math.floor(this.target / N + 1e-6) + 1) * N;
    this.onInteract?.();
    this.jumpTo(t);
  }

  /** Maju satu langkah waktu. Mengembalikan true bila depth berubah. */
  tick(dtMs: number): boolean {
    const dt = Math.min(dtMs, 100) / 1000;
    if (this.reduced) { this.velocity = 0; return false; }

    if (Math.abs(this.velocity) > 0.5) {
      this.target += this.velocity * dt;
      this.velocity *= Math.exp(-dt * 3.5);
    } else this.velocity = 0;

    const gap = this.target - this.depth;
    if (Math.abs(gap) < 0.001) {
      if (gap !== 0) { this.depth = this.target; return true; }
      return false;
    }
    const maxSpeed = this.boost > 0 ? this.o.maxSpeed * 4 : this.o.maxSpeed;
    if (this.boost > 0) this.boost -= dt;
    const k = this.boost > 0 ? this.o.smoothing * 2 : this.o.smoothing;
    let step = gap * (1 - Math.exp(-dt * k));
    const lim = maxSpeed * dt;
    step = Math.max(-lim, Math.min(lim, step));
    this.depth += step;

    // Jaga angka tetap kecil tanpa mengubah posisi dalam loop.
    const n = this.o.totalFrames;
    if (Math.abs(this.depth) > n * 1000) {
      const shift = Math.floor(this.depth / n) * n;
      this.depth -= shift; this.target -= shift;
    }
    return true;
  }

  /** Pasang input ke elemen (wheel, sentuhan/seret) dan keyboard ke window. Mengembalikan fungsi pelepas. */
  attach(el: HTMLElement, win: Window = window): () => void {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? win.innerHeight : 1;
      this.addPixels(e.deltaY * unit);
    };

    const pointers = new Map<number, number>();
    let lastY = 0, lastT = 0, v = 0;
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, e.clientY);
      if (pointers.size === 1) { lastY = e.clientY; lastT = e.timeStamp; v = 0; this.velocity = 0; el.setPointerCapture?.(e.pointerId); }
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, e.clientY);
      if (pointers.size !== 1) return;            // dua jari: abaikan
      const dy = lastY - e.clientY;               // seret ke atas = masuk
      const dtm = Math.max(1, e.timeStamp - lastT);
      if (this.reduced) { if (Math.abs(dy) > 40) { this.addPixels(dy); lastY = e.clientY; } return; }
      this.addFrames(dy / this.o.pxPerFrame);
      v = 0.8 * v + 0.2 * ((dy / this.o.pxPerFrame) / (dtm / 1000));
      lastY = e.clientY; lastT = e.timeStamp;
    };
    const onUp = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      if (pointers.size === 0 && !this.reduced && performance.now() - lastT < 80) this.velocity = Math.max(-300, Math.min(300, v));
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.closest?.('dialog'))) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === ' ' && t?.tagName === 'BUTTON') return;
      let handled = true;
      switch (e.key) {
        case 'ArrowDown': case 'ArrowRight': if (this.reduced) this.stepScene(1); else this.addFrames(20); break;
        case 'ArrowUp': case 'ArrowLeft': if (this.reduced) this.stepScene(-1); else this.addFrames(-20); break;
        case 'PageDown': this.stepScene(1); break;
        case 'PageUp': this.stepScene(-1); break;
        case ' ': this.stepScene(e.shiftKey ? -1 : 1); break;
        case 'Home': this.stepToBoundary(-1); break;
        case 'End': this.stepToBoundary(1); break;
        default: handled = false;
      }
      if (handled) e.preventDefault();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    win.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      win.removeEventListener('keydown', onKey);
    };
  }
}
