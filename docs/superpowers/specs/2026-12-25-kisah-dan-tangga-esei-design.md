# Kisah, tangga esei dan pelan ikut masa: reka bentuk

Arah dipilih oleh pemilik projek pada 2026-12-25 ("Kisah dan esei dahulu"). Reka bentuk diluluskan pada hari yang sama.

**Pelajar.** Berusia 28 tahun, ada komitmen lain, belum pernah menduduki SPM, tidak meminati Sejarah, tetapi mahu skor A.

**Tujuan.** Dia mahu membuka aplikasi semula esok, dan mampu menulis esei Kertas 2. Bahagian B bernilai 60 daripada 100 markah Kertas 2, tetapi pelan harian sekarang tidak pernah memberikan esei.

## Pendekatan dipertimbang

1. **Kisah dan esei dahulu (dipilih).** Menyentuh minat dan markah serentak. Kisah perlu ditulis dan disemak, jadi dimulakan dengan satu bab.
2. **Esei dahulu.** Paling terus kepada markah, tetapi pelajar yang belum minat mungkin berhenti awal.

## 1. Kisah

- Satu kisah pendek (kira-kira satu minit) bagi setiap subtopik: 2 hingga 4 babak, satu dilema "Kalau anda…", kemudian apa yang sebenarnya berlaku.
- Dilema tiada markah dan tiada jawapan salah.
- Selepas kisah: butang ke latih tubi subtopik itu. Kisah juga boleh dibuka dari halaman Nota.
- Setiap babak dan penutup mempunyai bukti halaman buku teks, disemak oleh `tools/semak.mjs` seperti nota. Dialog, perasaan atau butiran yang tiada dalam buku teks tidak direka. Istilah seperti jus soli diterangkan dalam ayat yang sama.
- Percubaan pertama: 7 subtopik Tingkatan 4 Bab 4. Bab lain tidak menunjukkan kisah dan terus menggunakan nota.

Contoh, subtopik 4.2:

> **Satu tandatangan**
> Perang sudah tamat. British kembali dengan rancangan baharu: Negeri-negeri Melayu dan Negeri-negeri Selat, kecuali Singapura, disatukan di bawah seorang Gabenor British. (hlm. 97)
> Sultan hanya akan membincangkan agama Islam dan adat istiadat Melayu. (hlm. 97)
> MacMichael datang untuk mendapatkan persetujuan Raja-raja Melayu. (hlm. 99)
> **Kalau anda penasihat raja, apa nasihat anda?** Tandatangan / Tolak / Minta masa
> **Yang berlaku:** Persetujuan diperoleh melalui desakan dan paksaan (hlm. 99). Selepas itu, Raja-raja Melayu menghantar surat bantahan dan memulaukan pelantikan Gabenor (hlm. 100, 101).

## 2. Tangga esei

Untuk semua 40 esei Bahagian B, menggunakan skema sedia ada:

1. **Ingat isi (5 minit).** Baca isi bagi bahagian (a), sembunyikan, tulis semula tiga isi, kemudian buka dan tanda sendiri.
2. **Satu perenggan (10 minit).** Aplikasi memberi satu isi. Pelajar menulis tiga kotak: isi, huraian, contoh. Kemudian dia menyemak tiga perkara: isi menjawab soalan, ada sebab atau kesan, ada nama, tarikh atau tempat.
3. **Esei penuh (30 minit).** Skrin esei sekarang, ditambah jam. Jam tidak menghentikan penulisan.

- Langkah seterusnya terbuka selepas langkah sebelumnya dibuat, bukan selepas mencapai markah tertentu.
- "Terus ke esei penuh" sentiasa ada. Draf esei lama kekal.
- Dua esei Bab 4 mendapat satu contoh perenggan setiap satu, ditulis sendiri dengan bukti halaman.
- Penandaan kekal semakan sendiri, dan aplikasi menyatakannya.

## 3. Ulang semua

