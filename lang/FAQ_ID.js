// Konten halaman /knowledge
export default {
 "title": "Basis Pengetahuan",
 "intro": "Rujukan istilah Bitcoin dan data yang ditampilkan di situs ini.",
 "search": "Cari istilah",
 "empty": "Istilah tidak ditemukan.",
 "toc": "Kategori",
 "open": "Buka semua",
 "close": "Tutup semua",
 "cats": [
  [
   "Dasar",
   [
    [
     "Bitcoin",
     "Bitcoin adalah mata uang digital yang berjalan di jaringan terbuka tanpa bank maupun pengelola pusat. Jumlahnya dibatasi sebanyak 21 juta koin."
    ],
    [
     "Satoshi",
     "Satoshi adalah satuan terkecil bitcoin. Satu bitcoin setara dengan 100.000.000 satoshi."
    ],
    [
     "Address",
     "Address adalah tujuan untuk menerima bitcoin. Anda dapat memberikannya kepada pengirim, seperti halnya nomor rekening."
    ],
    [
     "Private key dan seed phrase",
     "Keduanya merupakan kunci rahasia atas dana Anda. Jangan berikan kepada siapa pun. Situs ini tidak pernah memintanya."
    ],
    [
     "Wallet",
     "Wallet adalah aplikasi atau perangkat yang menyimpan kunci dan menandatangani transaksi Anda."
    ],
    [
     "UTXO",
     "UTXO adalah bitcoin dari suatu transaksi yang belum dibelanjakan. Saldo sebuah address merupakan jumlah seluruh UTXO miliknya."
    ]
   ]
  ],
  [
   "Transaksi dan Fee",
   [
    [
     "Transaksi dan TXID",
     "Transaksi memindahkan bitcoin dari satu pihak ke pihak lain. Setiap transaksi memiliki nomor identitas unik yang disebut TXID."
    ],
    [
     "Input dan output",
     "Input adalah dana yang dibelanjakan. Output adalah tujuan pengiriman, termasuk kembalian untuk pengirim."
    ],
    [
     "Mempool",
     "Mempool menampung transaksi yang sudah disiarkan tetapi belum masuk ke dalam block."
    ],
    [
     "Konfirmasi",
     "Transaksi memperoleh konfirmasi pertama saat masuk ke dalam block. Setiap block berikutnya menambah satu konfirmasi."
    ],
    [
     "Fee rate",
     "Fee rate dihitung dalam satoshi per virtual byte dan ditulis sat/vB. Fee rate yang lebih tinggi umumnya lebih cepat dikonfirmasi."
    ],
    [
     "Virtual size dan weight",
     "Keduanya menunjukkan besarnya ruang block yang dipakai sebuah transaksi. Satu block dibatasi 4.000.000 weight unit."
    ],
    [
     "High, Medium dan Low",
     "Ketiganya adalah perkiraan fee rate untuk kecepatan konfirmasi yang berbeda. Angka tersebut bukan jaminan."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee memungkinkan transaksi yang belum dikonfirmasi dikirim ulang dengan fee lebih tinggi."
    ]
   ]
  ],
  [
   "Block dan Mining",
   [
    [
     "Block dan block height",
     "Block adalah kumpulan transaksi yang telah dikonfirmasi. Block height menunjukkan urutannya di blockchain."
    ],
    [
     "Block hash",
     "Block hash adalah sidik digital yang unik bagi setiap block."
    ],
    [
     "Mining dan mining pool",
     "Para miner bersaing menambahkan block baru. Mining pool menggabungkan daya komputasi banyak miner dan membagi hasilnya."
    ],
    [
     "Hashrate",
     "Hashrate adalah total daya komputasi yang mengamankan jaringan."
    ],
    [
     "Penyesuaian difficulty",
     "Setiap 2.016 block, jaringan menyesuaikan difficulty agar block tetap hadir kira-kira setiap sepuluh menit."
    ],
    [
     "Reward block",
     "Miner sebuah block menerima koin baru, yang disebut subsidi, beserta fee transaksi."
    ],
    [
     "Halving",
     "Subsidi dipotong setengah setiap 210.000 block. Saat ini nilainya 3,125 BTC."
    ],
    [
     "Keberuntungan pool",
     "Nilai ini membandingkan block yang ditemukan sebuah pool dengan perkiraan berdasarkan hashrate. Angka 100% berarti sesuai perkiraan."
    ],
    [
     "Kesehatan block",
     "Nilai ini menunjukkan kemiripan isi block dengan block yang diperkirakan dari mempool."
    ],
    [
     "Nonce dan Merkle root",
     "Nonce adalah angka yang diubah miner saat mencari hash yang sah. Merkle root merangkum seluruh transaksi dalam block."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "Lightning Network adalah lapisan kedua di atas Bitcoin untuk pembayaran yang cepat dan murah."
    ],
    [
     "Node dan channel",
     "Node adalah komputer yang ikut dalam jaringan. Channel adalah jalur pembayaran antara dua node."
    ],
    [
     "Capacity",
     "Capacity adalah jumlah bitcoin yang ditempatkan pada channel publik."
    ],
    [
     "Base fee dan fee proporsional",
     "Node perantara dapat mengenakan biaya tetap, ditambah biaya sesuai besarnya pembayaran."
    ],
    [
     "Clearnet dan Tor",
     "Clearnet adalah koneksi internet biasa. Tor adalah jaringan yang menyamarkan lokasi penggunanya."
    ]
   ]
  ],
  [
   "Menggunakan Situs Ini",
   [
    [
     "Explorer",
     "Gunakan Explorer untuk mencari address, TXID, block hash atau block height."
    ],
    [
     "Konverter",
     "Konverter menghitung nilai antara bitcoin, satoshi dan mata uang lokal. Kurs yang ditampilkan berupa perkiraan."
    ],
    [
     "Waktu pembaruan dan real-time",
     "Waktu menunjukkan kapan data harga dan fee terakhir diperbarui. Real-time berarti block dan transaksi baru muncul secara otomatis."
    ]
   ]
  ]
 ]
};
