# CLAUDE.md — Zoom Tanpa Batas

Panduan untuk agen yang bekerja di repo ini.

## Apa ini

Halaman web satu kanvas: gambar yang bisa di-zoom tanpa batas (mata, kota, gudang, dunia lain), dibuat dari rangkaian klip video infinite zoom, kedalaman dikendalikan scroll. Detail: `PRD.md`.

## Dokumen

- `PRD.md` — kebutuhan produk dan kriteria penerimaan
- `docs/ARCHITECTURE.md` — teknik pemutaran, kontrol, memori
- `docs/CONTENT-PIPELINE.md` — pembuatan aset dengan ComfyUI
- `docs/STORYBOARD.md` — adegan dan prompt
- `docs/DESIGN.md` — UI
- `docs/DECISIONS.md` — keputusan dan alasannya
- `docs/ROADMAP.md` — tugas per fase
- `docs/TESTING.md` — rencana uji

## Lingkungan

- Windows 11, PowerShell utama; Bash tersedia.
- ComfyUI Desktop berjalan di `http://127.0.0.1:8188`. Model di `D:/Comfy-Desktop/ComfyUI-Shared/models`, output di `D:/Comfy-Desktop/ComfyUI-Shared/output`.
- Python tidak ada di PATH; pakai PowerShell untuk skrip pipeline.
- ffmpeg 9.0 terpasang lewat WinGet.
- GPU 12 GB VRAM: klip 832x480 / 49 frame aman; 1280x704 / 121 frame berat.

## Aturan kerja

1. Kerjakan sesuai urutan `docs/ROADMAP.md`; selesaikan Fase 0 sebelum menulis kode web.
2. Jangan memutar video lewat `video.currentTime`; pakai urutan frame di canvas (lihat D1).
3. Aset mentah (PNG, MP4 kandidat) tinggal di `pipeline/work/` dan tidak di-commit. Hanya frame final di `public/frames/` yang masuk repo (atau LFS).
4. Setiap klip menyimpan sidecar JSON dengan prompt, seed, dan parameter.
5. Titik fokus zoom selalu di tengah gambar.
6. Catat keputusan baru di `docs/DECISIONS.md`.
7. Stack web: React 18 + Vite + TypeScript. Jangan menambah dependensi tanpa alasan.
7a. Engine pemutaran (`src/engine/`) harus TypeScript murni tanpa React. Jangan simpan `depth` kontinu di state React; hanya nilai kasar (`layer`, `isLoading`) yang masuk store.
7b. Daftar tugas yang dicentang ada di `TASK.md` (ID T0.1 dst.); rincian dan kriteria selesai di `docs/ROADMAP.md`. Perbarui centang di `TASK.md` setiap tugas selesai.
8. Hormati `prefers-reduced-motion` di setiap fitur gerak baru.

## Perintah (setelah proyek diinisialisasi)

```powershell
npm install
npm run dev       # server pengembangan
npm run build     # build statis untuk Pages
```

## Definisi selesai

Lihat bagian "Kriteria penerimaan v1" di `PRD.md`.
