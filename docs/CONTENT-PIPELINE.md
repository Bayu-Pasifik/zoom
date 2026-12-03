# Pipeline Produksi Aset

Semua dibuat lokal dengan ComfyUI Desktop (API di `http://127.0.0.1:8188`). Model sudah terpasang di `D:/Comfy-Desktop/ComfyUI-Shared/models`.

## 1. Model dan pengaturan terbukti

| Tugas | Model | Catatan |
| --- | --- | --- |
| Gambar awal adegan | Z-Image Turbo (bf16) + encoder Qwen + VAE | Cepat, kualitas tinggi |
| Klip zoom | Wan 2.2 TI2V 5B (fp16) + UMT5 fp8 + VAE Wan 2.2 | Mode image-to-video lewat node `Wan22ImageToVideoLatent` |

Uji yang sudah berhasil: 832x480, 49 frame, 24 fps (±2 detik), 20 langkah, cfg 5, sampler `uni_pc`, scheduler `simple`, shift 8. Output MP4 ±766 KB. Node simpan: `CreateVideo` + `SaveVideo` (format `auto` memberi MP4 H.264).

Catatan: kualitas gerak baru diperiksa lewat satu frame. Langkah pertama produksi adalah menguji gerak zoom pada gambar nyata.

## 2. Prinsip rantai klip

1. Buat gambar `S1` (mata) dengan Z-Image Turbo.
2. Jalankan Wan i2v dengan `S1` sebagai `start_image` dan prompt "kamera bergerak maju masuk ke pupil". Hasil: klip `C1`.
3. Ambil frame terakhir `C1`, jadikan `S2`. Ulangi untuk `C2`, `C3`, dan seterusnya.
4. Klip terakhir `Cn` diarahkan agar berakhir pada tampilan yang menyerupai `S1`. Dua cara:
   - Wan i2v dengan prompt yang menuntun akhir ke mata; atau
   - Cara aman: buat klip terakhir sebagai transisi crossfade terbimbing, atau gunakan model first-last-frame bila tersedia.
5. Tinjau semua sambungan secara manual.

Aturan emas zoom lurus: titik fokus harus di tengah gambar di setiap `S`. Karena itu gambar awal dan prompt selalu menaruh target berikutnya (pupil, pintu, gerbang) di pusat.

## 3. Membersihkan frame sambungan

Frame terakhir video AI sering sedikit lembut atau berubah warna. Sebelum dipakai sebagai gambar awal berikutnya:

1. Ekstrak frame terakhir dengan ffmpeg (ffmpeg 9.0 sudah terpasang lewat WinGet).
2. Upscale ringan (model ESRGAN di ComfyUI) lalu skala kembali ke resolusi kerja.
3. Cocokkan warna dengan referensi adegan (color match terhadap `S1`).
4. Pakai hasilnya sebagai `start_image` klip berikutnya.

Catatan penting: frame pertama klip berikutnya tidak sama persis dengan frame yang dipakai sebagai input (model menggeser sedikit). Karena itu penyambungan memakai frame hasil bersih sebagai satu-satunya sumber kebenaran, dan frame terakhir klip sebelumnya dibuang saat penggabungan. Bila terlihat loncatan halus, tambahkan crossfade 3-4 frame di sambungan.

## 4. Perintah dasar

Ekstrak frame terakhir:

```powershell
ffmpeg -sseof -0.1 -i clip_01.mp4 -update 1 -frames:v 1 last_01.png
```

Ekstrak seluruh frame ke WebP:

```powershell
ffmpeg -i clip_01.mp4 -c:v libwebp -quality 75 scene-01/%04d.webp
```

Video all-intra (jalur cadangan):

```powershell
ffmpeg -i all.mp4 -c:v libx264 -g 1 -crf 22 -pix_fmt yuv420p all_intra.mp4
```

Pengiriman workflow ke ComfyUI: kirim JSON graf lewat `POST /prompt` dari PowerShell `Invoke-RestMethod`, lalu pantau `GET /history/{prompt_id}`. Graf yang sudah berhasil dijadikan templat di `pipeline/workflows/`.

## 5. Konvensi penamaan

```
pipeline/work/
  s01_eye.png            gambar awal adegan 1
  c01_eye_to_city.mp4    klip 1
  s02_city.png           frame bersih dari akhir c01
  c02_city_to_warehouse.mp4
  ...
public/frames/
  scene-01/0001.webp ...
```

Setiap klip menyimpan sidecar `.json` berisi prompt, seed, dan parameter agar bisa diulang.

## 6. Rencana kualitas

- Render 3-4 kandidat per klip dengan seed berbeda; pilih yang zoom-nya paling lurus dan sambungannya paling bersih.
- Resolusi: mulai 832x480 untuk iterasi cepat. Setelah rantai disetujui, render ulang final di 1280x704 (49-121 frame; 121 frame berat di VRAM 12 GB) atau upscale hasil 832x480.
- Frame rate: render 24 fps, kirim ke web pada 24 fps; interpolasi di klien (crossfade antar frame) memberi rasa lebih halus tanpa menambah ukuran.
- Gaya konsisten: satu "kitab gaya" (palet warna, lensa, pencahayaan, grain) dipakai di semua prompt; lihat [STORYBOARD.md](STORYBOARD.md).

## 7. Perkiraan waktu dan sumber daya

- Klip 832x480 / 49 frame: beberapa menit per kandidat pada GPU 12 GB (ukur saat uji pertama dan catat di [DECISIONS.md](DECISIONS.md)).
- 6 adegan x 3 kandidat ≈ 18 render. Anggarkan satu hari kerja pipeline.
- Ruang disk: ±1 MB per klip MP4; frame PNG mentah ±1 GB total. Tersedia ±384 GB di D:.

## 8. Pemeriksaan otomatis

Skrip `pipeline/check-seams.ps1` (dibuat nanti) menghitung selisih piksel antara frame terakhir klip N dan frame pertama klip N+1; ambang yang dilanggar ditandai untuk ditinjau manual.

## 9. Opsi jika Wan sulit dikendalikan

Jika zoom Wan terlalu tidak stabil, pakai pendekatan hibrida:

1. Z-Image Turbo menghasilkan gambar dalam gambar (misalnya "pupil yang berisi pemandangan kota").
2. Zoom dilakukan secara prosedural: skala kamera eksponensial pada gambar beresolusi tinggi, lalu crossfade ke gambar berikutnya pada saat gambar berikutnya memenuhi layar.
3. Wan hanya dipakai untuk menambah gerak mikro (awan, lampu, partikel) pada tiap adegan.

Hasilnya kurang "tertipu mata" tetapi sangat stabil dan murah ukuran.
