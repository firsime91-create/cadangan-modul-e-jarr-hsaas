# cadangan-modul-e-jarr-hsaas

Video cadangan **e-JARR**, platform berpusat Jabatan Anestesiologi dan Rawatan Rapi HSAAS, sebagai kesinambungan e-RHU.

> Kandungan ini cadangan untuk perbincangan. Paparan dashboard dan TV ialah konsep, bukan data sebenar.

## Video

| Fail | Keterangan |
|---|---|
| `video/e-JARR-Kesinambungan-e-RHU-v2.mp4` | Versi terkini: intro dan logo rasmi, tagline "Safe Anaesthesia. Critical Care. Connected." (2 min 11 s) |
| `video/e-JARR-Kesinambungan-e-RHU.mp4` | Versi pertama, dengan logo konsep (2 min 8 s) |

## Susunan

- `src/build.js`: kandungan dan susun atur setiap babak
- `src/cues.js`: masa narasi; ubah jeda antara babak di sini
- `src/r.js`, `src/s.css`: animasi dan gaya
- `src/mix.py`: campuran suara, muzik dan bunyi intro
- `src/shot.js`, `src/render.sh`: tangkap bingkai dan hasilkan MP4
- `assets/`: intro rasmi, narasi dan muzik
- `docs/skrip-narasi.md`: skrip narasi

## Render semula

Perlu Node.js, Python 3 dengan numpy, ffmpeg dan fon Inter.

```bash
npm install
npx playwright install chromium
npm run render
```

Arahan ini menulis ganti fail v2. Beri nama lain dengan `bash src/render.sh ../video/nama-baharu.mp4` (laluan dikira dari `src/`).
