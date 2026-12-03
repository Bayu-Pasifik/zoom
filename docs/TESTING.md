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
