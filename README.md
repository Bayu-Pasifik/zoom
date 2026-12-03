# Zoom Tanpa Batas

Satu gambar yang bisa di-zoom terus. Di dalam mata ada kota, di dalam kota ada gudang, di dalam gudang ada dunia lain, dan di dunia itu ada sebuah mata yang membawa Anda kembali ke awal.

Gulir untuk masuk. Gulir ke atas untuk keluar. Tidak ada ujungnya.

## Cara kerja

Perjalanan dibuat dari rangkaian klip video infinite zoom yang disambung: frame terakhir tiap klip menjadi gambar awal klip berikutnya. Di web, klip-klip itu menjadi satu garis waktu frame yang digambar ke kanvas, dan posisi scroll menentukan frame mana yang tampil.

Aset dibuat secara lokal dengan ComfyUI (Z-Image Turbo untuk gambar, Wan 2.2 TI2V 5B untuk video).

## Stack

React 18, Vite, TypeScript, Canvas 2D. Hosting statis (GitHub Pages).

## Status

Tahap perencanaan. Lihat [PRD.md](PRD.md) dan [docs/ROADMAP.md](docs/ROADMAP.md).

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
| [docs/TESTING.md](docs/TESTING.md) | Rencana uji |
| [CLAUDE.md](CLAUDE.md) | Panduan agen |

## Menjalankan (setelah Fase 2)

```powershell
npm install
npm run dev
```

## Lisensi

Belum ditentukan. Periksa lisensi model (Z-Image Turbo, Wan 2.2) sebelum rilis komersial.
