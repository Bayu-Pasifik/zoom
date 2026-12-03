import type { ZoomEngine } from '../engine';
import styles from './StepButtons.module.css';

/** Lapisan sebelumnya/berikutnya. Selalu tampil di reduced motion; selain itu muncul saat fokus keyboard. */
export default function StepButtons({ engine, reducedMotion }: { engine: ZoomEngine | null; reducedMotion: boolean }) {
  return (
    <div className={styles.steps} data-always={reducedMotion}>
      <button type="button" className={styles.btn} onClick={() => engine?.stepLayer(-1)}>Lapisan sebelumnya</button>
      <button type="button" className={styles.btn} onClick={() => engine?.stepLayer(1)}>Lapisan berikutnya</button>
    </div>
  );
}
