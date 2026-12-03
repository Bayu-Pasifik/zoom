import { describe, expect, it } from 'vitest';
import { layerHash, parseLayerHash } from './useHashLayer';

describe('parseLayerHash', () => {
  it('membaca #lapisan-N dalam rentang', () => {
    expect(parseLayerHash('#lapisan-3', 5)).toBe(3);
    expect(parseLayerHash('#lapisan-0', 5)).toBe(0);
  });
  it('menolak yang tidak valid', () => {
    expect(parseLayerHash('#lapisan-5', 5)).toBeNull();
    expect(parseLayerHash('#lapisan-x', 5)).toBeNull();
    expect(parseLayerHash('', 5)).toBeNull();
  });
  it('layerHash kebalikan parse', () => {
    expect(parseLayerHash(layerHash(4), 5)).toBe(4);
  });
});
