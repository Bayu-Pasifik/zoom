import { useEffect, useRef } from 'react';
import { ZoomEngine } from '../engine';
import { store, useStore } from '../store';
import { parseLayerHash } from '../hooks/useHashLayer';
import type { Manifest } from '../types';
import styles from './ZoomCanvas.module.css';

interface Props {
  manifest: Manifest;
  reducedMotion: boolean;
  onEngine: (engine: ZoomEngine | null) => void;
}

/** Hanya membungkus engine. `depth` tidak pernah masuk state React. */
export default function ZoomCanvas({ manifest, reducedMotion, onEngine }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ZoomEngine | null>(null);
  const layer = useStore(s => s.layer);
  const label = manifest.layers[layer]?.name ?? '';

  useEffect(() => {
    const canvas = ref.current!;
    const engine = new ZoomEngine(canvas, manifest, { baseUrl: import.meta.env.BASE_URL, reducedMotion, initialLayer: parseLayerHash(window.location.hash, manifest.layers.length) ?? undefined });
    engineRef.current = engine;
    onEngine(engine);
    engine.start().catch(e => store.set({ error: String(e.message ?? e), isLoading: false }));
    return () => { engine.destroy(); engineRef.current = null; onEngine(null); };
    // Engine dibuat sekali per manifest; reducedMotion diterapkan lewat efek di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest]);

  useEffect(() => { engineRef.current?.setReducedMotion(reducedMotion); }, [reducedMotion]);

  return (
    <canvas
      ref={ref}
      className={styles.canvas}
      role="img"
      aria-label={`Gambar yang bisa di-zoom tanpa batas. Lapisan ${layer}: ${label}.`}
    />
  );
}
