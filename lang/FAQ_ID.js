// Konten halaman /knowledge
export default {
 "title": "Basis Pengetahuan",
 "intro": "Rujukan istilah Bitcoin dan data yang ditampilkan di situs ini, dengan bahasa sederhana. Tidak perlu latar belakang teknis.",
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
     "Bitcoin adalah mata uang digital yang berjalan di jaringan komputer terbuka, tanpa bank maupun pengelola pusat. Siapa pun boleh ikut serta, dan aturannya dijalankan oleh perangkat lunak yang dapat diperiksa semua orang.\nJumlah bitcoin yang akan pernah ada sedikit di bawah 21 juta koin (bukan tepat 21 juta karena pembulatan subsidi block). Koin baru dibuat dengan jadwal tetap yang makin melambat (lihat Halving), sehingga Bitcoin tidak bisa dicetak sesuka hati."
    ],
    [
     "Blockchain",
     "Blockchain adalah buku besar publik yang mencatat seluruh transaksi Bitcoin sejak awal. Transaksi dikelompokkan ke dalam block, dan setiap block terhubung ke block sebelumnya sehingga membentuk rantai.\nKarena tiap block bergantung pada block sebelumnya, mengubah catatan lama berarti harus mengulang seluruh kerja setelahnya. Itu sebabnya riwayat transaksi praktis mustahil dipalsukan."
    ],
    [
     "Desentralisasi",
     "Desentralisasi berarti tidak ada satu perusahaan, pemerintah, atau orang yang mengendalikan Bitcoin. Ribuan komputer independen (node) menyimpan salinan buku besar dan memeriksa aturan yang sama.\nJika satu pihak mati atau berbuat curang, jaringan tetap berjalan."
    ],
    [
     "Full node",
     "Full node adalah komputer yang mengunduh seluruh blockchain dan memeriksa setiap block dan transaksi berdasarkan aturan Bitcoin secara mandiri. Node juga meneruskan transaksi dan block ke node lain.\nDengan menjalankan node sendiri, Anda dapat memverifikasi pembayaran tanpa mempercayai pihak lain. Situs ini mengambil data dari penyedia data publik, jadi Anda tidak perlu menjalankan node untuk memakainya."
    ],
    [
     "Suplai Bitcoin",
     "Suplai maksimum adalah jumlah bitcoin terbanyak yang pernah bisa ada (sedikit di bawah 21 juta). Suplai beredar adalah jumlah yang sudah ditambang sejauh ini.\nSuplai beredar juga menghitung koin yang hilang atau tidak aktif, misalnya karena pemiliknya kehilangan kunci, sehingga koin yang benar-benar bisa diperdagangkan lebih sedikit."
    ],
    [
     "Satoshi",
     "Satoshi (sat) adalah satuan terkecil bitcoin. Satu bitcoin setara dengan 100.000.000 satoshi.\nBayangkan satu bitcoin sebagai lembaran uang besar dan satoshi sebagai pecahan terkecilnya: seratus juta potongan kecil. Fee di situs ini ditampilkan dalam satoshi karena angkanya lebih mudah dibaca."
    ],
    [
     "Address",
     "Address Bitcoin adalah deretan huruf dan angka yang Anda berikan kepada orang lain agar mereka dapat mengirim bitcoin kepada Anda. Address dibuat dari kunci wallet Anda dan aman dibagikan, karena tidak membuka private key Anda.\nAddress bukan rekening bank: tidak ada yang mendaftarkannya, dan satu wallet dapat membuat banyak address. Wallet biasanya memakai address baru untuk setiap pembayaran demi privasi, jadi satu address belum tentu berarti satu orang atau satu wallet."
    ],
    [
     "Public key",
     "Public key dihasilkan dari private key dengan matematika yang hanya bisa dihitung satu arah. Address dibuat dari public key (atau script), dan public key memungkinkan siapa pun memeriksa bahwa sebuah tanda tangan itu asli.\nAman dibagikan: tidak ada yang bisa menghitung private key dari public key."
    ],
    [
     "Private key",
     "Private key adalah angka rahasia yang membuktikan Anda memiliki bitcoin dan mengizinkan pembelanjaannya. Siapa pun yang memegang kuncinya menguasai koinnya, dan tidak ada bank yang bisa dihubungi jika kunci dicuri.\nJangan pernah membagikannya, mengetiknya di situs web, atau mengirimkannya kepada siapa pun. Situs ini tidak pernah memintanya."
    ],
    [
     "Seed phrase",
     "Seed phrase (frasa pemulihan) adalah daftar 12 atau 24 kata yang dapat membuat ulang seluruh private key sebuah wallet. Ini adalah cadangan Anda: jika ponsel atau perangkat hilang, wallet dapat dipulihkan di perangkat baru dengan kata-kata ini.\nSiapa pun yang memegang kata-kata itu dapat mengambil dana Anda. Tulis di kertas atau logam, simpan secara offline, dan jangan pernah dibagikan atau difoto. Petugas dukungan yang asli maupun situs web mana pun tidak akan pernah membutuhkannya."
    ],
    [
     "Wallet",
     "Wallet adalah aplikasi atau perangkat yang mengelola kunci Anda, menampilkan saldo, serta membuat dan menandatangani transaksi. Bitcoin Anda tidak tersimpan di dalam wallet: bitcoin tercatat di blockchain, dan wallet menyimpan kunci yang memungkinkan Anda memindahkannya.\nPada wallet swakelola (termasuk hardware wallet) Anda memegang kuncinya sendiri. Pada wallet kustodian, misalnya akun di exchange, sebuah perusahaan memegang kunci untuk Anda. Ada pepatah populer tentang perbedaan ini: 'Not your keys, not your coins'."
    ],
    [
     "UTXO",
     "UTXO (unspent transaction output) adalah sejumlah bitcoin yang sudah diterima dan belum dibelanjakan. Saldo sebuah wallet adalah jumlah seluruh UTXO yang dikuasainya, dan saldo sebuah address adalah jumlah UTXO yang terkunci pada address itu.\nBayangkan UTXO seperti lembaran uang di dompet fisik: jika Anda berutang 7 dan hanya punya selembar 10, Anda menyerahkan seluruh lembaran itu dan menerima kembalian 3. Bitcoin bekerja sama (lihat Change address)."
    ]
   ]
  ],
  [
   "Transaksi dan Fee",
   [
    [
     "Transaksi dan TXID",
     "Transaksi memindahkan bitcoin dari satu atau beberapa pengirim ke satu atau beberapa penerima. Transaksi ditandatangani dengan private key pengirim, disiarkan ke jaringan, lalu dicatat dalam sebuah block.\nSetiap transaksi punya nomor identitas unik bernama TXID (kode 64 karakter). Anggap saja nomor struk: tempelkan di Explorer untuk melihat status dan rinciannya."
    ],
    [
     "Input dan output",
     "Input adalah koin yang dibelanjakan sebuah transaksi (masing-masing menunjuk ke output sebelumnya). Output adalah tujuan koin: penerima dan, biasanya, satu output lagi yang mengembalikan kembalian kepada pengirim.\nFee adalah selisih antara total input dan total output. Selisih itu menjadi milik miner."
    ],
    [
     "Change address",
     "Saat Anda membelanjakan UTXO yang lebih besar dari jumlah yang ingin dikirim, sisanya harus pergi ke suatu tempat. Wallet Anda otomatis mengirimkannya kembali ke address baru milik Anda sendiri, yang disebut change address.\nDi Explorer, sebuah transaksi sering menampilkan dua output: satu untuk penerima dan satu kembali ke pengirim sebagai kembalian. Ini normal dan bukan dana yang hilang."
    ],
    [
     "Transaksi belum terkonfirmasi",
     "Transaksi belum terkonfirmasi sudah disiarkan tetapi belum masuk ke dalam block, sehingga menunggu di mempool. Disebut juga transaksi tertunda (pending) atau transaksi zero-confirmation (0-conf).\nSelama belum terkonfirmasi, transaksi masih bisa gugur atau diganti, jadi untuk jumlah besar lebih aman menunggu konfirmasi."
    ],
    [
     "Mempool",
     "Mempool (memory pool) adalah ruang tunggu transaksi yang sudah disiarkan tetapi belum masuk ke dalam block. Setiap node menyimpan salinannya sendiri, sehingga isi mempool bisa sedikit berbeda antar node.\nMiner umumnya memilih transaksi dengan fee rate tertinggi lebih dulu. Saat banyak orang bertransaksi bersamaan, mempool membesar dan menunggu menjadi lebih lama dan lebih mahal."
    ],
    [
     "Ukuran mempool",
     "Ukuran mempool adalah banyaknya data yang menunggu konfirmasi, biasanya dalam juta virtual byte (MvB), bersama jumlah transaksi yang belum terkonfirmasi. Mempool yang besar berarti persaingan ruang block makin ketat, yang umumnya mendorong fee naik.\nSatu block berisi sekitar 1 MvB, jadi mempool 10 MvB setara kira-kira sepuluh block transaksi yang antre."
    ],
    [
     "Konfirmasi",
     "Transaksi memperoleh konfirmasi pertama saat masuk ke dalam block. Setiap block baru di atasnya menambah satu konfirmasi.\nSemakin banyak konfirmasi, semakin sulit dibatalkan. Banyak layanan menerima pembayaran setelah 1 sampai 6 konfirmasi tergantung jumlahnya; enam (sekitar satu jam) adalah standar tradisional untuk jumlah besar."
    ],
    [
     "Fee transaksi",
     "Fee transaksi adalah biaya yang Anda bayarkan kepada miner agar transaksi dimasukkan ke dalam block. Dibayar dengan bitcoin (sering ditampilkan dalam satoshi) dan bukan persentase dari jumlah yang dikirim.\nMengirim jumlah kecil atau besar biayanya sama jika ukuran transaksinya sama. Fee bergantung pada ruang block yang dipakai transaksi dan seberapa ramai jaringan: fee = fee rate x virtual size."
    ],
    [
     "Fee rate",
     "Fee rate adalah harga per satuan ruang block, dihitung dalam satoshi per virtual byte (sat/vB). Miner mengurutkan transaksi menurut fee rate, jadi fee rate yang lebih tinggi umumnya lebih cepat dikonfirmasi.\nContoh: transaksi 140 vB dengan 10 sat/vB membayar 1.400 satoshi."
    ],
    [
     "Virtual size dan weight",
     "Weight menunjukkan besarnya ruang block yang dipakai sebuah transaksi, dengan data dasar dan data witness (tanda tangan) dihitung berbeda. Virtual size (vsize) diturunkan dari weight: vsize = weight / 4, diukur dalam virtual byte (vB). Fee dihitung berdasarkan vsize.\nSatu block maksimal berisi 4.000.000 weight unit, sekitar 1.000.000 vB. Ukuran transaksi bergantung pada jumlah input dan output, bukan pada besarnya bitcoin yang dipindahkan."
    ],
    [
     "High, Medium, Low dan No Priority",
     "Ini adalah tingkat perkiraan fee di situs ini untuk kecepatan konfirmasi yang berbeda: High menargetkan block berikutnya, Medium sekitar 30 menit, Low sekitar satu jam, dan No Priority untuk yang bisa menunggu jauh lebih lama. Ini bukan kategori resmi Bitcoin.\nAngkanya berdasarkan kondisi jaringan terbaru dan hanya perkiraan. Tidak ada yang bisa menjamin waktu konfirmasi, karena lonjakan transaksi bisa mengubah keadaan dalam hitungan menit."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee (RBF) memungkinkan transaksi yang belum terkonfirmasi diganti dengan versi baru yang membelanjakan setidaknya satu koin yang sama dan membayar fee lebih tinggi. Hanya salah satu dari keduanya yang bisa terkonfirmasi. RBF terutama dipakai untuk mempercepat transaksi yang tertahan karena fee-nya terlalu rendah.\nPengganti harus mengikuti aturan kebijakan node, misalnya membayar lebih dari yang asli. Transaksi yang memberi sinyal boleh diganti disebut opt-in RBF; sebagian node juga menerima penggantian tanpa sinyal itu, yang disebut full-RBF. Karena bergantung pada kebijakan tiap node, penggantian tidak dijamin diterima di mana-mana."
    ],
    [
     "CPFP",
     "Child Pays For Parent (CPFP) adalah cara lain untuk melepaskan transaksi yang tertahan. Jika sebuah transaksi menunggu karena fee-nya terlalu rendah, penerimanya (atau pengirimnya, lewat output kembalian) dapat membuat transaksi 'anak' yang membelanjakan outputnya dan membayar fee tinggi. Miner lalu menilai transaksi induk dan anak bersama-sama, sehingga memasukkan keduanya menjadi menguntungkan.\nBerbeda dari RBF, CPFP tidak mengganti apa pun: transaksi aslinya tetap sama."
    ],
    [
     "Double spending",
     "Double spending berarti mencoba membelanjakan koin yang sama dua kali dalam dua transaksi berbeda. Bitcoin mencegahnya: jaringan hanya menerima satu transaksi, yaitu yang lebih dulu terkonfirmasi, dan menolak yang bertentangan.\nInilah sebabnya transaksi belum terkonfirmasi memiliki sedikit risiko (pengirim bisa mencoba menggantinya) dan mengapa menunggu konfirmasi melindungi penerima."
    ],
    [
     "Dust",
     "Dust adalah output bernilai sangat kecil sehingga biaya membelanjakannya lebih besar dari nilainya. Node biasanya menolak meneruskan transaksi yang membuat output dust.\nSebelum mengirim jumlah yang sangat kecil, periksa fee: jika fee lebih besar dari jumlah yang dikirim, tidak masuk akal."
    ],
    [
     "SegWit",
     "SegWit (Segregated Witness) adalah pembaruan tahun 2017 yang menyimpan data tanda tangan terpisah dari bagian transaksi lainnya dan menghitungnya dengan diskon pada weight. Transaksi yang memakainya (address berawalan bc1q) lebih kecil, sehingga biasanya membayar fee lebih rendah dibanding jenis address lama seperti yang berawalan 1."
    ],
    [
     "Taproot",
     "Taproot adalah pembaruan yang aktif sejak 2021 (address berawalan bc1p). Taproot meningkatkan privasi dan efisiensi, terutama untuk syarat pembelanjaan yang rumit: transaksi kompleks, seperti multisignature, dapat tampak seperti pembayaran biasa di blockchain."
    ],
    [
     "Multisignature",
     "Wallet multisignature (multisig) memerlukan lebih dari satu kunci untuk menyetujui pembayaran, misalnya 2 dari 3. Ini melindungi dari kehilangan atau pencurian satu kunci. Explorer menandai output seperti ini, misalnya 'Multisig 2 dari 3'."
    ]
   ]
  ],
  [
   "Block dan Mining",
   [
    [
     "Block dan block height",
     "Block adalah kumpulan transaksi yang telah dikonfirmasi, ditambahkan ke blockchain kira-kira setiap sepuluh menit. Block height menunjukkan urutannya di rantai: block paling pertama (genesis) punya height 0 dan setiap block baru menambah satu.\nHeight berguna untuk menyebut sebuah block, dan juga untuk mengukur waktu: halving dan penyesuaian difficulty terjadi pada height tertentu."
    ],
    [
     "Block hash",
     "Block hash adalah sidik digital yang unik bagi setiap block. Mengubah satu detail kecil saja pada block menghasilkan hash yang sama sekali berbeda. Setiap block memuat hash block sebelumnya, dan itulah yang menghubungkan block menjadi rantai.\nBlock hash diawali banyak angka nol, yang menjadi bukti bahwa miner telah melakukan kerja yang disyaratkan."
    ],
    [
     "Block timestamp",
     "Block timestamp adalah waktu yang dicatat miner pada header block. Nilainya perkiraan, bukan tepat: aturan mengizinkan sedikit toleransi, sehingga timestamp bisa sedikit meleset dan tidak selalu berurutan ketat. Cukup akurat untuk mengetahui kira-kira kapan block ditemukan."
    ],
    [
     "Ukuran block dan weight block",
     "Weight block adalah batas yang berlaku: 4.000.000 weight unit per block. Ukuran block adalah jumlah data dalam byte. Karena SegWit, satu block dapat berisi lebih dari 1 MB data mentah, meski block yang umum berukuran sekitar 1 sampai 2 MB.\nHalaman Mining menampilkan keduanya."
    ],
    [
     "Coinbase transaction",
     "Coinbase transaction adalah transaksi pertama dalam setiap block. Transaksi ini tidak punya input biasa: ia menciptakan subsidi block sesuai aturan dan membayarkannya, bersama seluruh fee, kepada miner. Tidak ada hubungannya dengan exchange bernama Coinbase."
    ],
    [
     "Mining dan mining pool",
     "Mining adalah proses ketika komputer (miner) bersaing menambahkan block berikutnya. Mereka mencoba angka berulang kali sampai hash block memenuhi target yang sangat sulit. Ini memerlukan listrik dan perangkat keras sungguhan, yang justru mengamankan jaringan, dan pemenangnya memperoleh reward block.\nKarena satu miner jarang menang, kebanyakan miner bergabung ke mining pool: kelompok yang menggabungkan daya komputasi dan membagi hasil sesuai kontribusi tiap anggota. Peringkat pool di situs ini menunjukkan pool mana yang paling banyak menemukan block."
    ],
    [
     "Hashrate",
     "Hashrate adalah total daya komputasi yang mengamankan jaringan, diukur dalam hash per detik (EH/s berarti exahash: satu miliar miliar per detik). Hashrate yang lebih tinggi berarti keamanan lebih kuat, karena menyerang jaringan memerlukan lebih banyak perangkat dan energi.\nHashrate tidak bisa diukur langsung; nilainya diperkirakan dari block yang ditemukan."
    ],
    [
     "Difficulty dan penyesuaian difficulty",
     "Difficulty menentukan seberapa sulit menemukan block yang sah. Setiap 2.016 block (sekitar dua minggu), jaringan menyesuaikannya: jika block datang lebih cepat dari sepuluh menit rata-rata, difficulty naik; jika lebih lambat, difficulty turun.\nDengan begitu block tetap hadir kira-kira setiap sepuluh menit, berapa pun miner yang bergabung atau keluar."
    ],
    [
     "Reward block",
     "Reward block adalah penghasilan miner untuk sebuah block: subsidi (bitcoin baru) ditambah seluruh fee transaksi di dalam block. Subsidi block saat ini 3,125 BTC, setelah halving 2024, dan akan dikurangi lagi pada halving berikutnya.\nSeiring subsidi mengecil dari tahun ke tahun, fee diperkirakan menjadi bagian yang lebih besar dari pendapatan miner."
    ],
    [
     "Halving",
     "Halving memotong subsidi block menjadi setengah setiap 210.000 block (sekitar empat tahun sekali). Inilah yang membuat bitcoin baru makin langka dan menjaga total suplai tetap terbatas.\nHalaman Mining menampilkan sisa block menuju halving berikutnya beserta perkiraan tanggalnya."
    ],
    [
     "Keberuntungan pool",
     "Nilai ini membandingkan block yang benar-benar ditemukan sebuah mining pool dengan jumlah yang diperkirakan dari porsi hashrate-nya dalam periode tertentu. Angka 100% berarti sesuai perkiraan; di atas 100% berarti lebih banyak dari perkiraan, di bawahnya berarti lebih sedikit.\nMenemukan block itu acak, seperti melempar koin: pool yang bekerja sempurna pun bisa beruntung atau sial berhari-hari. Nilai ini mencerminkan variasi statistik, belum tentu kualitas pool, dan dalam jangka panjang cenderung mendekati 100%."
    ],
    [
     "Kesehatan block",
     "Kesehatan block adalah metrik yang ditampilkan di situs ini; bukan istilah protokol Bitcoin. Nilainya membandingkan transaksi dalam block yang sudah ditambang dengan transaksi yang diperkirakan dari mempool sebelum block ditemukan. Nilai tinggi berarti isi block sangat mirip dengan perkiraan.\nNilai yang lebih rendah tidak berarti ada yang salah. Miner bisa memilih transaksi dengan cara berbeda, memasukkan transaksi yang tidak pernah terlihat publik, atau mempool memang sudah berubah."
    ],
    [
     "Nonce dan Merkle root",
     "Nonce adalah angka yang diubah miner berulang kali saat mencari hash yang memenuhi target; menemukannya adalah 'kerja' dalam mining. Merkle root adalah satu sidik jari yang merangkum seluruh transaksi dalam block: jika satu transaksi berubah, Merkle root ikut berubah."
    ],
    [
     "Chain reorganization dan stale block",
     "Kadang dua miner menemukan block yang sah hampir bersamaan. Jaringan sementara punya dua versi yang bersaing, dan ketika block berikutnya dibangun di atas salah satunya, yang lain dibuang. Perpindahan ini disebut chain reorganization (reorg), dan block yang dibuang disebut stale block. Transaksinya kembali ke mempool kecuali sudah ada di block yang menang.\nReorganisasi yang dalam sangat jarang terjadi, itulah sebabnya makin banyak konfirmasi makin aman."
    ],
    [
     "Transaction throughput",
     "Throughput adalah jumlah transaksi yang dapat diproses jaringan dalam waktu tertentu. Di blockchain itu sendiri, jumlahnya dibatasi ruang block: kira-kira satu block setiap sepuluh menit, masing-masing berisi data terbatas. Ini disengaja agar menjalankan node tetap terjangkau.\nPembayaran cepat dan berjumlah besar ditangani sistem lapisan kedua seperti Lightning Network."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "Lightning Network adalah lapisan kedua di atas Bitcoin untuk pembayaran yang cepat dan murah. Alih-alih mencatat setiap pembayaran di blockchain, dua pihak membuka sebuah channel dan melakukan banyak pembayaran di antara mereka di luar blockchain; hanya pembukaan dan penutupannya yang dicatat di blockchain.\nCocok untuk pembayaran kecil sehari-hari, yang biasanya selesai dalam hitungan detik."
    ],
    [
     "Node dan channel",
     "Node adalah komputer yang ikut dalam Lightning Network. Channel adalah jalur pembayaran antara dua node, yang didukung bitcoin yang dikunci kedua pihak.\nJaringan adalah jalinan seluruh channel ini, dan pembayaran dapat melewati beberapa channel sekaligus."
    ],
    [
     "Membuka dan menutup channel",
     "Membuka channel adalah transaksi on-chain yang mengunci sejumlah bitcoin di rekening bersama dua node. Pembayaran lalu menggeser saldo bolak-balik tanpa menyentuh blockchain. Menutup channel adalah transaksi on-chain lain yang menetapkan saldo akhir di blockchain (on-chain settlement).\nKarena pembukaan dan penutupan adalah transaksi Bitcoin biasa, keduanya membayar fee Bitcoin biasa."
    ],
    [
     "Capacity",
     "Capacity sebuah channel adalah total bitcoin yang terkunci di dalamnya. Capacity jaringan yang ditampilkan di situs ini hanya total channel publik. Channel privat tidak terlihat, sehingga total sebenarnya lebih besar.\nCapacity tidak sama dengan jumlah yang dapat Anda kirim dalam satu pembayaran: lihat Likuiditas channel."
    ],
    [
     "Likuiditas channel",
     "Likuiditas adalah seberapa banyak capacity channel yang dapat dipakai di tiap arah. Outbound liquidity adalah yang dapat Anda kirim; inbound liquidity adalah yang dapat Anda terima. Jika channel berisi 1.000.000 sat dan seluruhnya ada di sisi Anda, Anda bisa mengirim tetapi belum bisa menerima.\nSaat pembayaran dilakukan, jumlah itu berpindah dari satu sisi channel ke sisi lainnya. Jadi capacity besar tidak menjamin semua pembayaran berhasil."
    ],
    [
     "Routing",
     "Jika Anda tidak punya channel langsung ke penerima, pembayaran dapat melompat melalui node lain yang channel-nya menghubungkan Anda. Ini disebut routing. Setiap node perantara dapat mengenakan fee kecil, dan wallet mencari jalurnya secara otomatis. Pembayaran gagal jika tidak ada jalur dengan likuiditas cukup."
    ],
    [
     "Invoice pembayaran",
     "Invoice Lightning adalah permintaan pembayaran yang dibuat penerima, biasanya berupa teks panjang berawalan 'ln' atau kode QR. Isinya jumlah, deskripsi, masa berlaku, dan informasi yang diperlukan untuk membayar.\nInvoice biasanya hanya untuk satu pembayaran dan kedaluwarsa dalam waktu singkat, jadi jangan memakai ulang invoice lama."
    ],
    [
     "Base fee dan fee proporsional",
     "Node perantara dapat mengenakan biaya tetap untuk setiap pembayaran yang diteruskan (base fee), ditambah biaya yang bergantung pada besarnya pembayaran (fee proporsional, dalam parts per million atau ppm).\nContoh: base fee 1 sat ditambah 100 ppm membebankan 1 + 10 = 11 sat untuk meneruskan 100.000 sat."
    ],
    [
     "Clearnet dan Tor",
     "Clearnet adalah internet biasa, tempat node terhubung lewat alamat IP publiknya, yang dapat menunjukkan kira-kira lokasinya. Tor mengalirkan lalu lintas melalui beberapa relay untuk membantu menyamarkan alamat IP dan lokasi node.\nTor meningkatkan privasi, tetapi bukan jaminan anonimitas mutlak."
    ]
   ]
  ],
  [
   "Menggunakan Situs Ini",
   [
    [
     "Explorer",
     "Gunakan Explorer untuk mencari address, TXID, block hash, atau block height. Anda dapat melihat saldo, input dan output, fee, serta konfirmasi.\nPencarian hanya diteruskan ke penyedia data publik untuk menampilkan hasil. Situs ini tidak menyimpan address maupun transaction hash yang Anda cari."
    ],
    [
     "Saldo address",
     "Saldo sebuah address adalah jumlah output yang belum dibelanjakan (UTXO) yang terkunci pada address itu. 'Total diterima' dan 'Total dikirim' menunjukkan semua yang pernah masuk dan keluar; saldo adalah selisihnya.\nSatu orang bisa memiliki banyak address, jadi saldo satu address bukan total kekayaan siapa pun."
    ],
    [
     "Status transaksi dan konfirmasi",
     "Status menunjukkan apakah transaksi Belum terkonfirmasi (masih menunggu di mempool) atau Terkonfirmasi (sudah masuk block). Jumlah konfirmasi adalah banyaknya block yang ditambahkan sejak itu, termasuk block yang memuat transaksinya."
    ],
    [
     "Estimasi fee",
     "Estimasi fee berasal dari penyedia data publik yang mempelajari mempool saat ini dan block terbaru untuk memperkirakan fee rate yang dibutuhkan agar terkonfirmasi dalam waktu tertentu. Ditampilkan sebagai High, Medium, Low dan No Priority.\nAngkanya terus berubah dan tidak dapat menjamin waktu konfirmasi."
    ],
    [
     "Konverter",
     "Konverter menghitung nilai antara bitcoin, satuan yang lebih kecil (seperti satoshi), dan mata uang lokal, serta menyediakan kalkulator biaya kirim bitcoin. Kurs yang ditampilkan adalah perkiraan berdasarkan snapshot terakhir dan bisa sedikit berbeda dari yang ditawarkan exchange."
    ],
    [
     "Tag wallet",
     "Tag wallet adalah label pribadi yang dapat Anda pasang pada sebuah address di Explorer, misalnya 'Tabungan saya'. Tag hanya disimpan di browser Anda dan tidak pernah dikirim ke server, sehingga akan hilang jika Anda menghapus data browser atau memakai perangkat lain."
    ],
    [
     "Waktu pembaruan dan real-time",
     "Waktu di bagian atas halaman menunjukkan kapan data harga dan fee terakhir diperbarui; 'Data lama' berarti data sudah cukup lama tidak diperbarui. Real-time berarti block dan transaksi baru muncul otomatis tanpa perlu memuat ulang halaman."
    ]
   ]
  ]
 ]
};
