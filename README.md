# Zoom Tanpa Batas

![Zoom Tanpa Batas](docs/media/cover.jpg)

Satu gambar yang bisa di-zoom terus. Di dalam mata ada kota, di dalam kota ada gudang, di dalam gudang ada dunia lain, dan di dunia itu ada sebuah mata yang membawa Anda kembali ke awal.

Gulir untuk masuk. Gulir ke atas untuk keluar. Tidak ada ujungnya.

**Coba:** https://bayu-pasifik.github.io/zoom/

![Rekaman perjalanan](docs/media/demo.gif)

## Cara kerja

- **Aset:** enam gambar adegan dibuat lokal dengan Z-Image Turbo (ComfyUI). Zoom dirender secara prosedural (`pipeline/render-frames.mjs`): gambar diperbesar eksponensial dari pusat, dan adegan berikutnya muncul dari titik pusat itu hingga memenuhi layar. Adegan terakhir menembus kembali ke adegan pertama, jadi loop tanpa putus. Hasilnya 360 frame WebP (960x540, 7,8 MB). Alasan tidak memakai klip video AI ada di [docs/DECISIONS.md](docs/DECISIONS.md) (D10).
- **Web:** posisi gulir menjadi kedalaman virtual (`DepthController`) yang dihaluskan dengan lerp dan inersia. Kedalaman dipetakan ke indeks frame dengan modulo, dan frame digambar ke satu kanvas 2D (`CanvasRenderer`). `FrameLoader` menjaga jendela ±110 `ImageBitmap` di memori. Engine adalah TypeScript murni; React hanya untuk overlay UI.
- **Kontrol:** roda mouse, trackpad, seret/sentuh dengan inersia, keyboard (panah, PageUp/PageDown, Spasi, Home, End), titik lapisan di kanan, tautan langsung `#lapisan-0` sampai `#lapisan-4`.
- **Aksesibilitas:** `prefers-reduced-motion` mengganti zoom kontinu dengan langkah antar lapisan yang memudar, plus tombol Lapisan sebelumnya/berikutnya.

## Stack

React 18, Vite, TypeScript, Canvas 2D. Hosting statis di GitHub Pages. Tanpa backend, tanpa cookie, tanpa pelacakan.

## Menjalankan

```powershell
npm install
npm run dev        # server pengembangan
npm run build      # build statis ke dist/
npm test           # uji unit
npm run lint
```

Tanpa aset AI (gradien sementara): `npm run assets:placeholder`, lalu buka `/?placeholder`.

## Membuat ulang aset

Butuh ComfyUI di `http://127.0.0.1:8188` dengan Z-Image Turbo, Node.js, dan `npm install` di `pipeline/`.

```powershell
powershell -File pipeline/gen-scenes.ps1     # gambar adegan, 3 kandidat tiap adegan
# pilih kandidat di pipeline/chosen.json, salin ke pipeline/work/chosen/
node pipeline/color-match.mjs                # samakan warna antar adegan
node pipeline/render-frames.mjs              # zoom prosedural
node pipeline/check-seams.mjs                # periksa sambungan, termasuk loop
node pipeline/build-assets.mjs               # WebP ke public/frames dan manifest.json
```

## Dokumentasi

| Dokumen | Isi |
| --- | --- |
| [PRD.md](PRD.md) | Kebutuhan produk |
| [TASK.md](TASK.md) | Daftar tugas yang dicentang |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arsitektur web |
| [docs/CONTENT-PIPELINE.md](docs/CONTENT-PIPELINE.md) | Pembuatan aset |
| [docs/STORYBOARD.md](docs/STORYBOARD.md) | Adegan dan prompt |
| [docs/DESIGN.md](docs/DESIGN.md) | Desain UI |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Keputusan |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Tugas per fase |
| [docs/TESTING.md](docs/TESTING.md) | Rencana dan hasil uji |
| [CLAUDE.md](CLAUDE.md) | Panduan agen |

## Lisensi

Belum ditentukan. Periksa lisensi model Z-Image Turbo sebelum penggunaan komersial.
