# Latih Tubi Sejarah SPM

Aplikasi web untuk calon SPM Sejarah (1249): nota, latih tubi Kertas 1, latihan Kertas 2, percubaan bermasa dan ulang kaji soalan salah. Tiada log masuk; kemajuan disimpan dalam pelayar pengguna.

**Kandungan sekarang:** Tingkatan 4 Bab 1 dan 2, Tingkatan 5 Bab 2. Semuanya 128 soalan objektif, 6 struktur dan 6 esei.

## Jalankan

```bash
npm run mula
```

Buka http://localhost:8080. Tiada langkah bina atau pakej untuk dipasang. Folder ini boleh dihoskan terus sebagai laman statik.

## Maksud status soalan

| Status | Syarat |
|---|---|
| Draf | Tiada bukti. Tidak digunakan dalam percubaan. |
| Ada sumber | Ada petikan dan nombor halaman buku teks KPM/DBP (Tingkatan 4: 2019, Tingkatan 5: 2020). |
| Disahkan guru | Guru telah menyemak, dan `semakan` diisi. |

Setelah guru menyemak sesuatu soalan (halaman `#senarai` memaparkan semuanya), tambah pada soalan itu dalam fail babnya di `data/`:

```json
"semakan": { "nama": "Nama guru", "tarikh": "2026-12-24" }
```

Jangan isi medan ini tanpa semakan sebenar.

## Semakan

```bash
npm test
```

```bash
npm run semak -- --t4 buku-teks-t4.pdf --t5 buku-teks-t5-jilid-1.pdf
```

Arahan kedua memerlukan `pdftotext`. Ia membuktikan setiap petikan bukti wujud pada halaman yang dinyatakan. Buku teks ialah hak cipta KPM dan tidak disimpan dalam repo ini.

`npm run pelayar` menguji aliran penuh dalam Chromium (perlu Playwright).

## Tambah bab

1. Cipta `data/t4-bNN.json` mengikut bentuk `data/t4-b01.json`.
2. Tambah `"fail"` bagi bab itu dalam `data/bab.json`, dan fail itu dalam `sw.js`.
3. Jalankan kedua-dua semakan di atas.

## Percanggahan dalam buku teks

Tarikh yang berikut sengaja tidak disoal:

- Tingkatan 5, hlm. 33 menulis 1887 bagi mesyuarat pertama Majlis Negeri Perak, tetapi hlm. 25 menulis 1877. Aplikasi menggunakan 1877.
- Tingkatan 4, hlm. 28 menulis 1899 bagi Perisytiharan Kemerdekaan Filipina, sedangkan tarikh yang lazim diterima ialah 12 Jun 1898.
