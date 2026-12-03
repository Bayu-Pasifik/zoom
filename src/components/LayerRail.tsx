import type { ZoomEngine } from '../engine';
import { useStore } from '../store';
import type { Layer } from '../types';
import styles from './LayerRail.module.css';

/** Titik per lapisan; klik untuk lompat halus (kedalaman bergerak cepat tapi kontinu). */
export default function LayerRail({ layers, engine }: { layers: Layer[]; engine: ZoomEngine | null }) {
  const layer = useStore(s => s.layer);
  return (
    <nav className={styles.rail} aria-label="Lapisan">
      {layers.map(l => (
        <button
          key={l.index}
          type="button"
          className={styles.dot}
          aria-label={`Lapisan ${l.index}: ${l.name}`}
          aria-current={l.index === layer ? 'step' : undefined}
          data-active={l.index === layer}
          onClick={() => engine?.jumpToLayer(l.index)}
        >
          <span className={styles.tip} aria-hidden="true">{l.name}</span>
        </button>
      ))}
    </nav>
  );
}
