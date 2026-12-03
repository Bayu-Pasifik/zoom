# Rencana Pengujian

## 1. Aset

| Uji | Cara | Lulus bila |
| --- | --- | --- |
| Sambungan klip | Putar frame terakhir klip N dan pertama klip N+1 berurutan; hitung selisih piksel | Tidak ada lompatan terlihat; selisih di bawah ambang yang ditetapkan |
| Zoom lurus | Tinjau manual: titik fokus tetap di tengah | Titik fokus bergeser kurang dari 5% lebar layar |
| Loop | Putar sambungan adegan 6 ke adegan 1 | Tidak terlihat di mana loop berakhir |
| Konsistensi warna | Bandingkan histogram antar adegan | Tidak ada perubahan warna mendadak |
| Ukuran | Jumlahkan seluruh `public/frames` | Di bawah 40 MB |

## 2. Fungsional

- Scroll maju dari awal sampai akhir, lalu terus: loop tanpa putus.
- Scroll mundur dari awal: masuk ke akhir loop.
- Scroll sangat cepat: tidak ada layar kosong; frame terdekat ditampilkan.
- Berhenti di tengah: gambar diam, tidak bergerak sendiri.
- Keyboard: panah, PageUp/PageDown, Spasi, Home/End.
- Sentuhan: seret, inersia, dua jari tidak merusak.
- Deep link `#lapisan-3` membuka kedalaman yang benar.
- Ubah ukuran jendela dan rotasi ponsel tidak merusak kanvas.

## 3. Performa

- Chrome Performance: frame time rata-rata di bawah 16 ms saat scroll.
- Memori: tidak tumbuh tanpa batas setelah tiga putaran loop (jendela `ImageBitmap` bekerja).
- Jaringan: throttle Fast 4G, adegan 1 bisa digulir dalam 3 detik.
- Lighthouse mobile ≥ 85.

## 4. Aksesibilitas

- Reduced motion bekerja dan penuh fungsi.
- Navigasi hanya dengan keyboard.
- Pembaca layar mengumumkan nama lapisan.
- Kontras teks lulus AA.

## 5. Peramban dan perangkat

Chrome desktop, Edge, Firefox, Safari macOS, Safari iOS, Chrome Android. Tambah satu ponsel kelas menengah sebagai tolok ukur performa.

## 6. Otomatis

- Skrip pemeriksa sambungan (`pipeline/check-seams.ps1`) di CI lokal sebelum ekstraksi frame.
- Playwright: muat halaman, simulasikan wheel, tangkap layar di beberapa kedalaman, pastikan kanvas tidak hitam.

## 7. Hasil uji (2026-12-03, Chromium via Playwright, build produksi)

| Uji | Hasil | Status |
| --- | --- | --- |
| Unit (`npm test`) | 16 uji lulus: DepthController, FrameLoader, hash lapisan | Lulus |
| Seam otomatis (`node pipeline/check-seams.mjs`) | median selisih 7,6; maks 12,5; semua sambungan termasuk 6 -> 1 di bawah batas 22,8 | Lulus |
| Loop maju 1 putaran lalu mundur | Lapisan berurutan benar dua arah, kecerahan kanvas minimum 49/255 (tidak pernah hitam) | Lulus |
| Scroll sangat cepat dengan throttle 9 Mbps / 165 ms | kecerahan minimum 44/255, tidak ada layar kosong | Lulus |
| Waktu sampai bisa digulir, 9 Mbps / 165 ms | 1,2 detik (target 3 detik). Sebelum perbaikan 14 detik pada 1,6 Mbps karena menunggu 60 frame; kini cukup 12 frame | Lulus |
| Frame time scroll terus-menerus | median 5,6 ms, p95 5,9 ms, 0 frame di atas 50 ms (headless, GPU laptop) | Lulus |
| Memori JS setelah 3 putaran | stabil 6 MB (ImageBitmap tidak terhitung; jendela dibatasi ±110 frame) | Lulus sebagian |
| Keyboard, rail, deep link, dialog, reduced motion | PageDown, panah, tombol langkah, klik rail, #lapisan-3, Esc menutup dialog, emulasi `prefers-reduced-motion` | Lulus |
| Ukuran | total frame 7,8 MB, muat awal ±1,6 MB | Lulus |
| Lighthouse mobile >= 85 | Belum dijalankan (alat tidak bisa dijalankan dari sesi agen) | Belum |
| Safari iOS, Chrome Android, Firefox, Safari macOS | Belum diuji di perangkat nyata | Belum |
| Memori ImageBitmap di ponsel nyata | Belum diukur | Belum |

Menjalankan Lighthouse sendiri: `npm run build`, `npm run preview`, lalu Lighthouse di Chrome DevTools (mode Mobile) pada `http://localhost:4173`.
