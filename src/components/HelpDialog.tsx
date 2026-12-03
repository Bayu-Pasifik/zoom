import { useEffect, useRef } from 'react';
import styles from './HelpDialog.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  grain: boolean;
  onGrain: (on: boolean) => void;
}

export default function HelpDialog({ open, onClose, grain, onGrain }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} onClick={e => { if (e.target === ref.current) onClose(); }} aria-labelledby="help-title">
      <h2 id="help-title" className={styles.h}>Zoom Tanpa Batas</h2>
      <p>Satu gambar yang bisa di-zoom terus. Di dalam mata ada kota, di dalam kota ada gudang, di dalam gudang ada dunia lain, dan di sana ada mata yang membawa Anda kembali ke awal.</p>
      <ul className={styles.list}>
        <li><strong>Gulir / seret</strong> untuk masuk, arah sebaliknya untuk keluar.</li>
        <li><strong>Keyboard:</strong> panah, PageUp/PageDown, Spasi, Home, End.</li>
        <li><strong>Titik di kanan</strong> melompat ke lapisan tertentu.</li>
      </ul>
      <label className={styles.check}>
        <input type="checkbox" checked={grain} onChange={e => onGrain(e.target.checked)} /> Grain film
      </label>
      <p className={styles.credit}>Gambar dibuat secara lokal dengan Z-Image Turbo (ComfyUI). Zoom dirender prosedural.</p>
      <button type="button" className={styles.close} onClick={onClose} autoFocus>Tutup</button>
    </dialog>
  );
}
