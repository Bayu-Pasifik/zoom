# Desain UI — Zoom Tanpa Batas

Prinsip: gambar adalah antarmuka. UI sekecil mungkin dan tidak menutupi zoom. Pengunjung hanya perlu satu gerakan: scroll.

## 1. Struktur layar

```
+------------------------------------------------------------+
| ZOOM TANPA BATAS                              [suara] [?]  |
|                                                         •  |
|                                                         •  |
|                  (kanvas penuh layar)                   ◉  |  <- LayerRail
|                                                         •  |
|                                                         •  |
|                                                            |
| 03 / GERBANG                                               |  <- DepthIndicator
|                    Gulir untuk masuk                       |  <- Hint
+------------------------------------------------------------+
```

- Kanvas menempati seluruh viewport (`100dvh`), latar hitam.
- Semua UI berupa overlay `position: fixed` dengan `pointer-events: none`, kecuali elemen yang bisa diklik.
- UI tidak pernah menutupi titik tengah layar (titik fokus zoom).

## 2. Komponen React

| Komponen | Tugas | Catatan |
| --- | --- | --- |
| `<App>` | Menyusun semua komponen, membaca manifest | |
| `<ZoomCanvas>` | Menyimpan elemen `<canvas>`, memasang engine lewat ref | Tidak merender ulang saat `depth` berubah |
| `<LoadingScreen>` | Progres pemuatan adegan 1 | Hilang dengan fade |
| `<Header>` | Judul kecil, tombol suara dan bantuan | |
| `<DepthIndicator>` | Nomor dan nama lapisan | `aria-live="polite"` |
| `<LayerRail>` | Titik vertikal per lapisan, klik untuk lompat | Tombol nyata, bisa difokus |
| `<Hint>` | "Gulir untuk masuk" | Hilang setelah interaksi pertama |
| `<StepButtons>` | Lapisan sebelumnya/berikutnya | Tampil di mode reduced motion dan saat fokus keyboard |
| `<HelpDialog>` | Penjelasan singkat dan kredit | Elemen `<dialog>`, tutup dengan Esc |
| `<Grain>` | Lapisan grain film statis | Dapat dimatikan |

Aturan: komponen UI hanya membaca nilai kasar dari store (`layer`, `isLoading`, `hasInteracted`). Nilai `depth` kontinu dikelola engine dan digambar langsung ke kanvas, tidak lewat state React, supaya tidak ada render ulang per frame.

## 3. Alur pengguna

1. Halaman terbuka: layar muat singkat, adegan 1 (mata) tampil, hint muncul.
2. Scroll pertama: hint memudar, zoom dimulai.
3. Setiap masuk lapisan baru: judul lapisan muncul 1,5 detik, titik di LayerRail menyala.
4. Scroll terus tanpa batas: loop kembali ke mata.
5. Scroll ke atas: perjalanan mundur.
6. Klik titik di rail: lompat halus ke lapisan itu (kedalaman bergerak cepat tapi kontinu, bukan potong).

## 4. Konten teks

| Lapisan | Label | Subjudul (opsional) |
| --- | --- | --- |
| 0 | Mata | "Mulai dari sini." |
| 1 | Kota | "Di dalam mata." |
| 2 | Gudang | "Di dalam kota." |
| 3 | Gerbang | "Di dalam gudang." |
| 4 | Dunia lain | "Di dalam gerbang." |

Format indikator: `03 / GERBANG`. Teks pendek, huruf kapital, letter-spacing 0,12em.

## 5. Tipografi

- UI: sans geometris (Space Grotesk atau Inter), ukuran 12-14 px untuk label, 16 px untuk hint.
- Judul lapisan: serif tipis (misalnya Fraunces atau Cormorant), 28-40 px, hanya muncul sesaat.
- Muat font lewat paket `@fontsource` (tanpa permintaan ke pihak ketiga), `font-display: swap`.
- Teks di atas gradien gelap lembut agar terbaca di semua frame.

## 6. Warna

| Token | Nilai | Fungsi |
| --- | --- | --- |
| `--bg` | `#05070a` | Latar |
| `--fg` | `#e8e6df` | Teks |
| `--muted` | `#8b9097` | Teks sekunder |
| `--accent` | `#f2a65a` | Titik aktif, fokus |
| `--scrim` | `rgba(5,7,10,.55)` | Gradien di belakang teks |

Aksen oranye selaras dengan lampu kota di adegan.

## 7. Gerak UI

- Hanya `opacity` dan `transform`, durasi 300-600 ms, easing `cubic-bezier(.2,.7,.2,1)`.
- Judul lapisan: fade-in naik 8 px, tahan 1,2 detik, fade-out.
- Titik rail aktif membesar 1,0 menjadi 1,4 dengan cincin aksen.
- Reduced motion: transisi UI jadi perubahan opasitas instan; zoom kontinu diganti crossfade antar frame kunci lewat `StepButtons`.

## 8. Responsif

| Layar | Perilaku |
| --- | --- |
| Desktop landscape | Kanvas `cover`, rail di kanan, indikator kiri bawah |
| Tablet | Sama, rail lebih besar untuk sentuhan |
| Ponsel portrait | Kanvas `cover` (fokus di tengah aman), rail jadi horizontal di bawah, hint "Geser untuk masuk" |
| Ponsel landscape | Seperti desktop, UI diperkecil |

- Pakai `100dvh` dan `env(safe-area-inset-*)` untuk iOS.
- Cegah gestur tarik-untuk-muat-ulang dan scroll halaman dengan `overscroll-behavior: none` dan `touch-action: none` pada kanvas.

## 9. Status khusus

| Status | Tampilan |
| --- | --- |
| Memuat | Garis progres tipis di tengah, teks "Membuka mata..." |
| Frame belum siap saat scroll cepat | Tampilkan frame terdekat; indikator kecil "memuat" di sudut |
| Gagal muat aset | Pesan singkat dan tombol "Coba lagi" |
| Browser tidak mendukung canvas/WebP | Fallback gambar statis adegan 1 dan pesan |
| WebGL/Canvas lambat | Kurangi DPR dan matikan grain otomatis |

## 10. Aksesibilitas

- Kanvas `role="img"` dengan `aria-label` yang berubah per lapisan.
- `DepthIndicator` memakai `aria-live="polite"`.
- Semua kontrol dapat dijangkau keyboard, fokus terlihat (cincin aksen 2 px).
- Kontras teks minimal 4,5:1 di atas scrim.
- Tidak ada kilatan lebih dari tiga kali per detik, terutama di adegan gerbang cahaya.
- Reduced motion dihormati penuh.

## 11. Gaya kode UI

- CSS Modules atau Tailwind; pilih satu (rekomendasi: CSS Modules + variabel CSS, tanpa dependensi tambahan).
- Satu berkas token `src/styles/tokens.css`.
- Ikon: SVG inline kecil, tanpa pustaka ikon besar.
