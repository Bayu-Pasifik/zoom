import { describe, expect, it } from 'vitest';
import { FrameLoader, windowOffsets } from './FrameLoader';
import type { Manifest } from '../types';

const manifest = {
  scenes: [
    { id: 'a', name: 'a', layer: 0, frames: 3, pattern: 'a/{n}.webp', pad: 4, focus: [0.5, 0.5] },
    { id: 'b', name: 'b', layer: 1, frames: 2, pattern: 'b/{n}.webp', pad: 2, focus: [0.5, 0.5] },
  ],
} as unknown as Manifest;

describe('FrameLoader', () => {
  const l = new FrameLoader(manifest, '/base/');
  it('menghitung total dan lokasi frame, termasuk modulo', () => {
    expect(l.total).toBe(5);
    expect(l.locate(0)).toEqual({ scene: 0, n: 1 });
    expect(l.locate(3)).toEqual({ scene: 1, n: 1 });
    expect(l.locate(-1)).toEqual({ scene: 1, n: 2 });
    expect(l.locate(5)).toEqual({ scene: 0, n: 1 });
  });
  it('membentuk URL dari pola', () => {
    expect(l.url(1)).toBe('/base/a/0002.webp');
    expect(l.url(4)).toBe('/base/b/02.webp');
  });
  it('jendela mendahulukan arah gerak', () => {
    const o = windowOffsets(5, 5, 1);
    expect(o[0]).toBe(0);
    expect(o.indexOf(5)).toBeLessThan(o.indexOf(-1));
    expect(windowOffsets(5, 5, -1).indexOf(-5)).toBeLessThan(windowOffsets(5, 5, -1).indexOf(1));
  });
  it('nearest mengembalikan null bila belum ada frame', () => {
    expect(l.nearest(2)).toBeNull();
  });
});
