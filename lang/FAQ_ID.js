// Glosarium halaman /learn: [istilah, penjelasan]
export default {
  title: "Belajar Bitcoin",
  intro: "Penjelasan sederhana untuk semua istilah di web ini.",
  search: "Cari istilah, misalnya mempool",
  empty: "Istilah tidak ditemukan.",
  cats: [
    ["Dasar", [
      ["Apa itu Bitcoin?", "Uang digital yang berjalan di jaringan publik tanpa perantara bank. Jumlahnya dibatasi 21 juta."],
      ["Satoshi (sat)", "Satuan terkecil. 1 BTC = 100.000.000 sat."],
      ["Address", "Tujuan untuk menerima bitcoin, mirip nomor rekening. Aman untuk dibagikan."],
      ["Private key dan seed phrase", "Rahasia yang menguasai dana Anda. Jangan berikan ke siapa pun, termasuk web ini."],
      ["Wallet", "Aplikasi atau perangkat yang menyimpan kunci dan menandatangani transaksi."],
      ["UTXO", "Potongan bitcoin yang belum dipakai. Saldo Anda adalah jumlah semua UTXO."]
    ]],
    ["Transaksi dan fee", [
      ["Transaksi dan TXID", "Pengiriman bitcoin. TXID adalah nomor uniknya."],
      ["Input dan output", "Input adalah koin yang dipakai; output adalah tujuannya, termasuk kembalian."],
      ["Mempool", "Ruang tunggu transaksi yang belum masuk block."],
      ["Konfirmasi", "Transaksi yang masuk block punya 1 konfirmasi. Tiap block baru menambah satu."],
      ["Fee dan sat/vB", "Biaya untuk miner, dihitung satoshi per virtual byte. Makin tinggi biasanya makin cepat."],
      ["vByte dan weight", "Ukuran transaksi. Satu block memuat maksimal 4.000.000 weight unit."],
      ["High, Medium, Low", "Perkiraan fee rate untuk konfirmasi cepat atau lambat. Bukan jaminan."],
      ["RBF (replacement)", "Mengirim ulang transaksi yang belum terkonfirmasi dengan fee lebih tinggi."]
    ]],
    ["Block dan mining", [
      ["Block dan block height", "Kumpulan transaksi. Height adalah urutannya di blockchain."],
      ["Block hash", "Sidik jari sebuah block."],
      ["Mining dan mining pool", "Komputer bersaing menambah block. Pool menggabungkan tenaga dan membagi hasilnya."],
      ["Hashrate", "Total daya komputasi yang mengamankan jaringan."],
      ["Penyesuaian difficulty", "Tiap 2.016 block kesulitan diubah agar jarak block tetap sekitar 10 menit."],
      ["Reward block", "Koin baru (subsidi) ditambah fee transaksi, diterima miner."],
      ["Halving", "Tiap 210.000 block subsidi dipotong setengah. Saat ini 3,125 BTC."],
      ["Keberuntungan pool", "Block yang didapat dibanding perkiraan dari hashrate pool. 100% berarti sesuai."],
      ["Kesehatan block", "Seberapa mirip isi block dengan prediksi dari mempool."],
      ["Nonce dan Merkle root", "Nonce adalah angka yang diubah-ubah miner; Merkle root merangkum semua transaksi block."]
    ]],
    ["Lightning Network", [
      ["Lightning Network", "Lapisan di atas Bitcoin untuk pembayaran cepat dan murah."],
      ["Node dan channel", "Node adalah komputer di jaringan; channel adalah jalur pembayaran antara dua node."],
      ["Capacity", "Jumlah BTC yang dikunci di channel publik."],
      ["Base fee dan fee rate", "Biaya tetap ditambah biaya sebanding jumlah yang diteruskan."],
      ["Clearnet dan Tor", "Koneksi internet biasa, atau jaringan penyamar identitas."]
    ]],
    ["Menggunakan web ini", [
      ["Explorer", "Cari address, TXID, block hash atau block height."],
      ["Konverter", "Mengubah BTC, sat dan mata uang lokal. Kursnya perkiraan."],
      ["“2 menit lalu” dan real-time", "Waktu menunjukkan kapan data harga dan fee terakhir diperbarui. Real-time berarti block dan transaksi baru masuk otomatis."]
    ]],
  ],
};
