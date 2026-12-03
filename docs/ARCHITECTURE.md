# Arsitektur — Zoom Tanpa Batas

## 1. Gambaran

```
[ComfyUI lokal]                [Build]                     [Peramban]
Z-Image Turbo  -> gambar 1
Wan 2.2 5B     -> klip 1..N -> concat + upscale -> frame   -> loader progresif
(rantai frame)                  WebP/AVIF + manifest.json     -> canvas renderer
                                                              -> scroll controller
```

Tidak ada backend. Semua aset statis di `public/frames/` dan dilayani GitHub Pages.

## 2. Teknologi

- React 18 + Vite + TypeScript untuk shell UI (overlay, indikator, layar muat, dialog).
- Engine pemutaran ditulis sebagai kelas TypeScript murni di luar React (`DepthController`, `FrameLoader`, `CanvasRenderer`). React hanya memasangnya lewat ref dan `useEffect`. Alasan: nilai `depth` berubah per frame, dan menaruhnya di state React akan memicu render ulang 60 kali per detik.
- State kasar untuk UI (`layer`, `isLoading`, `hasInteracted`) lewat store ringan (Zustand, atau `useSyncExternalStore`). Engine menerbitkan nilai ini hanya saat berubah.
- Rendering: Canvas 2D (`drawImage` dari `ImageBitmap`). WebGL hanya jika dibutuhkan untuk crossfade atau grain.
- Smooth scroll: implementasi sendiri berbasis `requestAnimationFrame` dengan lerp (tidak memakai scroll halaman asli).
- Opsional: GSAP hanya untuk animasi overlay UI, bukan untuk video.
- Styling: CSS Modules + variabel CSS (lihat [DESIGN.md](DESIGN.md)).

## 3. Memutar video lewat scroll

Memutar-ulang `video.currentTime` pada MP4 H.264 biasa tidak andal: seek ke frame non-keyframe mahal, hasilnya patah-patah, dan Safari lebih buruk. Dua pendekatan yang dipakai:

### Jalur A (utama): urutan frame ke canvas

- Setiap klip diekstrak menjadi frame (24 fps, atau lebih rendah lalu diinterpolasi).
- Frame disimpan sebagai WebP (fallback JPEG) pada kualitas 70-80.
- Perkiraan ukuran: 832x480 WebP ±35-60 KB; 6 klip x 49 frame ≈ 294 frame ≈ 10-18 MB. Upscale 1280x704 ≈ 25-40 MB.
- Browser memuat sebagai `ImageBitmap` lewat `createImageBitmap`, disimpan di jendela memori (lihat §5).

Kelebihan: seek instan, mundur sama mudah dengan maju, kompatibel luas.
Kekurangan: ukuran lebih besar dari video, banyak permintaan HTTP (diatasi dengan sprite atau paket per adegan).

### Jalur B (cadangan): video all-intra

- Encode MP4/WebM dengan setiap frame sebagai keyframe (`-g 1`), sehingga `currentTime` seek murah.
- Ukuran lebih kecil dari frame terpisah pada bitrate sama, tetapi perilaku seek tetap bervariasi antar browser.
- Dipakai jika Jalur A terlalu berat untuk koneksi.

### Jalur C (opsional): WebCodecs

- `VideoDecoder` mendekode segmen GOP pendek on-demand; paling hemat byte tetapi paling rumit dan dukungan Safari terbatas. Hanya dipertimbangkan setelah v1.

## 4. Pemetaan scroll ke frame

```
totalFrames = jumlahSemuaFrame           // satu putaran loop
scrollRange = totalFrames * pxPerFrame   // misal 14 px per frame
```

- Halaman memiliki elemen "spacer" tinggi, atau menangkap `wheel`/`touch` langsung dan menyimpan `depth` virtual (lebih fleksibel untuk loop tanpa ujung).
- Rekomendasi: kontrol virtual. Event `wheel` dan sentuhan menambah `targetDepth`; render loop menghitung `depth += (targetDepth - depth) * 0.12` (lerp).
- Indeks frame: `frame = floor(mod(depth, totalFrames))`. Modulo membuat loop mulus di kedua arah.
- Pecahan `depth - floor(depth)` dipakai untuk crossfade antar dua frame bertetangga agar gerak lebih halus saat lambat.
- Batas kecepatan maksimum frame per detik agar scroll kasar tidak melompati banyak frame sekaligus.

## 5. Manajemen memori dan pemuatan

