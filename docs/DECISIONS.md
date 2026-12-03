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

## Hal yang masih perlu data

| Item | Cara memutuskan |
| --- | --- |
| Waktu render per klip di GPU lokal | Ukur pada klip pertama, catat di sini |
| Ukuran total aset sebenarnya | Hitung setelah ekstraksi frame |
| Perlu portrait? | Uji `cover` di ponsel setelah prototipe |
| WebP atau AVIF | Bandingkan ukuran dan kecepatan dekode di perangkat nyata |
