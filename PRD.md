# PRD — Zoom Tanpa Batas

Versi: 0.1 (draft) · Tanggal: 2026-12-03 · Status: Siap dikerjakan

## 1. Ringkasan

Zoom Tanpa Batas adalah pengalaman web satu halaman: satu gambar yang bisa di-zoom terus-menerus. Di dalam mata ada kota, di dalam kota ada gudang, di dalam gudang ada dunia lain, dan seterusnya. Pengunjung tidak mengklik apa pun. Mereka cukup scroll, dan scroll mengendalikan kedalaman zoom.

Seluruh visual dibuat dari rangkaian video infinite zoom yang disambung. Video dibuat lokal dengan ComfyUI (Z-Image Turbo untuk gambar awal, Wan 2.2 TI2V 5B untuk video), lalu dipakai di web sebagai timeline yang dikendalikan scroll.

## 2. Latar belakang dan masalah

- Efek "zoom tanpa akhir" populer di media sosial, tetapi hampir selalu berupa video biasa yang diputar pasif. Penonton tidak bisa mengatur kecepatan, berhenti, atau mundur.
- Situs scrollytelling umumnya memakai paralaks atau animasi dekoratif, jarang yang memberi rasa "jatuh" ke dalam sebuah dunia secara kontinu.
- Pembuat memiliki GPU lokal (12 GB VRAM) dan pipeline ComfyUI yang sudah terbukti menghasilkan gambar dan video, sehingga biaya produksi aset mendekati nol.

## 3. Tujuan

1. Memberi pengunjung sensasi masuk terus ke dalam gambar tanpa putus, dikendalikan sepenuhnya oleh scroll (maju dan mundur).
2. Membuktikan bahwa rangkaian klip video AI dapat disambung mulus menjadi satu perjalanan yang terasa sebagai satu gambar.
3. Berjalan lancar di laptop dan ponsel kelas menengah, dengan ukuran muat awal yang kecil.
4. Dapat di-host statis (GitHub Pages), tanpa backend.

## 4. Bukan tujuan (v1)

- Tidak ada akun, komentar, atau fitur sosial.
- Tidak ada pembuatan gambar atau video secara real-time di peramban pengunjung.
- Tidak ada editor bagi pengunjung untuk membuat zoom sendiri (dicatat sebagai ide v2).
- Tidak ada audio interaktif kompleks; v1 cukup ambient opsional.

## 5. Pengguna sasaran

| Persona | Kebutuhan |
| --- | --- |
| Penikmat visual / seni digital | Pengalaman memukau yang bisa dibagikan |
| Desainer dan developer kreatif | Referensi teknik video yang dikendalikan scroll |
| Pembuat konten | Bahan rekam layar dan tautan untuk dibagikan |

## 6. Konsep pengalaman

Pengunjung membuka halaman dan melihat satu gambar: sebuah mata raksasa. Saat scroll turun, kamera masuk ke pupil, dan di pantulan pupil terlihat sebuah kota. Zoom berlanjut menembus jalanan kota, masuk ke pintu sebuah gudang, lalu di dalam gudang ada lukisan atau gerbang yang membuka ke dunia lain. Di dunia terakhir, sebuah mata muncul lagi di langit, sehingga perjalanan menyambung kembali ke awal (loop tanpa ujung).

Scroll ke atas memutar perjalanan mundur. Kecepatan scroll sama dengan kecepatan zoom.

Rincian adegan ada di [docs/STORYBOARD.md](docs/STORYBOARD.md).

## 7. Kebutuhan fungsional

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| F1 | Kedalaman zoom dipetakan ke posisi scroll; scroll maju = masuk, scroll mundur = keluar | Wajib |
| F2 | Perpindahan antar klip tidak terlihat (tanpa lompatan, kedipan, atau jeda buffering) | Wajib |
| F3 | Perjalanan loop: setelah adegan terakhir kembali ke adegan pertama tanpa putus | Wajib |
| F4 | Mendukung input roda mouse, trackpad, sentuhan, keyboard (panah, PageUp/PageDown, Spasi) | Wajib |
| F5 | Gerak diperhalus (inersia) agar tidak patah-patah saat scroll kasar | Wajib |
| F6 | Layar muat dengan progres; adegan 1 bisa dimainkan sebelum seluruh aset selesai diunduh | Wajib |
| F7 | Indikator kedalaman (misalnya "Lapisan 3: Gudang") dan penanda adegan | Sebaiknya |
| F8 | Mode `prefers-reduced-motion`: ganti zoom kontinu dengan transisi lembut antar adegan atau tombol langkah | Wajib |
| F9 | Tautan dalam (deep link) ke kedalaman tertentu, misalnya `#lapisan-3` | Sebaiknya |
| F10 | Tombol suara ambient, mati secara default | Boleh |
| F11 | Fallback jika WebCodecs/WebP tidak tersedia | Sebaiknya |

## 8. Kebutuhan non-fungsional

