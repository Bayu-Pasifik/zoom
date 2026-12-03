import { useStore } from '../store';
import styles from './Hint.module.css';

/** Petunjuk awal; hilang setelah interaksi pertama dan tidak muncul lagi. */
export default function Hint() {
  const hasInteracted = useStore(s => s.hasInteracted);
  const isLoading = useStore(s => s.isLoading);
  return (
    <p className={styles.hint} data-show={!hasInteracted && !isLoading}>
      <span className={styles.fine}>Gulir untuk masuk</span>
      <span className={styles.coarse}>Geser untuk masuk</span>
    </p>
  );
}
