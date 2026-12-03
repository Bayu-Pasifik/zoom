import { useStore } from '../store';
import styles from './Header.module.css';

export default function Header({ onHelp }: { onHelp: () => void }) {
  const buffering = useStore(s => s.isBuffering);
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Zoom Tanpa Batas</h1>
      <div className={styles.right}>
        <span className={styles.buffer} data-show={buffering} aria-hidden="true">memuat</span>
        <button type="button" className={styles.help} onClick={onHelp} aria-label="Bantuan dan kredit">?</button>
      </div>
    </header>
  );
}