- Soalan yang betul pada kali pertama disemak sekali lagi selepas 14 hari. Jika betul, selesai. Jika salah, ia masuk jadual sekarang (0, 1, 3, 7 hari).
- Soalan salah dan diteka didahulukan daripada semakan 14 hari.
- Kemajuan lama tidak diubah; peraturan ini bermula pada jawapan seterusnya.
- "Soalan salah" ditukar nama kepada "Ulang kaji", kerana kandungannya bukan lagi soalan salah sahaja.

## 4. Pelan 5, 20 atau 45 minit

Tiga butang pada kad kapal. Pilihan terakhir diingati; permulaan 20 minit. Anggaran: satu minit bagi satu soalan, termasuk membaca huraian.

| | 5 minit | 20 minit | 45 minit |
|---|---|---|---|
| Kisah belum dibaca (2 minit) | ya | ya | ya |
| Ulangan | 3 soalan, ulangan dahulu, bakinya baharu | hingga 5 | hingga 5 |
| Soalan subtopik sasaran | – | 8 | 8 |
| Kertas 2 | – | 5 minit: bahagian (a) struktur, berselang hari dengan tangga esei langkah 1 | 30 minit: sambung satu esei pada tangga |

- Tanpa kisah, pelan 5 minit menjadi 5 soalan. Tanpa kisah dan tanpa ulangan, pelan lain memberikan nota, seperti sekarang.
- Langkah 2 dan 3 hanya diberikan pada hari 45 minit, atau dipilih sendiri dari halaman Kertas 2.
- Jika lebih 15 ulangan menunggu, tugas subtopik diganti dengan ulangan sehingga baki itu berkurang.
- Menukar masa di tengah hari mengekalkan tugas yang sudah siap.
- Halaman utama memaparkan "Hari belajar minggu ini: 3". Mana-mana pelan yang siap dikira. Hari yang tertinggal tidak disebut, dan tiada streak.

## Bukan matlamat

Tarikh SPM, meter kesediaan, matlamat peribadi, soalan teka sebelum nota, akaun, pemberitahuan, penandaan AI, kisah bagi 19 bab lain.

## Anti-matlamat

Kisah yang menarik tetapi salah fakta; mengaku kisah atau markah disahkan guru; membuat pelajar rasa bersalah kerana tertinggal.

## Ukuran kejayaan

Selepas pelajar menghabiskan Bab 4: adakah dia membuka bab seterusnya tanpa disuruh, dan bolehkah dia menulis satu perenggan lengkap tanpa melihat skema? Jika ya, kisah ditulis untuk bab lain.

## Kekangan dan ujian

- JavaScript tanpa pustaka, luar talian, tanpa langkah bina; `CACHE` dalam `sw.js` dinaikkan.
- Data pelayar sedia ada mesti terus berfungsi, dan "Padam kemajuan" turut memadam data baharu.
- Peraturan pelan dan ulangan diuji dalam `tests/enjin.test.mjs`; aliran penuh dalam `tests/pelayar.mjs`.
- Semakan petikan memerlukan PDF buku teks Tingkatan 4. Jika PDF tidak dapat diperoleh, kisah hanya menggunakan petikan yang sudah ada dalam data bab, dan perkara itu dilaporkan.

## Diserahkan kepada pembina

Susun atur skrin, teks butang dan bentuk data, mengikut rupa Kad Kapal sekarang.

## Keputusan semasa pembinaan

- Pengguna baharu bermula pada Tingkatan 4 Bab 4, bab pertama yang ada kisah. Pengguna sedia ada kekal pada bab mereka.
- Jumlah ulangan dan soalan disesuaikan supaya masa yang dipilih benar-benar diisi: kira-kira 13 soalan pada hari 20 minit, dan 13 atau 25 pada hari 45 minit. Subtopik yang pendek dipenuhkan dengan soalan lain dalam bab itu.
- Hari 45 minit: esei yang belum sampai langkah 2 diberi langkah 1 dan 2 (15 minit) dengan lebih banyak soalan; selepas itu esei penuh (30 minit).
- Struktur dan tangga berselang mengikut bilangan yang sudah dibuat, bukan tarikh.
- Kesemua petikan kisah dan contoh perenggan ditemui dalam PDF buku teks Tingkatan 4.
