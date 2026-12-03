import styles from './Grain.module.css';

/** Grain film statis. Mati otomatis di perangkat lambat (data-lowperf) dan bila dimatikan pengguna. */
export default function Grain({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return <div className={styles.grain} aria-hidden="true" />;
}
