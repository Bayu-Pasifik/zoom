import { describe, expect, it } from 'vitest';
import { DepthController, mod } from './DepthController';

const make = () => new DepthController({ totalFrames: 360, framesPerScene: 60 });
const run = (c: DepthController, ms: number) => { for (let t = 0; t < ms; t += 16) c.tick(16); };

describe('DepthController', () => {
  it('mod selalu non-negatif', () => {
    expect(mod(-1, 360)).toBe(359);
    expect(mod(361, 360)).toBe(1);
  });

  it('depth menyusul target dengan halus dan konvergen', () => {
    const c = make();
    c.addFrames(60);
    c.tick(16);
    expect(c.depth).toBeGreaterThan(0);
    expect(c.depth).toBeLessThan(60);
    run(c, 3000);
    expect(c.depth).toBeCloseTo(60, 2);
  });

  it('membatasi kecepatan maksimum', () => {
    const c = make();
    c.addFrames(10000);               // dipotong maxLead
    c.tick(100);
    expect(c.depth).toBeLessThanOrEqual(18.1);   // 180 f/s * 0,1 s
    expect(c.target).toBeLessThanOrEqual(120);
  });

  it('loop dua arah: mundur dari awal masuk ke akhir', () => {
    const c = make();
    c.addFrames(-10);
    run(c, 2000);
    expect(c.depth).toBeLessThan(0);
    expect(c.wrapped).toBeCloseTo(350, 1);
  });

  it('melewati akhir putaran kembali ke awal tanpa lompatan', () => {
    const c = make();
    c.depth = c.target = 359;
    c.addFrames(2);
    run(c, 2000);
    expect(c.wrapped).toBeCloseTo(1, 1);
  });

  it('stepScene snap ke batas adegan', () => {
    const c = make();
    c.depth = c.target = 70;
    c.stepScene(1);
    run(c, 4000);
    expect(c.depth).toBeCloseTo(120, 1);
    c.stepScene(-1);
    run(c, 4000);
    expect(c.depth).toBeCloseTo(60, 1);
  });

  it('jumpTo memilih jalur terpendek pada loop', () => {
    const c = make();
    c.depth = c.target = 10;
    c.jumpTo(350);
    expect(c.target).toBe(-10);
  });

  it('reduced motion: langkah adegan instan dengan callback dan jeda', () => {
    const c = make();
    c.reduced = true;
    const steps: number[][] = [];
    c.onSceneStep = (a, b) => steps.push([a, b]);
    c.stepScene(1, 1000);
    c.stepScene(1, 1100);             // di dalam jeda, diabaikan
    c.stepScene(1, 2000);
    expect(steps).toEqual([[0, 60], [60, 120]]);
    expect(c.tick(16)).toBe(false);
  });

  it('memanggil onInteract', () => {
    const c = make();
    let n = 0;
    c.onInteract = () => n++;
    c.addFrames(1);
    expect(n).toBe(1);
  });
});
