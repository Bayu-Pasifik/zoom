# Roadmap dan Daftar Tugas

Stack web: React 18 + Vite + TypeScript. Deploy statis ke web (GitHub Pages, atau Vercel/Netlify bila ingin domain sendiri).

Urutan disusun agar risiko terbesar (kualitas rantai klip) diuji lebih dulu. Fase 0-1 (aset) dan Fase 2 (web) bisa jalan paralel setelah Fase 0 lulus, karena web dapat dikembangkan dengan aset sementara.

Ukuran: S = kurang dari 1 jam, M = beberapa jam, L = sehari atau lebih.

## Fase 0 — Bukti konsep rantai (risiko terbesar)

| ID | Tugas | Ukuran | Selesai bila |
| --- | --- | --- | --- |
| T0.1 | Buat gambar adegan 1 (mata, pupil di tengah) dengan Z-Image Turbo | S | Gambar 832x480 tersimpan di `pipeline/work/s01_eye.png` |
| T0.2 | Render klip zoom pertama dengan Wan 2.2 5B (i2v, 49 frame) | M | MP4 `c01` ada, sidecar JSON tersimpan |
| T0.3 | Periksa gerak: zoom lurus ke pupil, kota muncul di dalamnya | S | Ekstrak 5 frame merata, titik fokus tetap di tengah |
| T0.4 | Ekstrak frame terakhir, bersihkan, jadikan adegan 2 | M | `s02_city.png` siap |
| T0.5 | Render klip kedua dan putar berurutan dengan klip pertama | M | Sambungan tanpa lompatan terlihat |
| T0.6 | Putuskan: Wan penuh atau hibrida (CONTENT-PIPELINE §9) | S | Keputusan tercatat di DECISIONS.md |

Gerbang: lanjut ke Fase 1 hanya jika T0.5 lulus atau hibrida dipilih.

## Fase 1 — Seluruh rantai aset

> Diperbarui 2026-12-03 (D10): jalur hibrida. Wan tidak dipakai untuk zoom. Zoom dibuat prosedural dari gambar Z-Image 1600x896 lewat pipeline/render-frames.mjs (sharp); adegan berikutnya muncul dari pusat adegan sekarang. T1.2-T1.9 dibaca sesuai TASK.md.

| ID | Tugas | Ukuran | Selesai bila |
| --- | --- | --- | --- |
| T1.1 | Simpan graf ComfyUI T2I dan I2V sebagai templat JSON di `pipeline/workflows/` | S | Dua file JSON bisa dikirim ke `/prompt` |
| T1.2 | Skrip `chain.ps1`: kirim graf, tunggu `/history`, simpan hasil, ambil frame terakhir | M | Satu perintah menghasilkan satu klip berikutnya |
| T1.3 | Dukungan beberapa kandidat per klip (seed berbeda) dan pemilihan | M | 3 kandidat per klip tersimpan, satu ditandai terpilih |
| T1.4 | Render adegan 1-6 | L | Enam klip terpilih |
| T1.5 | Klip penutup kembali ke adegan 1 (loop) | M | Sambungan 6 ke 1 mulus |
| T1.6 | Koreksi warna dan pembersihan frame sambungan | M | Tidak ada pergeseran warna antar adegan |
| T1.7 | `check-seams.ps1`: selisih piksel antar sambungan | M | Laporan ambang lulus/gagal |
| T1.8 | Upscale ke resolusi final (putuskan 832x480 vs 1280x704) | M | Frame final siap |
| T1.9 | Ekstrak frame ke WebP dan hasilkan `manifest.json` | M | `public/frames/scene-XX/` dan manifest valid |

## Fase 2 — Aplikasi React

| ID | Tugas | Ukuran | Selesai bila |
| --- | --- | --- | --- |
| T2.1 | Inisialisasi Vite + React + TypeScript, `base: './'`, ESLint | S | `npm run dev` dan `build` jalan |
| T2.2 | Tipe dan pemuat `manifest.json` (hook `useManifest`) | S | Daftar adegan tersedia di React |
| T2.3 | Engine non-React: `DepthController` (wheel, sentuhan, keyboard, lerp, inersia) | M | Nilai `depth` berubah halus, diuji unit |
| T2.4 | Engine: `FrameLoader` (muat progresif, jendela `ImageBitmap`, prioritas arah scroll) | L | Memori stabil, tidak ada layar kosong |
| T2.5 | Engine: `CanvasRenderer` (draw, crossfade antar frame, DPR maks 2) | M | 60 fps di laptop |
| T2.6 | Komponen `<ZoomCanvas>` yang membungkus engine lewat ref dan `useEffect` | M | Engine di luar siklus render React |
| T2.7 | Loop dua arah dengan modulo | S | Tidak ada lompatan di akhir/awal |
| T2.8 | Komponen `<LoadingScreen>` dengan progres adegan 1 | S | Bisa scroll setelah adegan 1 siap |
| T2.9 | Store ringan (Zustand atau `useSyncExternalStore`) untuk `depth`, `layer`, `isLoading` | S | Overlay UI membaca tanpa merender ulang kanvas |
| T2.10 | Skrip dev: aset sementara (gradien/nomor frame) supaya web bisa jalan sebelum aset final | S | Web berfungsi tanpa aset AI |

## Fase 3 — UI dan poles

| ID | Tugas | Ukuran | Selesai bila |
| --- | --- | --- | --- |
| T3.1 | `<DepthIndicator>`: nama lapisan dan nomor | S | Sesuai DESIGN.md §4 |
| T3.2 | `<LayerRail>`: titik vertikal, klik untuk lompat halus | M | Lompat tanpa patah |
| T3.3 | `<Hint>` "Gulir untuk masuk" hilang setelah interaksi pertama | S | Muncul sekali |
| T3.4 | `<StepButtons>` dan mode reduced motion | M | Dapat dipakai penuh dengan keyboard saja |
| T3.5 | Deep link `#lapisan-N` (sinkron hash) | S | Tautan membuka kedalaman tepat |
| T3.6 | Grain film dan skala halus | S | Dapat dimatikan |
| T3.7 | Tombol suara dan audio ambient (opsional) | M | Mati secara default |
| T3.8 | Meta SEO, Open Graph, favicon, judul | S | Pratinjau tautan benar |
| T3.9 | Optimasi: WebP/AVIF, kualitas, pemisahan paket | M | Total di bawah 40 MB, halaman awal di bawah 3 MB |
| T3.10 | Uji perangkat dan Lighthouse | M | Daftar di TESTING.md lulus |

## Fase 4 — Taruh di web

| ID | Tugas | Ukuran | Selesai bila |
| --- | --- | --- | --- |
| T4.1 | Repo GitHub, Git LFS atau hosting aset terpisah untuk frame | S | Aset tidak membuat repo membengkak |
| T4.2 | Workflow GitHub Actions: build lalu deploy ke Pages | S | Push ke `main` memperbarui situs |
| T4.3 | Header cache panjang untuk `frames/` (hash nama bila perlu) | S | Kunjungan kedua cepat |
| T4.4 | Domain kustom (opsional) dan HTTPS | S | Situs terbuka di domain final |
| T4.5 | README publik, gambar sampul, rekaman layar | S | Siap dibagikan |
| T4.6 | Tag rilis v1.0.0 | S | Tag terdorong |

## Setelah v1

- Versi portrait
- Dunia tambahan atau cabang
- Unggah gambar sendiri sebagai adegan pertama (v2)