- `manifest.json` berisi daftar adegan: nama, jumlah frame, path pola, ukuran, dimensi, titik fokus zoom.
- Muat adegan 1 dan 2 lebih dulu; adegan berikutnya dimuat di latar belakang berdasarkan jarak ke posisi sekarang.
- Jendela memori: pertahankan ±120 frame di sekitar posisi aktif sebagai `ImageBitmap`; sisanya dilepas (`bitmap.close()`).
- Prioritas muat: arah scroll terakhir didahulukan.
- Saat frame belum siap, tampilkan frame terdekat yang sudah ada (tidak pernah layar kosong).
- Layar muat hanya menunggu adegan 1 (±49 frame), bukan seluruh perjalanan.

## 6. Kesinambungan visual

- Sambungan antar klip dijamin di tahap produksi (frame akhir klip N = frame awal klip N+1, lihat pipeline).
- Di klien, frame duplikat pada sambungan dibuang (frame terakhir klip N dilewati karena identik dengan frame pertama klip N+1).
- Tambahan opsional di klien: skala sangat halus (1.00 -> 1.03) pada kanvas selama scroll untuk menutupi jitter, dan grain film statis agar perbedaan tekstur antar klip tersamarkan.

## 7. Struktur proyek yang disarankan

```
zoom-tanpa-batas/
  PRD.md
  README.md
  CLAUDE.md
  docs/
    ARCHITECTURE.md
    CONTENT-PIPELINE.md
    STORYBOARD.md
    DESIGN.md
    DECISIONS.md
    ROADMAP.md
    TESTING.md
  pipeline/                 # skrip produksi aset (PowerShell + JSON workflow ComfyUI)
    workflows/
      zimage_turbo_t2i.json
      wan22_ti2v_5b_i2v.json
    chain.ps1               # menjalankan rantai klip
    extract-frames.ps1
    manifest.ps1
  src/
    main.tsx
    App.tsx
    engine/                 # TypeScript murni, tanpa React
      DepthController.ts    # input -> depth virtual, lerp, inersia
      FrameLoader.ts        # pemuatan progresif, jendela ImageBitmap
      CanvasRenderer.ts     # draw, crossfade, DPR
      index.ts              # merakit engine dan menerbitkan event
    components/
      ZoomCanvas.tsx
      LoadingScreen.tsx
      Header.tsx
      DepthIndicator.tsx
      LayerRail.tsx
      Hint.tsx
      StepButtons.tsx
      HelpDialog.tsx
      Grain.tsx
    hooks/
      useManifest.ts
      useReducedMotion.ts
      useHashLayer.ts       # sinkron #lapisan-N
    store.ts                # state kasar untuk UI
    styles/
      tokens.css
  public/
    frames/scene-01/0001.webp ...
    manifest.json
  index.html
  vite.config.ts
```

## 8. Penanganan input

| Input | Perilaku |
| --- | --- |
| Roda mouse / trackpad | `targetDepth += deltaY * k`, di-clamp kecepatan |
| Sentuhan | Seret vertikal dengan inersia saat dilepas |
| Keyboard | Panah/PageUp/PageDown/Spasi: lompat satu langkah halus; Home/End ke awal adegan |
| Reduced motion | Tombol "Lapisan berikutnya/sebelumnya" memicu transisi crossfade pendek |

Pencegahan: `preventDefault` hanya pada kanvas untuk wheel/touch (dengan `passive: false`), agar scroll halaman asli tidak bentrok.

## 9. Performa

- Hanya satu kanvas dengan `desynchronized: true` bila didukung; ukuran kanvas mengikuti `devicePixelRatio` dibatasi maksimum 2.
- Render hanya saat `depth` berubah atau saat animasi lerp belum konvergen.
- Dekode gambar di luar thread utama (`createImageBitmap`).
- Kompres: WebP kualitas 75, atau AVIF untuk browser yang mendukung (deteksi saat runtime).
- Semua rekayasa menunjuk satu anggaran: 16 ms per frame.

## 10. Aksesibilitas

- Kanvas diberi `role="img"` dan `aria-label` yang diperbarui per adegan.
- Region `aria-live="polite"` mengumumkan nama lapisan saat berpindah.
- `prefers-reduced-motion`: lerp dimatikan, zoom kontinu diganti transisi crossfade antar frame kunci adegan.
- Fokus keyboard terlihat jelas pada tombol langkah.

## 11. Pengujian

Lihat [TESTING.md](TESTING.md). Intinya: uji sambungan setiap klip secara manual dan otomatis (selisih piksel antar frame sambungan), uji kinerja di perangkat nyata, dan uji loop dua arah.

## 12. Deployment

- Build statis Vite dengan `base: './'`, deploy ke GitHub Pages lewat GitHub Actions (pola yang sama dengan proyek motion-lab).
- Aset frame besar: pertimbangkan Git LFS atau menaruhnya di rilis/CDN statis bila melewati batas repo.
