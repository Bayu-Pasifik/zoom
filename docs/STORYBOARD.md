# Storyboard — Zoom Tanpa Batas

Setiap adegan adalah satu klip zoom ±2 detik (49 frame) yang berakhir pada tampilan adegan berikutnya. Titik fokus selalu di tengah layar.

## Kitab gaya (dipakai di semua prompt)

- Sinematik surealis, pencahayaan lembut dramatis, lensa makro ke lebar.
- Palet: biru petrol, oranye lampu kota, aksen krem hangat. Hindari warna jenuh berlebih (hasil uji Wan cenderung terlalu jenuh).
- Grain film halus, kedalaman bidang dangkal di adegan dalam.
- Tanpa teks, tanpa logo, tanpa wajah yang dikenali.

## Adegan

| # | Adegan | Isi awal | Zoom menuju | Prompt kamera |
| --- | --- | --- | --- | --- |
| 1 | Mata | Close-up mata manusia raksasa, iris hijau abu-abu | Pupil, di pantulan terlihat kota senja | camera slowly pushes forward into the pupil |
| 2 | Kota | Kota senja dari ketinggian, lampu menyala | Jalan sempit lalu satu gudang tua di ujung | smooth forward dolly through the city streets toward a distant warehouse |
| 3 | Jalan menuju gudang | Jalan basah, kabut, gedung tua | Pintu gudang besi yang sedikit terbuka | camera glides forward to the half-open steel warehouse door |
| 4 | Gudang | Interior gelap berdebu, berkas cahaya | Satu bingkai/gerbang bercahaya di ujung | slow push-in toward a glowing doorway at the far end |
| 5 | Gerbang | Gerbang cahaya, tepi bergetar | Menembus ke dunia lain | camera passes through the glowing portal |
| 6 | Dunia lain | Lanskap asing: pulau melayang, langit dua matahari | Mata raksasa muncul di langit, menjadi adegan 1 | camera rises and pushes toward a giant eye forming in the sky |

Adegan 6 berakhir di tampilan yang menyerupai adegan 1 sehingga loop tidak terputus.

## Indikator kedalaman (UI)

| Lapisan | Nama | Rentang adegan |
| --- | --- | --- |
| 0 | Mata | 1 |
| 1 | Kota | 2-3 |
| 2 | Gudang | 4 |
| 3 | Gerbang | 5 |
| 4 | Dunia lain | 6 |

Teks kecil di sudut: nama lapisan dan nomor kedalaman. Muncul 0,6 detik saat masuk lapisan, memudar setelah itu.

## Contoh prompt gambar awal (Z-Image Turbo)

Adegan 1:

```
Extreme macro photograph of a human eye, green-grey iris with fine fibers, dark pupil in the exact center of the frame, a tiny reflection of a dusk city skyline inside the pupil, cinematic lighting, shallow depth of field, subtle film grain, ultra detailed
```

## Contoh prompt klip (Wan 2.2 TI2V 5B)

Adegan 1 ke 2:

```
The camera slowly pushes forward straight into the pupil of the eye, the reflected city grows until it fills the whole frame, smooth continuous forward motion, cinematic, no cuts
```

Negative prompt dasar: `static, blurry, jitter, cut, text, watermark, deformed, extra limbs, low quality`

## Catatan arah kreatif

- Setiap adegan harus punya satu "pusat" yang jelas agar zoom terasa lurus.
- Detail kecil yang mengisyaratkan adegan berikutnya harus sudah terlihat di adegan sebelumnya (kota di pupil, gerbang cahaya di ujung gudang).
- Variasi tempo: adegan 3 dan 4 sedikit lebih tenang agar penonton bernapas sebelum gerbang.
- Opsi pengembangan: dunia kedua, ketiga, dst. untuk v2 (rantai lebih panjang atau cabang).
