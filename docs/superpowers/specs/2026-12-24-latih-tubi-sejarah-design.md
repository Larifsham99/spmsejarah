# Latih Tubi Sejarah SPM: reka bentuk

Diluluskan oleh pemilik projek pada 2026-12-24 ("Teruskan cadangan ini").

**Tujuan.** Calon SPM berlatih sendiri tanpa menghafal fakta yang salah. Setiap jawapan boleh dijejak ke halaman buku teks.

**Matlamat**
- Aplikasi web Bahasa Melayu untuk telefon, tanpa log masuk, boleh digunakan luar talian.
- Aliran lengkap: nota → latih tubi Kertas 1 → latihan Kertas 2 → percubaan 40 soalan bermasa → ulang kaji soalan salah → bab/subtopik lemah.
- Status soalan: Draf, Ada sumber, Disahkan guru. Percubaan tidak menggunakan Draf.
- Keluaran pertama: Tingkatan 4 Bab 1 sahaja. 19 bab lain dipaparkan sebagai belum tersedia.

**Bukan matlamat.** Akaun murid, laporan guru, soalan sebenar SPM, penandaan esei automatik.

**Anti-matlamat.** Mengaku disahkan KPM atau guru tanpa semakan sebenar; menyalin soalan atau teks panjang buku teks.

**Pendekatan dipertimbang**
1. Laman statik dengan bank soalan JSON (dipilih): percuma dihoskan, luar talian, kandungan mudah diaudit.
2. Aplikasi dengan pelayan dan akaun: perlu untuk kelas, tetapi terlalu besar sekarang.
3. Jana soalan dengan AI semasa digunakan: ditolak, kerana jawapan tidak dapat disemak dahulu.

**Maksud "Ada sumber".** Soalan menyimpan nombor halaman dan petikan bukti yang pendek. `tools/semak.mjs` membuktikan petikan itu wujud pada halaman tersebut. Ini membuktikan sumber, bukan mutu soalan; hanya guru boleh menilai mutu.

**Pilihan pembina.** JavaScript tanpa pustaka atau langkah bina; kemajuan disimpan dalam pelayar; jeda ulang kaji 0, 1, 3, 7 hari.

**Kemas kini 2026-12-24.** Bab 2 Tingkatan 4 dan Bab 2 Tingkatan 5 ditambah atas permintaan pemilik. Pengguna memilih bab; percubaan dan ulang kaji mencampurkan semua bab yang sedia.