- Performa: 60 fps di laptop dengan GPU terintegrasi; minimal 30 fps di ponsel kelas menengah.
- Muat awal: konten bisa dilihat dan di-scroll dalam 3 detik pada koneksi 4G; total ukuran halaman awal di bawah 3 MB.
- Total aset: target di bawah 40 MB untuk seluruh perjalanan (dimuat progresif).
- Aksesibilitas: tombol langkah dengan keyboard, label ARIA untuk indikator, kontras teks sesuai WCAG AA, dukungan reduced motion.
- Kompatibilitas: Chrome, Edge, Safari, Firefox versi dua tahun terakhir; iOS Safari dan Chrome Android.
- Hosting statis; tanpa cookie atau pelacakan pihak ketiga.

## 9. Pendekatan teknis (ringkas)

1. Pipeline aset: Z-Image Turbo membuat gambar adegan 1. Wan 2.2 TI2V 5B membuat klip zoom-in dari gambar itu. Frame terakhir klip menjadi gambar awal klip berikutnya. Rantai diulang untuk semua adegan, dan klip terakhir diarahkan kembali ke tampilan adegan 1.
2. Pemutaran: klip digabung dan dipecah menjadi urutan frame (WebP/AVIF) atau satu video all-intra, digambar ke `<canvas>` sesuai indeks frame yang dihitung dari progres scroll.
3. Aplikasi: React + Vite + TypeScript untuk UI; engine pemutaran berupa TypeScript murni di luar React agar tidak ada render ulang per frame.
4. Kontrol: progres scroll dihaluskan dengan interpolasi, lalu dipetakan ke indeks frame global dengan pembungkus modulo untuk loop.

Detail ada di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) dan [docs/CONTENT-PIPELINE.md](docs/CONTENT-PIPELINE.md).

## 10. Metrik keberhasilan

| Metrik | Target |
| --- | --- |
| Frame rate rata-rata saat scroll | ≥ 55 fps desktop, ≥ 30 fps ponsel |
| Waktu sampai bisa scroll (4G) | ≤ 3 detik |
| Persentase pengunjung mencapai adegan 3 | ≥ 60% |
| Rata-rata durasi sesi | ≥ 90 detik |
| Jumlah lompatan visual terlihat pada sambungan klip | 0 (uji manual semua sambungan) |

Karena tanpa pelacakan pihak ketiga, metrik perilaku diukur lewat uji pengguna kecil atau analitik tanpa cookie yang dipilih kemudian.

## 11. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Kualitas turun dan warna bergeser di setiap sambungan karena frame terakhir dipakai ulang | Rantai terasa tidak konsisten | Frame terakhir di-upscale dan dibersihkan sebelum jadi gambar awal; prompt dan seed dikunci per tema; koreksi warna otomatis |
| Wan 5B sulit menjaga zoom lurus ke titik tertentu | Arah zoom melenceng | Prompt kamera eksplisit ("camera pushes forward into the pupil"), gambar awal dengan titik fokus di tengah, beberapa kandidat per klip lalu pilih terbaik |
| Resolusi 832x480 terlihat lembut di layar besar | Kualitas tampak murah | Upscale dengan model ESRGAN di ComfyUI atau render 1280x704; tambah grain film halus sebagai gaya |
| Scrub video lewat `currentTime` patah-patah | Pengalaman rusak | Pakai urutan frame di canvas atau video all-intra, bukan video H.264 biasa |
| Ukuran aset besar | Muat lambat | Muat progresif per adegan, WebP/AVIF, turunkan frame rate efektif lalu interpolasi di klien |
| Sambungan loop tidak mulus | Efek "tanpa batas" patah | Adegan terakhir dibuat sebagai klip khusus dengan gambar akhir = gambar awal; crossfade pendek 6-10 frame sebagai cadangan |
| VRAM 12 GB membatasi panjang klip | Klip pendek | Klip 49 frame (±2 detik) per segmen; banyak segmen disambung |

## 12. Cakupan rilis

**v1 (MVP):** 5 sampai 6 adegan, satu loop penuh, scroll + sentuhan + keyboard, indikator kedalaman, reduced motion, deploy GitHub Pages.

**v1.1:** Deep link, audio ambient, mode pratinjau kecepatan.

**v2 (ide):** Pengunjung mengunggah gambar sendiri untuk menjadi adegan pertama; peta kedalaman; tema dunia alternatif.

## 13. Kriteria penerimaan v1

- Menggulir dari awal sampai akhir lalu terus menggulir kembali ke awal tidak menampilkan satu pun lompatan visual.
- Menggulir mundur dari awal masuk ke akhir loop dengan mulus.
- Scroll cepat tidak membuat layar kosong atau hitam.
- Lulus uji di Chrome desktop, Safari iOS, dan Chrome Android.
- Skor Lighthouse performa ≥ 85 pada mobile.
- Mode reduced motion bekerja dan bisa dipakai penuh.

## 14. Pertanyaan terbuka

1. Resolusi akhir: 832x480 yang di-upscale, atau langsung 1280x704?
2. Orientasi: landscape saja, atau perlu versi portrait untuk ponsel (render terpisah)?
3. Gaya visual: fotorealistis sinematik, surealis lukisan, atau campuran?
4. Perlu audio ambient di v1?
5. Domain dan nama publik halaman.

Keputusan awal yang disarankan ada di [docs/DECISIONS.md](docs/DECISIONS.md).
