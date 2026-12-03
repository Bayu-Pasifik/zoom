import { useEffect } from 'react';
import type { ZoomEngine } from '../engine';
import { store } from '../store';

const RE = /^#lapisan-(\d+)$/;

/** Nomor lapisan di hash sama dengan nomor di indikator (0-based): #lapisan-3 = Gerbang. */
export function parseLayerHash(hash: string, layerCount: number): number | null {
  const m = RE.exec(hash);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 0 && n < layerCount ? n : null;
}

export const layerHash = (layer: number) => `#lapisan-${layer}`;

/** Sinkronkan #lapisan-N dengan lapisan aktif; hash diubah pengguna memicu lompatan. */
export function useHashLayer(engine: ZoomEngine | null, layerCount: number) {
  useEffect(() => {
    if (!engine) return;
    const onHash = () => {
      const n = parseLayerHash(window.location.hash, layerCount);
      if (n !== null && n !== store.get().layer) engine.jumpToLayer(n);
    };
    window.addEventListener('hashchange', onHash);
    const unsub = store.subscribe(() => {
      const { layer, hasInteracted } = store.get();
      if (hasInteracted && window.location.hash !== layerHash(layer)) history.replaceState(null, '', layerHash(layer));
    });
    return () => { window.removeEventListener('hashchange', onHash); unsub(); };
  }, [engine, layerCount]);
}
