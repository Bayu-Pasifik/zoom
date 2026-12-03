# Catatan Keputusan

Format: konteks, keputusan, alasan. Perbarui bila keputusan berubah.

## D1 — Pemutaran: urutan frame di canvas, bukan `video.currentTime`

Keputusan: jalur utama memakai urutan frame WebP yang digambar ke canvas; video all-intra sebagai cadangan.
Alasan: seek video H.264 biasa tidak andal untuk scrub dua arah, terutama di Safari. Frame terpisah memberi seek instan.

## D2 — Kontrol: kedalaman virtual, bukan tinggi halaman

Keputusan: tangkap `wheel` dan sentuhan, simpan `depth` virtual dengan lerp.
Alasan: loop tanpa ujung membutuhkan modulo; tinggi halaman terbatas dan scrollbar menyesatkan.

## D3 — Resolusi awal 832x480, final ditentukan setelah uji

Keputusan: iterasi di 832x480 (sudah terbukti jalan di 12 GB VRAM), putuskan 1280x704 atau upscale setelah rantai disetujui.
Alasan: iterasi cepat lebih penting di awal; ukuran aset dan waktu render naik tajam di resolusi tinggi.

## D4 — Orientasi: landscape dulu

Keputusan: v1 landscape; portrait hanya jika waktu cukup (render terpisah dengan komposisi berpusat).
Alasan: memotong landscape ke portrait masih aman karena fokus di tengah, jadi tidak memblokir rilis.

## D5 — Gaya: sinematik surealis

Keputusan: satu kitab gaya (lihat [STORYBOARD.md](STORYBOARD.md)).
Alasan: konsistensi antar klip lebih penting daripada keragaman gaya; membantu menyamarkan sambungan.

## D6 — Audio: di luar v1

Keputusan: ambient opsional masuk v1.1.
Alasan: tidak memengaruhi inti pengalaman, menambah risiko autoplay dan ukuran.

## D7 — Hosting statis di GitHub Pages

Keputusan: Vite `base: './'` + GitHub Actions seperti proyek motion-lab.
Alasan: pola sudah dipakai dan terbukti; tanpa biaya.

## D8 — Web dengan React + Vite + TypeScript, engine di luar React

Keputusan: shell UI memakai React; engine pemutaran (input, pemuatan frame, render canvas) berupa kelas TypeScript murni yang dipasang lewat ref.
Alasan: pengguna ingin proyek web berbasis React. Nilai kedalaman berubah per frame, jadi harus berada di luar state React agar tidak ada render ulang 60 kali per detik. React tetap cocok untuk overlay, dialog, dan layar muat.

## D9 — Deploy ke web: GitHub Pages dulu

Keputusan: GitHub Pages lewat Actions. Vercel atau Netlify hanya jika butuh domain dan header cache kustom.
Alasan: gratis, sudah dipakai di proyek motion-lab. Aset frame yang besar mungkin perlu Git LFS atau hosting statis terpisah.

## D10 — Jalur aset hibrida, bukan rantai Wan penuh (2026-12-03)

Keputusan: zoom dibuat prosedural (skala kamera eksponensial pada gambar Z-Image beresolusi tinggi, crossfade ke gambar adegan berikutnya saat memenuhi layar). Wan 2.2 5B hanya opsional untuk gerak mikro.
Alasan: uji T0.3 pada 4 kandidat menunjukkan Wan 5B tidak mau zoom lurus. Hibrida stabil, titik fokus pasti di tengah, dan ukuran aset kecil.
Dampak: T0.3-T0.5 dilewati. Rantai frame terakhir ke gambar awal (T0.4-T0.5) tidak dipakai. Tugas Fase 1 perlu disesuaikan: gambar 'dalam gambar' per adegan, renderer zoom prosedural.

## D11 — Resolusi final 960x540, 60 frame per adegan (2026-12-03)

Keputusan: frame final 960x540 WebP kualitas 72, 60 frame per adegan (6 adegan = 360 frame, 7,8 MB). Sumber gambar 1600x896 sehingga tidak ada upscale.
Alasan: jauh di bawah anggaran 40 MB; bitmap 960x540 (±2 MB) membuat jendela memori ±100 frame sekitar 200 MB, aman untuk ponsel kelas menengah. 1280x720 menambah memori 1,8x tanpa selisih terlihat pada zoom prosedural.
Pertanyaan terbuka terjawab: resolusi final, orientasi landscape (D4), gaya sinematik surealis (D5).

## D12 — Deep link memakai nomor indikator (0-based) (2026-12-03)

Keputusan: #lapisan-N memakai nomor yang sama dengan indikator UI (00 Mata ... 04 Dunia lain); #lapisan-3 = Gerbang. PRD F9 menyebut #lapisan-3 sebagai Gudang (penomoran 1-based); DESIGN dan indikator 0-based yang dipakai.
Audio ambient (T3.7) dilewati di v1 sesuai D6; tombol suara tidak ada di Header.

## D13 — Hanya WebP, tanpa AVIF (2026-12-03)

Keputusan: v1 memakai WebP kualitas 72. AVIF tidak dipakai. Paket dipisah (react terpisah dari aplikasi).
Ukuran terukur: total frame 7,8 MB; muat awal ±1,6 MB (JS 163 KB, font latin ±50 KB, adegan 1 ±1,3 MB); semuanya di bawah anggaran (40 MB / 3 MB).
Alasan: anggaran sudah longgar, WebP didukung semua peramban sasaran, AVIF menambah biaya dekode di ponsel.

## D14 — Tanpa Git LFS, frame langsung di repo (2026-12-03)

Keputusan: public/frames (7,8 MB, 360 berkas) di-commit biasa; repo 7,9 MB. Git LFS tidak dipakai.
Alasan: jauh di bawah batas repo, dan LFS mempersulit GitHub Pages dan clone.

## Hal yang masih perlu data

| Item | Cara memutuskan |
| --- | --- |
| Waktu render per klip di GPU lokal | Terukur: ±60 detik per kandidat 832x480 / 49 frame (T0.2) |
| Ukuran total aset sebenarnya | Terukur: 7,8 MB (T1.9) |
| Perlu portrait? | Uji `cover` di ponsel setelah prototipe |
| WebP atau AVIF | Bandingkan ukuran dan kecepatan dekode di perangkat nyata |

## Temuan T0.3 — Wan 5B tidak melakukan zoom lurus (2026-12-03)

Uji 4 kandidat i2v dari mata (prompt dasar seed 201; prompt zoom tegas seed 301-303). Hasil: mata hanya bergoyang kecil, tidak membesar, kota di pupil tidak tumbuh. Seed 301 membuat mata meleleh dan berakhir kabur. T0.3 belum lulus. Opsi: coba prompt/LoRA lain, atau pilih hibrida (CONTENT-PIPELINE §9) di T0.6.


