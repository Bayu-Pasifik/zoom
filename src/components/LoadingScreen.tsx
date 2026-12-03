import { useStore } from '../store';
import styles from './LoadingScreen.module.css';

export default function LoadingScreen({ onRetry }: { onRetry: () => void }) {
  const isLoading = useStore(s => s.isLoading);
  const progress = useStore(s => s.progress);
  const error = useStore(s => s.error);
  const hidden = !isLoading && !error;

  return (
    <div className={styles.screen} data-hidden={hidden} role="status" aria-live="polite">
      {error ? (
        <div className={styles.box}>
          <p className={styles.text}>Gagal memuat gambar.</p>
          <button className={styles.button} onClick={onRetry}>Coba lagi</button>
        </div>
      ) : (
        <div className={styles.box}>
          <p className={styles.text}>Membuka mata...</p>
          <div className={styles.bar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className={styles.fill} style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      )}
    </div>
  );
}
