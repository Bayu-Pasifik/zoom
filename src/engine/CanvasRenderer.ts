/** Menggambar frame ke kanvas dengan fit `cover`, crossfade antar dua frame, dan DPR dibatasi. */
export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private ro: ResizeObserver;
  private dprCap: number;
  private cssW = 0;
  private cssH = 0;
  /** Dipanggil setelah ukuran kanvas berubah, agar engine menggambar ulang. */
  onResize?: () => void;

  constructor(private canvas: HTMLCanvasElement, maxDpr = 2) {
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) throw new Error('Canvas 2D tidak tersedia');
    this.ctx = ctx;
    this.dprCap = maxDpr;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
  }

  get dpr() { return Math.min(window.devicePixelRatio || 1, this.dprCap); }

  setDprCap(cap: number) { this.dprCap = cap; this.resize(); }

  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const dpr = this.dpr;
    const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
    if (pw === this.canvas.width && ph === this.canvas.height) return;
    this.canvas.width = pw;
    this.canvas.height = ph;
    this.cssW = w; this.cssH = h;
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    this.onResize?.();
  }

  private drawCover(img: ImageBitmap, focus: [number, number]) {
    const cw = this.canvas.width, ch = this.canvas.height;
    const s = Math.max(cw / img.width, ch / img.height);
    const dw = img.width * s, dh = img.height * s;
    // Titik fokus tetap di tengah kanvas.
    const dx = cw / 2 - focus[0] * dw, dy = ch / 2 - focus[1] * dh;
    this.ctx.drawImage(img, dx, dy, dw, dh);
  }

  /** Gambar `a`, lalu `b` dengan opasitas `alpha` di atasnya (crossfade). */
  draw(a: ImageBitmap, b: ImageBitmap | null = null, alpha = 0, focus: [number, number] = [0.5, 0.5]) {
    this.ctx.globalAlpha = 1;
    this.drawCover(a, focus);
    if (b && alpha > 0.004) {
      this.ctx.globalAlpha = Math.min(1, alpha);
      this.drawCover(b, focus);
      this.ctx.globalAlpha = 1;
    }
  }

  /** Salin isi kanvas saat ini (untuk transisi reduced motion). */
  snapshot(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.canvas.width; c.height = this.canvas.height;
    c.getContext('2d')?.drawImage(this.canvas, 0, 0);
    return c;
  }

  /** Gambar salinan lama di atas frame baru dengan opasitas alpha (memudar keluar). */
  overlay(snap: HTMLCanvasElement, alpha: number) {
    if (alpha <= 0) return;
    this.ctx.globalAlpha = Math.min(1, alpha);
    this.ctx.drawImage(snap, 0, 0);
    this.ctx.globalAlpha = 1;
  }

  get size() { return { w: this.cssW, h: this.cssH }; }

  destroy() { this.ro.disconnect(); }
}
