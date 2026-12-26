# Latih Tubi Sejarah SPM

Aplikasi web untuk calon SPM Sejarah (1249): nota, latih tubi Kertas 1, latihan Kertas 2, percubaan bermasa dan ulang kaji soalan salah. Tiada log masuk; kemajuan disimpan dalam pelayar pengguna.

**Kandungan sekarang:** semua 20 bab, iaitu Bab 1 hingga 10 bagi Tingkatan 4 dan Tingkatan 5. Semuanya 816 soalan objektif, 40 struktur dan 40 esei.

## Jalankan

```bash
npm run mula
```

Buka http://localhost:8080. Tiada langkah bina atau pakej untuk dipasang. Folder ini boleh dihoskan terus sebagai laman statik.

## Pelan harian dan rupa

Halaman utama membina satu pelan kira-kira 20 minit setiap hari: ulangan (atau nota), subtopik paling lemah dan satu struktur Kertas 2. Ia menunjukkan tugas seterusnya, atau sesi yang belum selesai. Peraturannya ada dalam `binaPelan` di `src/enjin.js`.

Gambar kapal (`gambar/laut.webp`) dijana khas untuk aplikasi ini. Ilustrasi bab dilukis dalam `src/gambar.js`.

## Halaman Hafal

`#hafal` membantu murid mengingat setiap bab melalui rentak gendang dengan lirik, tarikh penting dan kuiznya, kisah empat babak, ayat ajaib, serta formula dan bengkel jawapan. Kodnya dalam `src/hafal.js` dan kandungannya dalam `data/hafal.json`.

Setiap fakta di situ ada petikan dan halaman yang disemak oleh `npm run semak`. Lirik, ayat ajaib, petua dan formula ialah rekaan, bukan skema rasmi. Keputusan kuiz tarikh tidak mengubah kemajuan soalan atau pelan harian.

## Maklum balas

`#maklum-balas` dan pautan **Lapor soalan ini** membuka WhatsApp dengan mesej siap tulis. Pengguna sendiri yang menekan hantar; aplikasi tidak menyimpan mesej itu. Nombor penerima dan ayat mesej ada di hujung `src/enjin.js`.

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

## Dashboard admin

Halaman `/admin` yang dilindungi kata laluan, untuk menyemak soalan dan merekod jualan. Ia berjalan pada pelayan berasingan; lihat `server/README.md`.

## Tambah bab

1. Cipta `data/t4-bNN.json` mengikut bentuk `data/t4-b01.json`.
2. Tambah `"fail"` bagi bab itu dalam `data/bab.json`, dan fail itu dalam `sw.js`.
3. Tambah bab itu dalam `data/hafal.json`.
4. Letak gambar bab itu (936×1200) sebagai `gambar/bab/t4-bNN.webp`, tambah fail itu dalam `sw.js`, dan tambah `"ilustrasi"` (tajuk serta bukti halaman) dalam fail babnya.
5. Jalankan kedua-dua semakan di atas.

Gambar bab ialah render 3D asal yang dibuat dengan Blender (skrip dalam `tools/gambar/`), bukan salinan gambar buku teks.

## Percanggahan dalam buku teks

Perkara yang berikut sengaja tidak disoal:

- Tingkatan 5, hlm. 33 menulis 1887 bagi mesyuarat pertama Majlis Negeri Perak, tetapi hlm. 25 menulis 1877. Aplikasi menggunakan 1877.
- Tingkatan 4, hlm. 28 menulis 1899 bagi Perisytiharan Kemerdekaan Filipina, sedangkan tarikh yang lazim diterima ialah 12 Jun 1898.
- Tingkatan 4, hlm. 58 (kapsyen gambar) menulis 1939 bagi pendudukan semula Rhineland, sedangkan tahun yang lazim diterima ialah 1936.
- Tingkatan 4, hlm. 103 menyenaraikan Frederick Weld dan Cecil Clementi Smith sebagai penentang Malayan Union (1946), sedangkan kedua-duanya telah meninggal dunia masing-masing pada tahun 1891 dan 1916 (Wikipedia).
- Tingkatan 4, hlm. 153 menyatakan Special Constables ditubuhkan pada tahun 1948 semasa Rancangan Briggs dilaksanakan, tetapi hlm. 157 menyatakan rancangan itu dilancarkan pada tahun 1950.
- Tingkatan 4, hlm. 186 menyatakan PUTERA dan AMCJA bergabung pada Disember 1947, tetapi hlm. 130 menceritakan tindakan bersama mereka pada Julai 1947.
- Tingkatan 4, hlm. 186 menulis Februari 1954 bagi Persidangan Kebangsaan, tetapi hlm. 191 menulis 1953.
- Tingkatan 5, hlm. 31 menyebut usul pemisahan Singapura dibentangkan pada 7 Ogos 1965, tetapi hlm. 120 menulis 9 Ogos 1965. Halaman Hafal menggunakan 9 Ogos.
- Tingkatan 5, hlm. 106 dan 107 tidak selaras tentang tarikh serangan gerila semasa konfrontasi pada tahun 1963.
- Tingkatan 5, hlm. 142 menulis 1 Januari 1973 bagi penubuhan Barisan Nasional, sedangkan Wikipedia menulis 1 Jun 1974.
- Tingkatan 5, hlm. 207 menulis Dasar Aparteid dilaksanakan hingga tahun 1999, sedangkan Wikipedia menulis 1994. Tarikh tamatnya tidak ditanya.
- Tingkatan 5, hlm. 241 menyenaraikan China antara 12 negara pakatan Antartika 1959, sedangkan Wikipedia menyenaraikan Chile; China hanya menyertainya pada 1983. Senarai ini tidak ditanya.
