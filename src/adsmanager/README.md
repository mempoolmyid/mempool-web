# Ads Manager

Dashboard admin iklan untuk situs ini: kelola materi iklan per slot dan lihat analitik (dimuat, tayangan, klik, CTR, viewability, perangkat, negara, halaman).

Alamat: `/adsmanager` (noindex). Login: username + password, lalu kode 6 digit yang dikirim ke Telegram. Sesi 2 jam, ada tombol **Keluar**.

## File

| File | Isi |
|---|---|
| `api.js` | API admin (`/api/adm/*`), pelacakan (`/api/ads/t`), iklan publik (`/api/promo`), penyaji halaman |
| `page.html` | Tampilan dashboard (HTML, CSS, JS jadi satu; tanpa library luar) |
| `README.md` | Catatan ini |

Di `src/index.js` hanya ada `import`, satu baris `createAdsManager(...)`, dan 4 route.

## Variable dan secret (wajib)

Set lewat `npx wrangler secret put NAMA --env production`.

| Nama | Fungsi |
|---|---|
| `ADSADMIN` | Username login |
| `ADSSANDI` | Password login |
| `TELEGRAM_BOT_TOKEN` | Token bot Telegram pengirim kode login |
| `ADMINGRAM` | Chat ID Telegram penerima kode |

Binding D1 memakai yang sudah ada (`stagingconnect` atau `connecttodb`). Tabel dibuat otomatis: `adm_kv`, `promo`, `ads_stat`.

## Slot iklan

Daftar slot ada di `SLOTS` pada `api.js` (`top`, `hp`, `mid`, `bot`). Saat ini situs hanya memasang slot `top`. Untuk slot lain, taruh di `src/page.html`:

```html
<div class="pslot" data-slot="mid"></div>
```

Ukuran di `size` pada script iklan `src/page.html` harus sama dengan `SLOTS`.

## Analitik

- **Dimuat**: iklan dirender di halaman. **Tayangan**: iklan terlihat minimal 50% di layar. **Klik**: klik atau klik tengah pada iklan.
- **CTR** = klik / tayangan. **Viewability** = tayangan / dimuat.
- Data dikirim satu kali per halaman lewat `sendBeacon`, disimpan harian per slot, halaman, perangkat, dan negara di tabel `ads_stat`. Tidak ada cookie, IP, atau ID pengunjung yang disimpan.
- Hari dihitung WIB. Bot dan permintaan lintas-origin diabaikan. Data lebih dari 400 hari dihapus otomatis.
- Setiap beacon menulis maksimal 1 baris per slot ke D1. Jika kuota tulis D1 menipis, kurangi jumlah slot aktif.
## Bahasa (ID / EN)

Folder `lang/` berisi `ID.js`, `EN.js`, dan `index.js`. Pilihan bahasa ada di pojok atas panel (login dan header), disimpan di browser. Bahasa acuan panel ini adalah Indonesia: kunci di `EN.js` adalah teks Indonesia persis seperti di panel. Teks yang belum ada terjemahannya tampil apa adanya.

Bahasa baru: salin `ID.js` menjadi `XX.js`, isi `meta` dan `strings` (salin kunci dari `EN.js`), lalu daftarkan di `lang/index.js`.

Logo di kiri atas diambil dari `/asset/logo` (tabel `siteasset` yang sudah dipakai situs).

## IP admin (tidak dihitung)

Kunjungan dari IP admin tidak masuk analitik. Kirim `/cekip` di Telegram, buka tautannya di perangkat yang mau didaftarkan (PC atau HP), lalu tekan **Simpan var**. IP pertama disimpan ke secret `IP_ADMIN`, IP berikutnya ke `IP_ADMIN_2` sampai `IP_ADMIN_5`, masing-masing dengan nama (ADMIN PC, ADMIN MOBILE, atau nama lain) di tabel `admin_state` (kunci `ipn_IP_ADMIN` dst).

- Secret dibuat lewat API Cloudflare di Worker `btcfee` (live) dan `mempool-web` (staging) (ganti lewat variable `WORKER_NAMES`, pisah koma). Secret `DUAL_ANALYTICS` (token API) perlu izin Workers Scripts Edit, `CF_API_TOKEN` lama tetap untuk laporan kuota.
- Hanya IP admin yang disimpan. IP pengunjung lain tidak pernah disimpan, hanya dibandingkan di memori saat beacon masuk.
- Hapus IP admin dengan menghapus secret `IP_ADMIN*` di Cloudflare.
- Kalau secret gagal dibuat (misalnya izin token kurang), IP admin otomatis disimpan di tabel `admin_state` (kunci `ipdb`). DB dipakai bersama staging dan live, jadi berlaku di dua-duanya, dengan jeda sekitar 1 menit karena cache. Hapus dengan mengosongkan kunci `ipdb`.
