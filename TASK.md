# TASK — Zoom Tanpa Batas

Daftar tugas yang bisa dicentang. Rincian dan kriteria selesai tiap tugas ada di [docs/ROADMAP.md](docs/ROADMAP.md).

Legenda: `[ ]` belum, `[~]` sedang dikerjakan, `[x]` selesai, `[-]` dilewati (lihat DECISIONS.md). Ukuran: S < 1 jam, M beberapa jam, L sehari+.
Dependensi ditulis sebagai `← ID`.

Terakhir diperbarui: 2026-12-03 (v1.0.0 dirilis)

## Sekarang

- [~] T3.10 sisa: Lighthouse mobile >= 85 dan uji perangkat nyata (Safari iOS, Chrome Android, Firefox). Lihat docs/TESTING.md bagian 7.

Selain itu semua tugas v1 selesai atau sengaja dilewati (T0.3-T0.5, T3.7, T4.4).

## Fase 0 — Bukti konsep rantai

- [x] T0.1 Gambar adegan 1 (mata, pupil di tengah) (S)
- [x] T0.2 Klip zoom pertama dengan Wan 2.2 5B, 49 frame (M) ← T0.1
- [-] T0.3 Periksa gerak: zoom lurus, kota muncul di pupil (S) ← T0.2
- [-] T0.4 Ekstrak dan bersihkan frame terakhir jadi adegan 2 (M) ← T0.3
- [-] T0.5 Klip kedua dan uji sambungan dengan klip pertama (M) ← T0.4
- [x] T0.6 Putuskan Wan penuh atau hibrida, catat di DECISIONS.md (S) ← T0.5

Gerbang: T0.3 gagal (Wan tidak zoom lurus), hibrida dipilih di T0.6 (D10). T0.3-T0.5 dilewati. Lanjut ke Fase 1 dengan jalur hibrida.

## Fase 1 — Aset hibrida (D10)

- [x] T1.1 Simpan graf ComfyUI T2I dan I2V sebagai templat JSON (S) ← T0.2
- [x] T1.2 Skrip `pipeline/gen-scenes.ps1`: kirim graf T2I per adegan, simpan PNG dan sidecar (M) ← T1.1
- [x] T1.3 Tiga kandidat per adegan dan pemilihan (M) ← T1.2
- [x] T1.4 Render gambar 6 adegan terpilih (L) ← T0.6, T1.3
- [x] T1.5 Sambungan loop: adegan 6 menembus ke adegan 1 (M) ← T1.4
- [x] T1.6 Pencocokan warna antar adegan (M) ← T1.4
- [x] T1.7 `check-seams.mjs`: pemeriksa lonjakan selisih antar frame (M) ← T1.4
- [x] T1.8 Putuskan resolusi final dan render frame zoom prosedural (M) ← T1.5, T1.6
- [x] T1.9 Frame WebP di `public/frames/` dan `manifest.json` (M) ← T1.8
## Fase 2 — Aplikasi React

- [x] T2.1 Vite + React + TS, `base: './'`, ESLint (S)
- [x] T2.10 Aset sementara agar web jalan tanpa aset AI (S) ← T2.1
- [x] T2.2 Tipe dan hook `useManifest` (S) ← T2.1
- [x] T2.3 Engine `DepthController`: wheel, sentuhan, keyboard, lerp, inersia (M) ← T2.1
- [x] T2.4 Engine `FrameLoader`: muat progresif, jendela `ImageBitmap` (L) ← T2.2, T2.10
- [x] T2.5 Engine `CanvasRenderer`: draw, crossfade, DPR maks 2 (M) ← T2.2
- [x] T2.6 Komponen `<ZoomCanvas>` membungkus engine lewat ref (M) ← T2.3, T2.4, T2.5
- [x] T2.7 Loop dua arah dengan modulo (S) ← T2.6
- [x] T2.8 `<LoadingScreen>` dengan progres adegan 1 (S) ← T2.6
- [x] T2.9 Store ringan untuk `layer`, `isLoading`, `hasInteracted` (S) ← T2.1

## Fase 3 — UI dan poles

- [x] T3.1 `<DepthIndicator>` (S) ← T2.9
- [x] T3.2 `<LayerRail>` dengan lompat halus (M) ← T2.7, T2.9
- [x] T3.3 `<Hint>` hilang setelah interaksi pertama (S) ← T2.9
- [x] T3.4 `<StepButtons>` dan mode reduced motion (M) ← T2.7
- [x] T3.5 Deep link `#lapisan-N` (S) ← T2.7
- [x] T3.6 Grain film dan skala halus (S) ← T2.6
- [-] T3.7 Tombol suara dan ambient, mati default (M, opsional)
- [x] T3.8 SEO, Open Graph, favicon, judul (S)
- [x] T3.9 Optimasi ukuran: WebP/AVIF, kualitas, pemisahan paket (M) ← T1.9, T2.6
- [~] T3.10 Uji perangkat dan Lighthouse (M) ← T3.9, lihat [docs/TESTING.md](docs/TESTING.md)

## Fase 4 — Taruh di web

- [x] T4.1 Repo GitHub, Git LFS atau hosting aset terpisah (S)
- [x] T4.2 GitHub Actions: build lalu deploy ke Pages (S) ← T4.1
- [x] T4.3 Cache panjang untuk `frames/` (S) ← T4.2
- [-] T4.4 Domain kustom dan HTTPS (S, opsional) ← T4.2
- [x] T4.5 README publik, gambar sampul, rekaman layar (S) ← T3.10
- [x] T4.6 Tag rilis v1.0.0 (S) ← T4.5

## Pertanyaan terbuka (blokir bila belum dijawab)

- [x] Resolusi final: 960x540 (D11)
- [ ] Perlu versi portrait? (tidak blokir v1)
- [x] Gaya visual final: sinematik surealis (D5)
- [x] Audio di v1: tidak (D6, T3.7 dilewati)
- [ ] Nama dan domain publik (T4.4 dilewati; situs di https://bayu-pasifik.github.io/zoom/)

## Setelah v1

- [ ] Versi portrait
- [ ] Dunia tambahan atau cabang
- [ ] Unggah gambar sendiri sebagai adegan pertama




