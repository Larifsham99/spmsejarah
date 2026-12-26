# Dashboard admin

Cloudflare Worker dan pangkalan data D1, corak sama seperti admin SPMMath dan Bijaku. Pelayan dan pangkalan datanya berasingan. Aplikasi murid hanya menghantar cadangan ke sini; membacanya perlu log masuk.

- **Ringkasan**: bilangan soalan dan kemajuan semakan setiap bab.
- **Cadangan**: mesej dan laporan soalan daripada murid. Tanda Baru, Sedang dibuat atau Selesai. Laporan memaparkan soalan, pilihan murid dan pautan ke soalan itu.
- **Soalan**: semua soalan objektif dan Kertas 2 dengan jawapan dan bukti halaman. Tanda Betul atau Perlu dibaiki, tulis catatan, cari, muat turun CSV. Tanda gugur sendiri apabila isi soalan itu berubah.
- **Jualan**: rekod manual, jumlah hari ini dan bulan ini, belum bayar, WhatsApp, CSV.

Soalan dibaca dari laman yang diterbitkan (`LAMAN` dalam `wrangler.toml`). Tanda dalam dashboard tidak mengubah aplikasi; “Disahkan guru” masih memerlukan medan `semakan` dalam fail bab.

## Pasang kali pertama

Perlu komputer dengan Node.js 22 ke atas dan akaun Cloudflare.

```bash
cd server
npm install
npx wrangler login
npx wrangler deploy
npx wrangler secret put ADMIN_TOKEN
```

- `deploy` mencipta pangkalan data `spmsejarah` dan memaparkan alamat, contohnya `https://spmsejarah-api.NAMA.workers.dev`.
- `ADMIN_TOKEN` ialah kata laluan admin: 16 aksara atau lebih, dan tidak sama dengan projek lain. Jangan simpan dalam repo.
- Jadual dicipta sendiri pada permintaan pertama.

Untuk menerima cadangan murid, isi `ALAMAT` dalam `src/cadangan.js` dengan `https://ALAMAT-TADI/api/cadangan`, naikkan nombor `CACHE` dalam `sw.js`, kemudian terbitkan aplikasi. Sebelum itu, cadangan disimpan dalam peranti murid dan dihantar sebaik sahaja alamat diisi dan murid membuka aplikasi semula. Jika domain aplikasi berubah, kemas kini `ASAL_DIBENARKAN` dan `LAMAN` dalam `wrangler.toml`.

Nama, sekolah dan telefon murid tidak diminta, dan alamat IP tidak disimpan.

Buka `https://ALAMAT-TADI/admin` untuk log masuk. Jika telefon hilang, tekan **Log keluar peranti lain** dalam Ringkasan.

## Cuba di komputer

Cipta `server/.dev.vars` (tidak masuk repo) dengan `ADMIN_TOKEN=` diikuti kata laluan ujian, kemudian `npm run dev`. Ujian logik: `npm test` di folder utama (Node.js 22 ke atas).
