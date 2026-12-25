# Latih Tubi Sejarah SPM

Aplikasi web untuk calon SPM Sejarah (1249): nota, latih tubi Kertas 1, latihan Kertas 2, percubaan bermasa dan ulang kaji soalan salah. Tiada log masuk; kemajuan disimpan dalam pelayar pengguna.

**Kandungan sekarang:** semua 20 bab, iaitu Bab 1 hingga 10 bagi Tingkatan 4 dan Tingkatan 5. Semuanya 816 soalan objektif, 40 struktur dan 40 esei.

## Jalankan

```bash
npm run mula
```

Buka http://localhost:8080. Tiada langkah bina atau pakej untuk dipasang. Folder ini boleh dihoskan terus sebagai laman statik.

## Pelan harian dan kapal

Pelajar memilih 5, 20 atau 45 minit pada kad kapal. Pelan hari itu dibina daripada kisah yang belum dibaca, ulangan, soalan subtopik sasaran dan latihan Kertas 2. Peraturannya ada dalam `binaPelan` di `src/enjin.js`.

- **Ulangan:** soalan salah diulang selepas 0, 1, 3 dan 7 hari. Soalan yang betul pada kali pertama disemak sekali lagi selepas 14 hari. Jika lebih 15 menunggu, tiada soalan baharu diberikan.
- **Kertas 2:** hari 20 minit berselang antara struktur dengan langkah pertama tangga esei. Hari 45 minit menyambung satu esei.
- **Tangga esei (Bahagian B):** ingat tiga isi, tulis satu perenggan, kemudian esei penuh berjam. Semuanya semakan sendiri.
- **Kisah:** satu kisah pendek dengan dilema tanpa markah bagi setiap subtopik. Setakat ini hanya Tingkatan 4 Bab 4, dan pengguna baharu bermula di situ. Kisah belum disemak oleh guru.

Dalam latih tubi, kapal bergerak mengikut jawapan betul. Pada halaman `#semua-bab`, setiap bab ialah pulau, dan bendera dipacak apabila semua soalan bab itu dijawab betul. Lukisannya ada dalam `src/gambar.js`.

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
npm run semak -- --t4 buku-teks-t4.pdf --t5 buku-teks-t5-jilid-1.pdf --t5b buku-teks-t5-jilid-2.pdf
```

Arahan kedua memerlukan `pdftotext`. Ia membuktikan setiap petikan bukti wujud pada halaman yang dinyatakan. PDF Tingkatan 5 terbahagi kepada dua jilid (hlm. 1–113 dan hlm. 114 ke atas); bab yang jilidnya tidak diberi dilaporkan sebagai “bukti tidak disemak”. Buku teks ialah hak cipta KPM dan tidak disimpan dalam repo ini.

`npm run pelayar` menguji aliran penuh dalam Chromium (perlu Playwright).

## Tambah bab

1. Cipta `data/t4-bNN.json` mengikut bentuk `data/t4-b01.json`.
2. Tambah `"fail"` bagi bab itu dalam `data/bab.json`, dan fail itu dalam `sw.js`.
3. Lukis gambar bab itu dalam `src/gambar.js`, dan tambah `"ilustrasi"` (tajuk serta bukti halaman) dalam fail babnya.
4. Jalankan kedua-dua semakan di atas.

Kisah dan contoh perenggan adalah pilihan:

```json
"kisah": { "tajuk": "…", "babak": [{ "teks": "…", "bukti": [{ "ms": 95, "petikan": "…" }] }],
  "dilema": { "soalan": "Kalau anda…?", "pilihan": ["…", "…"] }, "berlaku": [{ "teks": "…", "bukti": [] }] }
```

`kisah` diletakkan pada subtopik dalam `nota`: 2 hingga 4 babak, 2 atau 3 pilihan, dan setiap teks perlu bukti. `contoh` diletakkan pada esei dalam `kertas2`: `isi` ialah kedudukan isi dalam skema bahagian (a), dan `teks` ialah isi, huraian serta contoh. Jangan reka dialog atau butiran yang tiada dalam buku teks.

Gambar ialah lukisan SVG asal, bukan salinan gambar buku teks.

## Percanggahan dalam buku teks

Perkara yang berikut sengaja tidak disoal:

- Tingkatan 5, hlm. 33 menulis 1887 bagi mesyuarat pertama Majlis Negeri Perak, tetapi hlm. 25 menulis 1877. Aplikasi menggunakan 1877.
- Tingkatan 4, hlm. 28 menulis 1899 bagi Perisytiharan Kemerdekaan Filipina, sedangkan tarikh yang lazim diterima ialah 12 Jun 1898.
- Tingkatan 4, hlm. 58 (kapsyen gambar) menulis 1939 bagi pendudukan semula Rhineland, sedangkan tahun yang lazim diterima ialah 1936.
- Tingkatan 4, hlm. 103 menyenaraikan Frederick Weld dan Cecil Clementi Smith sebagai penentang Malayan Union (1946), sedangkan kedua-duanya telah meninggal dunia masing-masing pada tahun 1891 dan 1916 (Wikipedia).
- Tingkatan 4, hlm. 153 menyatakan Special Constables ditubuhkan pada tahun 1948 semasa Rancangan Briggs dilaksanakan, tetapi hlm. 157 menyatakan rancangan itu dilancarkan pada tahun 1950.
- Tingkatan 4, hlm. 186 menyatakan PUTERA dan AMCJA bergabung pada Disember 1947, tetapi hlm. 130 menceritakan tindakan bersama mereka pada Julai 1947.
- Tingkatan 4, hlm. 186 menulis Februari 1954 bagi Persidangan Kebangsaan, tetapi hlm. 191 menulis 1953.
- Tingkatan 5, hlm. 142 menulis 1 Januari 1973 bagi penubuhan Barisan Nasional, sedangkan Wikipedia menulis 1 Jun 1974.
- Tingkatan 5, hlm. 207 menulis Dasar Aparteid dilaksanakan hingga tahun 1999, sedangkan Wikipedia menulis 1994. Tarikh tamatnya tidak ditanya.
- Tingkatan 5, hlm. 241 menyenaraikan China antara 12 negara pakatan Antartika 1959, sedangkan Wikipedia menyenaraikan Chile; China hanya menyertainya pada 1983. Senarai ini tidak ditanya.
