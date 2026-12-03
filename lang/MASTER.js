// MASTER - template kosong untuk bahasa baru.
//
// Cara menambah bahasa (contoh Prancis):
//   1. Salin file ini menjadi lang/FR.js
//   2. Ubah meta: code 'FR', name 'Français', locale 'fr-FR' (kode bahasa 2 huruf, huruf besar)
//   3. Isi terjemahan di sebelah kanan tiap baris. Baris yang dibiarkan '' tidak diterjemahkan.
//      Komentar "// EN: ..." hanya sebagai rujukan, boleh dihapus.
//   4. Daftarkan di lang/index.js:  import FR from './FR.js';  lalu tambahkan FR ke objek ekspor.
//
// Catatan: file ini sendiri TIDAK didaftarkan di lang/index.js.
// Cara kerja singkat
// - Bahasa sumber situs = Indonesia. Kunci di bawah adalah teks Indonesia persis seperti tampil di situs.
// - {0} {1} = bagian dinamis (angka, nama, waktu). Tulis ulang di terjemahan, urutan boleh diubah.
// - {0#} = bagian dinamis yang hanya berisi angka/tanda baca (tidak akan salah cocok ke teks lain).
// - Teks yang tidak ada di daftar ini tetap tampil apa adanya (Indonesia).
export default {
  meta: { code: 'XX', name: '', locale: '' },
  strings: {
    'Menu utama': '', // EN: Main menu
    'Bahasa': '', // EN: Language
    'Cari address, TXID, block hash atau block height': '', // EN: Search address, TXID, block hash or block height
    'Layar penuh': '', // EN: Full screen
    'Mata uang lokal': '', // EN: Local currency
    'Ganti tema': '', // EN: Toggle theme
    'Konverter': '', // EN: Converter
    'Kontak': '', // EN: Contact
    'Sumber data': '', // EN: Data sources
    'Tentang {0}': '', // EN: About {0}
    'Kembali ke atas': '', // EN: Back to top
    'Lewati ke konten': '', // EN: Skip to content
    'Cek di situs lain': '', // EN: Check on other sites
    'Klik untuk tampil/sembunyikan': '', // EN: Click to show/hide
    'Salin': '', // EN: Copy
    'Tersalin': '', // EN: Copied
    'Tukar': '', // EN: Swap
    'Tukar mata uang': '', // EN: Swap currencies
    'Rentang chart': '', // EN: Chart range
    'Candlestick harga BTC/USD': '', // EN: BTC/USD price candlesticks
    'Kembali ke {0}': '', // EN: Back to {0}
    '← Kembali ke {0}': '', // EN: ← Back to {0}
    '↩ Kembali ke pencarian awal': '', // EN: ↩ Back to original search
    'halaman sebelumnya': '', // EN: previous page
    'Hasil pencarian': '', // EN: Search results
    '{0}, tampilkan detail': '', // EN: {0}, show details
    'Block {0}, buka di halaman Mining': '', // EN: Block {0}, open on the Mining page
    'Explorer Bitcoin: fee, mempool, block, mining dan Lightning.': '', // EN: Bitcoin explorer: fees, mempool, blocks, mining and Lightning.
    'Estimasi fee dan kondisi mempool, langsung dari jaringan Bitcoin.': '', // EN: Fee estimates and mempool conditions, straight from the Bitcoin network.
    'Block terbaru, reward, pool, dan difficulty jaringan.': '', // EN: Latest blocks, rewards, pools, and network difficulty.
    'Kondisi mempool dan aktivitas on-chain Bitcoin.': '', // EN: Mempool conditions and Bitcoin on-chain activity.
    'Lightning Network: nodes, capacity, ISP, dan negara.': '', // EN: Lightning Network: nodes, capacity, ISPs, and countries.
    'Cari address, TXID, block hash, atau block height di Bitcoin mainnet (live).': '', // EN: Search an address, TXID, block hash, or block height on Bitcoin mainnet (live).
    'Satuan Bitcoin dan kurs fiat.': '', // EN: Bitcoin units and fiat exchange rates.
    'Kirim pesan kepada kami.': '', // EN: Send us a message.
    '{0} menampilkan fee, mempool, block, mining dan statistik jaringan Bitcoin.': '', // EN: {0} shows fees, mempool, blocks, mining and Bitcoin network statistics.
    'Harga dan kurs': '', // EN: Prices and rates
    'Cadangan fee': '', // EN: Fee reserve
    'Memuat harga dan fee…': '', // EN: Loading prices and fees…
    'Pencarian': '', // EN: Search
    'Address, TXID, block hash, atau block height': '', // EN: Address, TXID, block hash, or block height
    'Cari address, TXID, block hash, atau block height': '', // EN: Search address, TXID, block hash, or block height
    'Ukuran mempool (MvB)': '', // EN: Mempool size (MvB)
    'Cari': '', // EN: Search
    'Contoh:': '', // EN: Example:
    '(address), 64 karakter hex (TXID atau block hash), atau': '', // EN: (address), 64 hex characters (TXID or block hash), or
    'Mencari…': '', // EN: Searching…
    'Mencari block…': '', // EN: Looking up block…
    'Tidak ditemukan atau API tidak dapat diakses. Coba address, TXID, block hash, atau block height.': '', // EN: Not found, or the API could not be reached. Try an address, TXID, block hash, or block height.
    'Terlalu banyak pencarian. Tunggu semenit lalu coba lagi.': '', // EN: Too many searches. Wait a minute and try again.
    '{0#} transaksi terakhir': '', // EN: Latest {0#} transactions
    '{0#} dari {1#}': '', // EN: {0#} of {1#}
    '‹ Sebelumnya': '', // EN: ‹ Previous
    'Berikutnya ›': '', // EN: Next ›
    '‹ Block sebelumnya': '', // EN: ‹ Previous block
    'Block berikutnya ›': '', // EN: Next block ›
    'Detail lengkap ›': '', // EN: Full details ›
    'Tutup': '', // EN: Close
    'Lainnya': '', // EN: Others
    'Transaksi': '', // EN: Transactions
    '{0#} transaksi': '', // EN: {0#} transactions
    'Input dan output': '', // EN: Inputs and outputs
    'Terkonfirmasi': '', // EN: Confirmed
    'Belum terkonfirmasi': '', // EN: Unconfirmed
    '{0#} konfirmasi': '', // EN: {0#} confirmations
    'Sudah dibelanjakan': '', // EN: Spent
    'Sudah dibelanjakan - buka transaksi yang membelanjakan': '', // EN: Spent - open the spending transaction
    'Belum dibelanjakan (UTXO)': '', // EN: Unspent (UTXO)
    'Status belanja belum diketahui': '', // EN: Spend status unknown
    'Hadiah block + fee': '', // EN: Block reward + fees
    'Address penerima dari address ini': '', // EN: Recipient addresses from this address
    'Address pengirim ke address ini': '', // EN: Sender addresses to this address
    'Diterima dari': '', // EN: Received from
    'Destinasi': '', // EN: Destination
    'Sumber': '', // EN: Source
    'Jumlah': '', // EN: Amount
    'Waktu': '', // EN: Time
    '+{0#} input lainnya': '', // EN: +{0#} more inputs
    '+{0#} output lainnya': '', // EN: +{0#} more outputs
    '+{0#} lainnya': '', // EN: +{0#} more
    '…dan {0#} lagi tidak ditampilkan': '', // EN: …and {0#} more not shown
    'Perkiraan fiat memakai kurs snapshot, bukan kurs saat transaksi terjadi.': '', // EN: Fiat estimates use the snapshot rate, not the rate at the time of the transaction.
    'Perkiraan fiat memakai kurs snapshot ({0}), bukan kurs saat transaksi terjadi.': '', // EN: Fiat estimates use the snapshot rate ({0}), not the rate at the time of the transaction.
    'Hari': '', // EN: Days
    'Jam': '', // EN: Hours
    'Menit': '', // EN: Minutes
    'Detik': '', // EN: Seconds
    '{0#} mnt lalu': '', // EN: {0#} min ago
    '{0#} dtk': '', // EN: {0#} s
    '{0#} mnt': '', // EN: {0#} min
    '~{0#} menit': '', // EN: ~{0#} min
    '24 jam': '', // EN: 24 hours
    '7 hari': '', // EN: 7 days
    '30 hari': '', // EN: 30 days
    '300 hari': '', // EN: 300 days
    '1 bulan': '', // EN: 1 month
    '3 bulan': '', // EN: 3 months
    '12 block terbaru': '', // EN: Latest 12 blocks
    '2 jam terakhir': '', // EN: Last 2 hours
    '24 jam terakhir': '', // EN: Last 24 hours
    'blok · 24 jam': '', // EN: blocks · 24h
    'Hashrate (MA 7 hari)': '', // EN: Hashrate (7-day MA)
    '100% = sesuai ekspektasi': '', // EN: 100% = as expected
    '{0}: {1#} blok ({2#}%)': '', // EN: {0}: {1#} blocks ({2#}%)
    'Reward turun separuh tiap 210.000 block': '', // EN: Reward halves every 210,000 blocks
    'Block {0} · reward turun separuh tiap 210.000 block': '', // EN: Block {0} · reward halves every 210,000 blocks
    'Avg fee per block (BTC), 1 bulan': '', // EN: Avg fee per block (BTC), 1 month
    'BTC per block (subsidy + fee), 1 bulan': '', // EN: BTC per block (subsidy + fee), 1 month
    'Difficulty tiap adjustment (T) · 3 bulan': '', // EN: Difficulty per adjustment (T) · 3 months
    'Hashrate EH/s (kiri) · Difficulty T (kanan) · 3 bulan': '', // EN: Hashrate EH/s (left) · Difficulty T (right) · 3 months
    'Mempool by vBytes · 2 jam terakhir': '', // EN: Mempool by vBytes · last 2 hours
    'Size MB (kiri) · Weight MWU (kanan) · 1 bulan': '', // EN: Size MB (left) · Weight MWU (right) · 1 month
    'sat/vB, 1 bulan': '', // EN: sat/vB, 1 month
    '% blok yang cocok dengan prediksi template, 1 bulan': '', // EN: % of blocks matching the template prediction, 1 month
    'Top 10 berdasarkan capacity, node Tor tidak dihitung.': '', // EN: Top 10 by capacity; Tor nodes are not counted.
    'Harga Bitcoin': '', // EN: Bitcoin price
    'BTC ke satuan': '', // EN: BTC to units
    'Fiat ke fiat': '', // EN: Fiat to fiat
    'Kalkulator kirim BTC': '', // EN: BTC send calculator
    'Jumlah (BTC)': '', // EN: Amount (BTC)
    'Nilai ({0})': '', // EN: Value ({0})
    'Ongkos (sat/vB)': '', // EN: Fee rate (sat/vB)
    'Ukuran transaksi': '', // EN: Transaction size
    'Ukuran transaksi (vB)': '', // EN: Transaction size (vB)
    'Ukuran transaksi dalam vB': '', // EN: Transaction size in vB
    'Total = sat/vB × ukuran transaksi (vB).': '', // EN: Total = sat/vB × transaction size (vB).
    'Biaya jaringan': '', // EN: Network fee
    'Ongkos jaringan': '', // EN: Network fee
    'Total keluar dari wallet': '', // EN: Total leaving wallet
    'Estimasi diterima': '', // EN: Estimated received
    'Dari': '', // EN: From
    'Ke': '', // EN: To
    'untuk {0#} vB': '', // EN: for {0#} vB
    'Include fee: ongkos dipotong dari jumlah yang dikirim.': '', // EN: Include fee: the fee is deducted from the amount you send.
    'Exclude fee: ongkos ditambahkan di atas jumlah, penerima menerima jumlah penuh.': '', // EN: Exclude fee: the fee is added on top of the amount, so the recipient gets the full amount.
    'Include fee: ongkos dipotong dari jumlah yang dikirim. Jumlah lebih kecil dari ongkos, penerima tidak menerima apa pun.': '', // EN: Include fee: the fee is deducted from the amount you send. The amount is smaller than the fee, so the recipient receives nothing.
    'Harga bisa berubah sewaktu-waktu.': '', // EN: Prices can change at any time.
    'Harga estimasi sesuai snapshot terakhir.': '', // EN: Prices are estimates based on the latest snapshot.
    'Harga estimasi sesuai snapshot terakhir ({0}).': '', // EN: Prices are estimates based on the latest snapshot ({0}).
    'Kalkulator hanya estimasi, tidak termasuk biaya atau potongan yang dipungut penerima.': '', // EN: This calculator is an estimate only and does not include any fees or deductions charged by the recipient.
    'Kurs: {0}, diperbarui {1}.': '', // EN: Rates: {0}, updated {1}.
    'Kurs: {0}, snapshot {1}.': '', // EN: Rates: {0}, snapshot {1}.
    'Candlestick BTC/USD dari Coinbase.': '', // EN: BTC/USD candlesticks from Coinbase.
    'Memuat chart…': '', // EN: Loading chart…
    'Chart belum bisa dimuat.': '', // EN: Could not load the chart.
    '{0#}% dari batas · sisa {1#} BTC belum ditambang. Termasuk koin yang hilang atau tidak aktif.': '', // EN: {0#}% of the cap · {1#} BTC not yet mined. Includes lost or inactive coins.
    'Dihitung dari block terbaru #{0#}.': '', // EN: Based on the latest block #{0#}.
    'Estimasi dari {0#} block terakhir (rata-rata {1#} transaksi per block × 144 block per hari).': '', // EN: Estimated from the last {0#} blocks (average {1#} transactions per block × 144 blocks per day).
    'sat / transaksi': '', // EN: sat / transaction
    '{0} · rata-rata {1#} BTC fee per block.': '', // EN: {0} · average {1#} BTC in fees per block.
    'rata-rata {0#} BTC fee per block.': '', // EN: average {0#} BTC in fees per block.
    'Belum ada data.': '', // EN: No data yet.
    'Belum ada transaksi.': '', // EN: No transactions yet.
    'Belum ada RBF replacement terbaru.': '', // EN: No recent RBF replacements yet.
    'Belum ada pada transaksi terbaru.': '', // EN: None in recent transactions.
    'Data chart mempool belum tersedia dari sumber.': '', // EN: Mempool chart data is not available from the source.
    'Data fee belum tersedia untuk block ini.': '', // EN: Fee data is not available for this block.
    'Data belum tersedia saat ini. Coba muat ulang beberapa saat lagi.': '', // EN: Data is not available right now. Try reloading in a moment.
    'Halaman gagal ditampilkan karena data dari sumber tidak sesuai format. Coba muat ulang.': '', // EN: The page could not be displayed because the source data was in an unexpected format. Try reloading.
    'Halaman ini membutuhkan JavaScript untuk menampilkan data live.': '', // EN: This page needs JavaScript to show live data.
    'Formulir': '', // EN: Form
    'Nama': '', // EN: Name
    'Pesan': '', // EN: Message
    'Kirim pesan': '', // EN: Send message
    'Mengirim…': '', // EN: Sending…
    'Terjadi kesalahan': '', // EN: Something went wrong
    'Captcha belum dikonfigurasi di server.': '', // EN: Captcha is not configured on the server.
    'Captcha gagal dimuat. Muat ulang halaman.': '', // EN: Captcha failed to load. Please reload the page.
    'Form kontak belum dikonfigurasi di server.': '', // EN: The contact form is not configured on the server.
    'Periksa kembali nama, email, dan pesan (minimal 5 karakter).': '', // EN: Please check your name, email, and message (at least 5 characters).
    'Pesan belum bisa dikirim. Coba lagi nanti.': '', // EN: Your message couldn't be sent. Please try again later.
    'Pesan belum bisa dikirim. Periksa koneksi Anda.': '', // EN: Your message couldn't be sent. Please check your connection.
    'Selesaikan captcha terlebih dahulu.': '', // EN: Please complete the captcha first.
    'Terima kasih, pesan Anda terkirim.': '', // EN: Thank you, your message has been sent.
    'Terlalu banyak pesan. Coba lagi nanti.': '', // EN: Too many messages. Please try again later.
    'Verifikasi captcha gagal. Coba lagi.': '', // EN: Captcha verification failed. Please try again.
    'Check Kurs': '', // EN: Check Rate
    'Sultan mana nih?': '', // EN: Look who's a whale
    'Segitu lebih banyak dari semua BTC yang ada di dunia ({0}). Kalau beneran punya, kamu nggak butuh kalkulator, tinggal beli satu kota.': '', // EN: That's more than all the BTC in the world ({0}). If you really had that much, you wouldn't need a calculator. You'd just buy a city.
    'Saldo atau nomor telepon?': '', // EN: Balance or phone number?
    'Kamu ngetik {0} BTC, padahal seluruh BTC di bumi cuma {1}. Ngetiknya kebanyakan nol, Bang.': '', // EN: You typed {0} BTC, but all the BTC on Earth is only {1}. Too many zeros, buddy.
    'Borongnya kebanyakan, Bos': '', // EN: Easy on the shopping spree, boss
    'Itu udah lebih dari seluruh BTC yang beredar. Sisanya buat siapa? Orang lain juga pengen kaya, Bang.': '', // EN: That's already more than all the BTC in circulation. What's left for everyone else? Other people want to get rich too.
    'Ini mimpi atau kalkulator?': '', // EN: Is this a dream or a calculator?
    'Coba cubit pipi dulu. Seluruh BTC dunia cuma {0}, jadi saldo {1} itu cuma ada di imajinasimu yang lagi liburan.': '', // EN: Go pinch yourself. All the BTC in the world is only {0}, so a balance of {1} only exists in your imagination, which is on vacation.
    'Stok BTC-nya habis duluan': '', // EN: BTC is sold out
    'BTC dicetak maksimal 21 juta, titik. Mau {0}? Nggak ada, Bang. Nggak bisa nawar, nggak bisa pesan indent.': '', // EN: BTC is capped at 21 million, period. You want {0}? Doesn't exist. No haggling, no pre-orders.
    'Ini mah bukan Bitcoin lagi': '', // EN: That's not Bitcoin anymore
    'Batasnya 21 juta dari dulu, nggak pernah naik, nggak ada promo akhir tahun. Angka {0} itu cuma ada di khayalan.': '', // EN: The cap has been 21 million from day one. No increase, no year-end sale. {0} only exists in your head.
    'Jangan bikin penambang ketawa': '', // EN: Don't make the miners laugh
    'Bitcoin sepanjang masa cuma 21 juta. Kamu ngetik {0}. Penambangnya aja bakal nanya, itu dari mana, Bang?': '', // EN: There will only ever be 21 million bitcoin. You typed {0}. Even the miners would ask: where did that come from?
    'Sampai kiamat juga nggak ada segitu': '', // EN: Not even by doomsday
    'BTC terakhir baru selesai ditambang sekitar tahun 2140 dan totalnya tetap 21 juta. Jadi {0} itu fiksi, fiksi ilmiah malah.': '', // EN: The last BTC won't be mined until around the year 2140, and the total stays at 21 million. So {0} is fiction. Science fiction, even.
    'Tiga kali, Bos!': '', // EN: Three times, boss!
    'Kalkulator ini bukan tempat halu. Semua isian kuhapus jadi 0. Balik lagi kalau udah ingat angka yang sehat.': '', // EN: This calculator is not a place for fantasies. I've reset everything to 0. Come back when you remember some sane numbers.
  },
};
