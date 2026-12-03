import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import type { Layer } from '../types';
import styles from './DepthIndicator.module.css';

/** Nomor dan nama lapisan di kiri bawah, ditambah judul lapisan yang muncul sesaat saat masuk. */
export default function DepthIndicator({ layers }: { layers: Layer[] }) {
  const layer = useStore(s => s.layer);
  const isLoading = useStore(s => s.isLoading);
  const hasInteracted = useStore(s => s.hasInteracted);
  const [titleLayer, setTitleLayer] = useState<number | null>(null);
  const first = useRef(true);
  const current = layers[layer];

  useEffect(() => {
    if (isLoading) return;
    if (first.current) { first.current = false; if (!hasInteracted) return; }
    setTitleLayer(layer);
    const t = window.setTimeout(() => setTitleLayer(null), 1800);
    return () => window.clearTimeout(t);
  }, [layer, isLoading, hasInteracted]);

  if (!current) return null;
  const shown = titleLayer !== null ? layers[titleLayer] : null;
  return (
    <>
      <p className={styles.indicator} aria-live="polite">
        <span className={styles.num}>{String(current.index).padStart(2, '0')}</span>
        <span aria-hidden="true"> / </span>
        <span className={styles.name}>{current.name}</span>
      </p>
      <div className={styles.title} data-show={shown !== null} aria-hidden="true">
        <h2 className={styles.h}>{(shown ?? current).name}</h2>
        <p className={styles.sub}>{(shown ?? current).subtitle}</p>
      </div>
    </>
  );
}
