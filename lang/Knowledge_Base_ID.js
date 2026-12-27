// Konten halaman /knowledge
export default {
 "title": "Pengetahuan Dasar",
 "intro": "Rujukan istilah Bitcoin yang umum digunakan",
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
     "Bitcoin adalah mata uang digital yang berjalan di jaringan komputer terbuka, tanpa bank maupun pengelola pusat. Siapa pun boleh ikut serta, dan aturannya dijalankan oleh perangkat lunak yang dapat diperiksa semua orang.\nJumlah bitcoin yang akan pernah ada selalu sedikit di bawah 21 juta koin. Angkanya tidak tepat 21 juta karena adanya pembulatan pada subsidi block. Koin baru dibuat dengan jadwal tetap yang makin melambat, seperti dijelaskan pada bagian Halving, sehingga Bitcoin tidak dapat dicetak sesuka hati."
    ],
    [
     "Blockchain",
     "Blockchain adalah catatan publik bersama yang memuat seluruh transaksi Bitcoin sejak awal. Transaksi dikelompokkan ke dalam block, dan setiap block terhubung dengan block sebelumnya sehingga membentuk rantai.\nKarena setiap block bergantung pada block sebelumnya, mengubah catatan lama berarti harus mengulang seluruh pekerjaan setelahnya. Itulah sebabnya riwayat transaksi praktis mustahil dipalsukan."
    ],
    [
     "Desentralisasi",
     "Desentralisasi berarti tidak ada satu perusahaan, pemerintah, atau orang yang mengendalikan Bitcoin. Ribuan komputer independen, yang disebut node, menyimpan salinan buku besar dan memeriksa aturan yang sama.\nJika satu pihak berhenti beroperasi atau berbuat curang, jaringan tetap berjalan."
    ],
    [
     "Full node",
     "Full node adalah komputer yang mengunduh seluruh blockchain dan memeriksa setiap block serta transaksi berdasarkan aturan Bitcoin secara mandiri. Node juga meneruskan transaksi dan block ke node lain.\nDengan menjalankan node sendiri, Anda dapat memverifikasi pembayaran tanpa harus mempercayai pihak lain. Situs ini mengambil data dari penyedia data publik, sehingga Anda tidak perlu menjalankan node untuk menggunakannya."
    ],
    [
     "Suplai Bitcoin",
     "Suplai maksimum adalah jumlah bitcoin terbanyak yang dapat pernah ada, yaitu sedikit di bawah 21 juta. Suplai beredar adalah jumlah yang sudah ditambang hingga saat ini.\nSuplai beredar juga menghitung koin yang hilang atau tidak aktif, misalnya karena pemiliknya kehilangan kunci. Karena itu, koin yang benar-benar dapat diperdagangkan jumlahnya lebih sedikit."
    ],
    [
     "Satoshi",
     "Satoshi, yang sering disingkat sat, adalah satuan terkecil bitcoin. Satu bitcoin setara dengan 100.000.000 satoshi.\nBayangkan satu bitcoin sebagai lembar uang besar dan satoshi sebagai pecahan terkecilnya, yaitu seratus juta potongan kecil. Fee di situs ini ditampilkan dalam satoshi karena angkanya lebih mudah dibaca."
    ],
    [
     "Address",
     "Address Bitcoin adalah deretan huruf dan angka yang Anda berikan kepada orang lain agar mereka dapat mengirim bitcoin kepada Anda. Address dibuat dari kunci wallet Anda dan aman dibagikan, karena tidak membuka private key Anda.\nAddress bukan rekening bank. Tidak ada yang mendaftarkannya, dan satu wallet dapat membuat banyak address. Wallet biasanya memakai address baru untuk setiap pembayaran demi menjaga privasi, sehingga satu address belum tentu berarti satu orang atau satu wallet."
    ],
    [
     "Public key",
     "Public key dihasilkan dari private key melalui perhitungan matematika yang hanya dapat dilakukan satu arah. Address dibuat dari public key, dan public key memungkinkan siapa pun memeriksa bahwa sebuah tanda tangan itu asli.\nPublic key aman dibagikan, karena tidak ada yang dapat menghitung private key darinya."
    ],
    [
     "Private key",
     "Private key adalah angka rahasia yang membuktikan bahwa Anda memiliki bitcoin dan mengizinkan Anda membelanjakannya. Siapa pun yang memegang kunci ini menguasai koinnya, dan tidak ada bank yang dapat dihubungi jika kunci tersebut dicuri.\nJangan pernah membagikannya, mengetiknya di situs web, atau mengirimkannya kepada siapa pun. Situs ini tidak akan pernah memintanya."
    ],
    [
     "Seed phrase",
     "Seed phrase, atau frasa pemulihan, adalah daftar yang biasanya terdiri dari 12 atau 24 kata dan dapat membuat ulang seluruh private key sebuah wallet. Inilah cadangan Anda. Jika ponsel atau perangkat Anda hilang, wallet dapat dipulihkan di perangkat baru dengan kata-kata ini.\nSiapa pun yang memegang kata-kata tersebut dapat mengambil dana Anda. Tulislah di kertas atau logam, simpan secara offline, dan jangan pernah membagikan atau memotretnya. Petugas dukungan yang asli maupun situs web mana pun tidak akan pernah membutuhkannya."
    ],
    [
     "Wallet",
     "Wallet adalah aplikasi atau perangkat yang mengelola kunci Anda, menampilkan saldo, serta membuat dan menandatangani transaksi. Bitcoin Anda tidak tersimpan di dalam wallet. Bitcoin tercatat di blockchain, dan wallet menyimpan kunci yang memungkinkan Anda memindahkannya.\nPada wallet swakelola, termasuk hardware wallet, Anda memegang kunci sendiri. Pada wallet kustodian, misalnya akun di exchange, sebuah perusahaan memegang kunci untuk Anda. Ada pepatah populer yang menggambarkan perbedaan ini, yaitu not your keys, not your coins."
    ],
    [
     "UTXO",
     "UTXO, singkatan dari unspent transaction output, adalah sejumlah bitcoin yang sudah diterima dan belum dibelanjakan. Saldo sebuah wallet adalah jumlah seluruh UTXO yang dikuasainya, dan saldo sebuah address adalah jumlah UTXO yang terkunci pada address tersebut.\nBayangkan UTXO seperti lembar uang di dompet fisik. Jika Anda berutang 7 dan hanya memiliki selembar uang 10, Anda menyerahkan seluruh lembar itu dan menerima kembalian 3. Bitcoin bekerja dengan cara yang sama, seperti dijelaskan pada bagian Change address."
    ]
   ]
  ],
  [
   "Transaksi dan Fee",
   [
    [
     "Transaksi dan TXID",
     "Transaksi memindahkan bitcoin dari satu atau beberapa pengirim ke satu atau beberapa penerima. Transaksi ditandatangani dengan private key pengirim, disiarkan ke jaringan, lalu dicatat dalam sebuah block.\nSetiap transaksi memiliki nomor identitas unik yang disebut TXID, berupa kode 64 karakter. Anggap saja seperti nomor struk. Anda dapat menempelkannya di Explorer untuk melihat status dan rinciannya."
    ],
    [
     "Input dan output",
     "Input adalah koin yang dibelanjakan oleh sebuah transaksi, dan masing-masing menunjuk ke output sebelumnya. Output adalah tujuan koin, yaitu penerima dan, biasanya, satu output lagi yang mengembalikan kembalian kepada pengirim.\nFee adalah selisih antara total input dan total output. Selisih tersebut menjadi milik miner."
    ],
    [
     "Change address",
     "Saat Anda membelanjakan UTXO yang lebih besar daripada jumlah yang ingin dikirim, sisanya harus pergi ke suatu tempat. Wallet Anda otomatis mengirimkannya kembali ke address baru milik Anda sendiri, yang disebut change address.\nDi Explorer, sebuah transaksi sering menampilkan dua output, satu untuk penerima dan satu kembali kepada pengirim sebagai kembalian. Hal ini normal dan bukan berarti dana hilang."
    ],
    [
     "Transaksi belum terkonfirmasi",
     "Transaksi belum terkonfirmasi sudah disiarkan tetapi belum masuk ke dalam block, sehingga menunggu di mempool. Transaksi ini juga disebut transaksi tertunda atau transaksi zero-confirmation.\nSelama belum terkonfirmasi, transaksi masih dapat gugur atau diganti. Karena itu, untuk jumlah besar lebih aman menunggu konfirmasi."
    ],
    [
     "Mempool",
     "Mempool, singkatan dari memory pool, adalah ruang tunggu bagi transaksi yang sudah disiarkan tetapi belum masuk ke dalam block. Setiap node menyimpan salinannya sendiri, sehingga isi mempool dapat sedikit berbeda antar node.\nMiner umumnya memilih transaksi dengan fee rate tertinggi lebih dahulu. Saat banyak orang bertransaksi bersamaan, mempool membesar, dan waktu tunggu menjadi lebih lama serta lebih mahal."
    ],
    [
     "Ukuran mempool",
     "Ukuran mempool adalah jumlah data yang menunggu konfirmasi, biasanya dalam juta virtual byte atau MvB, bersama jumlah transaksi yang belum terkonfirmasi. Mempool yang besar berarti persaingan ruang block makin ketat, yang umumnya mendorong fee naik.\nSatu block berisi sekitar 1 MvB, sehingga mempool sebesar 10 MvB setara dengan kira-kira sepuluh block transaksi yang antre."
    ],
    [
     "Konfirmasi",
     "Transaksi memperoleh konfirmasi pertama saat masuk ke dalam block. Setiap block baru di atasnya menambah satu konfirmasi.\nSemakin banyak konfirmasi, semakin sulit transaksi dibatalkan. Banyak layanan menerima pembayaran setelah 1 sampai 6 konfirmasi, tergantung jumlahnya. Enam konfirmasi, yang memakan waktu sekitar satu jam, adalah standar tradisional untuk jumlah besar."
    ],
    [
     "Fee transaksi",
     "Fee transaksi adalah biaya yang Anda bayarkan kepada miner agar transaksi Anda dimasukkan ke dalam block. Fee dibayar dengan bitcoin, sering ditampilkan dalam satoshi, dan bukan persentase dari jumlah yang dikirim.\nMengirim jumlah kecil atau besar biayanya sama jika ukuran transaksinya sama. Fee bergantung pada ruang block yang dipakai transaksi dan seberapa ramai jaringan. Besarnya dihitung dengan mengalikan fee rate dengan virtual size.\nMiner akan mengambil transaksi dengan ongkos tertinggi terlebih dahulu, karena itulah yang paling menguntungkan mereka. Jika Anda ingin transaksi masuk ke block berikutnya, gunakan fee rate tertinggi yang ditampilkan di situs ini. Perlu diingat bahwa hal ini bukan jaminan. Transaksi lain dengan ongkos yang lebih tinggi bisa saja masuk setelah transaksi Anda dan akan diproses lebih dahulu. Fee yang tinggi tidak otomatis membuat transaksi masuk ke block berikutnya, tetapi hanya meningkatkan peluangnya."
    ],
    [
     "Fee rate",
     "Fee rate adalah harga yang Anda bayar untuk setiap satuan ruang yang dipakai transaksi Anda di dalam block. Satuannya adalah satoshi per virtual byte dan ditulis sat/vB. Miner mengurutkan transaksi berdasarkan fee rate, sehingga fee rate yang lebih tinggi umumnya lebih cepat dikonfirmasi.\nBerikut arti satuannya. Satoshi, yang disingkat sat, adalah pecahan terkecil bitcoin, dan satu bitcoin sama dengan 100.000.000 satoshi. Virtual byte, yang ditulis vB, adalah satuan untuk mengukur besarnya sebuah transaksi. Satuan ini mirip byte data biasa, tetapi disesuaikan agar data tanda tangan dihitung dengan diskon. Satu kvB sama dengan 1.000 vB, dan satu juta virtual byte ditulis MvB. Jadi sat/vB hanya menunjukkan berapa satoshi yang Anda bayar untuk setiap satu vB ruang block.\nBayangkan ongkos kirim paket yang dihitung berdasarkan berat. Paketnya adalah transaksi Anda, ukurannya dalam vB adalah beratnya, dan sat/vB adalah harga per kilogramnya. Transaksi yang lebih besar membayar lebih banyak secara total, meskipun fee rate-nya sama.\nContohnya, transaksi sederhana yang umum berukuran sekitar 140 vB. Pada 10 sat/vB, transaksi itu membayar 140 dikali 10, yaitu 1.400 satoshi. Pada 50 sat/vB, transaksi yang sama membayar 7.000 satoshi. Besarnya bitcoin yang Anda kirim tidak mengubah fee.\nMvB biasanya dipakai untuk menggambarkan keadaan seluruh jaringan. Satu block berisi sekitar 1 MvB, jadi ketika mempool menampilkan 10 MvB, berarti kira-kira sepuluh block transaksi sedang menunggu. Dengan kata lain, 1 MvB berarti satu juta virtual byte data."
    ],
    [
     "Virtual size dan weight",
     "Weight menunjukkan besarnya ruang block yang dipakai sebuah transaksi, dengan data dasar dan data witness, yaitu tanda tangan, dihitung secara berbeda. Virtual size atau vsize diturunkan dari weight dengan membaginya 4, dan diukur dalam virtual byte atau vB. Fee dihitung berdasarkan vsize.\nSatu block maksimal berisi 4.000.000 weight unit, atau sekitar 1.000.000 vB. Ukuran transaksi bergantung pada jumlah input dan output, bukan pada besarnya bitcoin yang dipindahkan."
    ],
    [
     "High, Medium, Low dan No Priority",
     "Ini adalah tingkat perkiraan fee di situs ini untuk kecepatan konfirmasi yang berbeda. High menargetkan block berikutnya, Medium sekitar 30 menit, Low sekitar satu jam, dan No Priority untuk yang dapat menunggu jauh lebih lama. Semua ini bukan kategori resmi Bitcoin.\nAngkanya berdasarkan kondisi jaringan terbaru dan hanya perkiraan. Tidak ada yang dapat menjamin waktu konfirmasi, karena lonjakan transaksi dapat mengubah keadaan dalam hitungan menit."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee atau RBF memungkinkan transaksi yang belum terkonfirmasi diganti dengan versi baru yang membelanjakan setidaknya satu koin yang sama dan membayar fee lebih tinggi. Hanya salah satu dari keduanya yang dapat terkonfirmasi. RBF terutama dipakai untuk mempercepat transaksi yang tertahan karena fee-nya terlalu rendah.\nPenggantinya harus mengikuti aturan kebijakan node, misalnya membayar lebih besar daripada transaksi asli. Transaksi yang memberi sinyal bahwa dirinya boleh diganti disebut opt-in RBF. Sebagian node juga menerima penggantian tanpa sinyal tersebut, yang disebut full-RBF. Karena bergantung pada kebijakan setiap node, penggantian tidak dijamin diterima di mana-mana."
    ],
    [
     "CPFP",
     "Child Pays For Parent atau CPFP adalah cara lain untuk melepaskan transaksi yang tertahan. Jika sebuah transaksi menunggu karena fee-nya terlalu rendah, penerimanya, atau pengirimnya melalui output kembalian, dapat membuat transaksi anak yang membelanjakan salah satu outputnya dan membayar fee tinggi. Miner kemudian menilai transaksi induk dan anak bersama-sama, sehingga memasukkan keduanya menjadi menguntungkan.\nBerbeda dari RBF, CPFP tidak mengganti apa pun. Transaksi aslinya tetap seperti semula."
    ],
    [
     "Double spending",
     "Double spending berarti mencoba membelanjakan koin yang sama dua kali dalam dua transaksi berbeda. Bitcoin mencegah hal ini. Jaringan hanya menerima satu transaksi, yaitu yang lebih dahulu terkonfirmasi, dan menolak yang bertentangan.\nInilah sebabnya transaksi yang belum terkonfirmasi mengandung sedikit risiko, karena pengirim dapat mencoba menggantinya, dan mengapa menunggu konfirmasi melindungi penerima."
    ],
    [
     "Dust",
     "Dust adalah output bernilai sangat kecil sehingga biaya untuk membelanjakannya lebih besar daripada nilainya. Node biasanya menolak meneruskan transaksi yang membuat output dust.\nSebelum mengirim jumlah yang sangat kecil, periksalah fee. Jika fee lebih besar daripada jumlah yang dikirim, pengiriman itu kurang masuk akal."
    ],
    [
     "OP_RETURN",
     "OP_RETURN adalah opcode Bitcoin Script yang menandai sebuah output sebagai tidak bisa dibelanjakan. Karena output ini tidak akan pernah dibelanjakan, node tidak perlu menyimpannya di UTXO set. OP_RETURN dipakai untuk menempelkan data kecil pada transaksi, seperti catatan teks, hash dokumen sebagai bukti bahwa dokumen sudah ada pada waktu tertentu, atau metadata protokol token seperti Runes, Omni Layer, dan Counterparty.\nData berada di script output setelah byte 6a. Output ini biasanya bernilai 0, dan koin yang dikirim ke sana hilang. Fee-nya dihitung seperti bagian transaksi lainnya, berdasarkan ukurannya.\nSelama bertahun-tahun, node standar hanya meneruskan data OP_RETURN hingga 80 byte. Bitcoin Core 30 menaikkan batas bawaan menjadi 100.000 byte dan mengizinkan beberapa output OP_RETURN dalam satu transaksi. Ini kebijakan relay dan bukan aturan konsensus, dan operator node bisa mengaturnya sendiri.\nSiapa saja dapat menulis apa saja di output OP_RETURN dan tidak ada yang memverifikasinya, jadi jangan membuka tautan atau mengikuti instruksi yang Anda temukan di sana."
    ],
    [
     "SegWit",
     "SegWit, singkatan dari Segregated Witness, adalah pembaruan tahun 2017 yang menyimpan data tanda tangan terpisah dari bagian transaksi lainnya dan menghitungnya dengan diskon pada weight. Transaksi yang memakainya, dengan address berawalan bc1q, berukuran lebih kecil sehingga biasanya membayar fee lebih rendah dibandingkan jenis address lama seperti yang berawalan 1."
    ],
    [
     "Taproot",
     "Taproot adalah pembaruan yang diaktifkan pada tahun 2021, dengan address berawalan bc1p. Taproot meningkatkan privasi dan efisiensi, terutama untuk syarat pembelanjaan yang rumit. Transaksi yang kompleks, seperti multisignature, dapat tampak seperti pembayaran biasa di blockchain."
    ],
    [
     "Multisignature",
     "Wallet multisignature, atau multisig, memerlukan lebih dari satu kunci untuk menyetujui sebuah pembayaran, misalnya 2 dari 3 kunci. Cara ini melindungi dari kehilangan atau pencurian satu kunci. Explorer menandai output seperti ini, misalnya sebagai Multisig 2 dari 3."
    ]
   ]
  ],
  [
   "Block dan Mining",
   [
    [
     "Block dan block height",
     "Block adalah kumpulan transaksi yang telah dikonfirmasi dan ditambahkan ke blockchain kira-kira setiap sepuluh menit. Block height menunjukkan urutannya di dalam rantai. Block paling pertama, yang disebut genesis block, memiliki height 0, dan setiap block baru menambah satu.\nHeight berguna untuk menyebut sebuah block, dan juga untuk mengukur waktu, karena halving dan penyesuaian difficulty terjadi pada height tertentu."
    ],
    [
     "Block hash",
     "Block hash adalah sidik digital yang unik bagi setiap block. Mengubah satu detail kecil saja pada block akan menghasilkan hash yang sama sekali berbeda. Setiap block memuat hash dari block sebelumnya, dan itulah yang menghubungkan block menjadi rantai.\nBlock hash diawali banyak angka nol, yang menjadi bukti bahwa miner telah melakukan pekerjaan yang disyaratkan."
    ],
    [
     "Block timestamp",
     "Block timestamp adalah waktu yang dicatat miner pada header block. Nilainya berupa perkiraan, bukan waktu yang tepat. Aturan mengizinkan sedikit toleransi, sehingga timestamp dapat sedikit meleset dan tidak selalu berurutan ketat. Meski begitu, nilainya cukup akurat untuk mengetahui kira-kira kapan sebuah block ditemukan."
    ],
    [
     "Ukuran block dan weight block",
     "Weight block adalah batas yang berlaku, yaitu 4.000.000 weight unit per block. Ukuran block adalah jumlah data dalam byte. Berkat SegWit, satu block dapat berisi lebih dari 1 MB data mentah, meskipun block yang umum berukuran sekitar 1 sampai 2 MB.\nHalaman Mining menampilkan keduanya."
    ],
    [
     "Coinbase transaction",
     "Coinbase transaction adalah transaksi pertama di setiap block. Transaksi ini tidak memiliki input biasa. Ia menciptakan subsidi block sesuai aturan dan membayarkannya, bersama seluruh fee, kepada miner. Transaksi ini tidak ada hubungannya dengan exchange bernama Coinbase."
    ],
    [
     "Mining dan mining pool",
     "Mining adalah proses ketika komputer, yang disebut miner, bersaing menambahkan block berikutnya. Mereka mencoba berbagai angka berulang kali sampai hash block memenuhi target yang sangat sulit. Proses ini membutuhkan listrik dan perangkat keras sungguhan, dan justru itulah yang mengamankan jaringan. Pemenangnya memperoleh reward block.\nKarena satu miner jarang menang, kebanyakan miner bergabung ke mining pool. Pool menggabungkan daya komputasi dan membagi hasilnya sesuai kontribusi setiap anggota. Peringkat pool di situs ini menunjukkan pool mana yang paling banyak menemukan block."
    ],
    [
     "Hashrate",
     "Hashrate adalah total daya komputasi yang mengamankan jaringan, diukur dalam hash per detik. EH/s berarti exahash per detik, yaitu satu miliar miliar hash setiap detik. Hashrate yang lebih tinggi berarti keamanan yang lebih kuat, karena menyerang jaringan membutuhkan lebih banyak perangkat dan energi.\nHashrate tidak dapat diukur secara langsung. Nilainya diperkirakan dari block yang ditemukan."
    ],
    [
     "Difficulty dan penyesuaian difficulty",
     "Difficulty menentukan seberapa sulit menemukan block yang sah. Setiap 2.016 block, atau sekitar dua minggu, jaringan menyesuaikannya. Jika block datang lebih cepat daripada rata-rata sepuluh menit, difficulty naik. Jika lebih lambat, difficulty turun.\nDengan begitu, block tetap hadir kira-kira setiap sepuluh menit, berapa pun jumlah miner yang bergabung atau keluar."
    ],
    [
     "Reward block",
     "Reward block adalah penghasilan miner untuk sebuah block. Reward ini terdiri dari subsidi, yaitu bitcoin baru, ditambah seluruh fee transaksi di dalam block. Subsidi block saat ini adalah 3,125 BTC, setelah halving tahun 2024, dan akan dikurangi lagi pada halving berikutnya.\nSeiring mengecilnya subsidi dari tahun ke tahun, fee diperkirakan akan menjadi bagian yang lebih besar dari pendapatan miner."
    ],
    [
     "Halving",
     "Halving memotong subsidi block menjadi setengahnya setiap 210.000 block, atau sekitar empat tahun sekali. Inilah yang membuat bitcoin baru semakin langka dan menjaga total suplai tetap terbatas.\nHalaman Mining menampilkan sisa block menuju halving berikutnya beserta perkiraan tanggalnya."
    ],
    [
     "Keberuntungan pool",
     "Nilai ini membandingkan block yang benar-benar ditemukan sebuah mining pool dengan jumlah yang diperkirakan dari porsi hashrate-nya dalam periode tertentu. Angka 100 persen berarti sesuai perkiraan. Di atas 100 persen berarti lebih banyak daripada perkiraan, dan di bawahnya berarti lebih sedikit.\nMenemukan block bersifat acak, seperti melempar koin. Pool yang bekerja dengan sempurna pun dapat beruntung atau sial selama berhari-hari. Nilai ini mencerminkan variasi statistik, belum tentu kualitas pool, dan dalam jangka panjang cenderung mendekati 100 persen."
    ],
    [
     "Kesehatan block",
     "Kesehatan block adalah metrik yang ditampilkan di situs ini dan bukan istilah protokol Bitcoin. Nilainya membandingkan transaksi dalam block yang sudah ditambang dengan transaksi yang diperkirakan dari mempool sebelum block ditemukan. Nilai yang tinggi berarti isi block sangat mirip dengan perkiraan.\nNilai yang lebih rendah tidak berarti ada yang salah. Miner dapat memilih transaksi dengan cara berbeda, memasukkan transaksi yang tidak pernah terlihat publik, atau mempool memang sudah berubah sementara itu."
    ],
    [
     "Nonce dan Merkle root",
     "Nonce adalah angka yang diubah miner berulang kali saat mencari hash yang memenuhi target. Menemukannya adalah pekerjaan dalam mining. Merkle root adalah satu sidik jari yang merangkum seluruh transaksi di dalam block. Jika satu transaksi berubah, Merkle root ikut berubah."
    ],
    [
     "Chain reorganization dan stale block",
     "Kadang dua miner menemukan block yang sah hampir bersamaan. Jaringan sementara memiliki dua versi yang bersaing, dan ketika block berikutnya dibangun di atas salah satunya, yang lain dibuang. Perpindahan ini disebut chain reorganization atau reorg, dan block yang dibuang disebut stale block. Transaksinya kembali ke mempool, kecuali sudah ada di block yang menang.\nReorganisasi yang dalam sangat jarang terjadi, itulah sebabnya semakin banyak konfirmasi berarti semakin aman."
    ],
    [
     "Transaction throughput",
     "Throughput adalah jumlah transaksi yang dapat diproses jaringan dalam waktu tertentu. Pada blockchain itu sendiri, jumlahnya dibatasi oleh ruang block, yaitu kira-kira satu block setiap sepuluh menit dengan data yang terbatas. Hal ini disengaja agar menjalankan node tetap terjangkau.\nPembayaran yang cepat dan berjumlah besar ditangani oleh sistem lapisan kedua seperti Lightning Network."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "Lightning Network adalah lapisan kedua di atas Bitcoin untuk pembayaran yang cepat dan murah. Alih-alih mencatat setiap pembayaran di blockchain, dua pihak membuka sebuah channel dan melakukan banyak pembayaran di antara mereka di luar blockchain. Hanya pembukaan dan penutupannya yang dicatat di blockchain.\nCocok untuk pembayaran kecil sehari-hari, yang biasanya selesai dalam hitungan detik."
    ],
    [
     "Node dan channel",
     "Node adalah komputer yang terhubung ke Lightning Network. Channel adalah jalur pembayaran dua arah antara dua node, yang didukung oleh saldo bitcoin yang dikunci di dalamnya.\nJaringan adalah kumpulan seluruh channel yang saling terhubung, sehingga pembayaran bisa dikirim melewati beberapa channel sekaligus."
    ],
    [
     "Membuka dan menutup channel",
     "Membuka channel adalah transaksi on-chain yang mengunci sejumlah bitcoin dalam rekening bersama antara dua node. Pembayaran kemudian menggeser saldo bolak-balik tanpa menyentuh blockchain. Menutup channel adalah transaksi on-chain lain yang menetapkan saldo akhir di blockchain, yang disebut on-chain settlement.\nKarena pembukaan dan penutupan merupakan transaksi Bitcoin biasa, keduanya membayar fee Bitcoin biasa."
    ],
    [
     "Capacity",
     "Capacity sebuah channel adalah total bitcoin yang terkunci di dalamnya. Capacity jaringan yang ditampilkan di situs ini hanya mencakup channel publik. Channel privat tidak terlihat, sehingga total yang sebenarnya lebih besar.\nCapacity tidak sama dengan jumlah yang dapat Anda kirim dalam satu pembayaran. Alasannya dijelaskan pada bagian Likuiditas channel."
    ],
    [
     "Likuiditas channel",
     "Likuiditas adalah seberapa banyak capacity sebuah channel yang dapat dipakai pada setiap arah. Outbound liquidity adalah jumlah yang dapat Anda kirim, dan inbound liquidity adalah jumlah yang dapat Anda terima. Jika sebuah channel berisi 1.000.000 sat dan seluruhnya ada di sisi Anda, Anda dapat mengirim tetapi belum dapat menerima.\nSaat pembayaran dilakukan, jumlah tersebut berpindah dari satu sisi channel ke sisi lainnya. Jadi capacity yang besar tidak menjamin bahwa setiap pembayaran akan berhasil."
    ],
    [
     "Routing",
     "Jika Anda tidak memiliki channel langsung ke penerima, pembayaran dapat melompat melalui node lain yang channel-nya menghubungkan Anda. Hal ini disebut routing. Setiap node perantara dapat mengenakan fee kecil, dan wallet mencari jalurnya secara otomatis.\nPembayaran gagal jika tidak ada jalur dengan likuiditas yang cukup."
    ],
    [
     "Invoice pembayaran",
     "Invoice Lightning adalah permintaan pembayaran yang dibuat oleh penerima. Biasanya berupa teks panjang yang diawali ln, atau berupa kode QR. Isinya mencakup jumlah, deskripsi, masa berlaku, dan informasi yang diperlukan untuk membayar.\nInvoice biasanya hanya untuk satu pembayaran dan kedaluwarsa dalam waktu singkat, jadi jangan memakai ulang invoice lama."
    ],
    [
     "Base fee dan fee proporsional",
     "Node perantara dapat mengenakan biaya tetap untuk setiap pembayaran yang diteruskan, yaitu base fee, ditambah biaya yang bergantung pada besarnya pembayaran, yaitu fee proporsional. Fee proporsional dinyatakan dalam parts per million atau ppm.\nContohnya, base fee 1 sat ditambah 100 ppm membebankan 11 sat untuk meneruskan pembayaran sebesar 100.000 sat."
    ],
    [
     "Clearnet dan Tor",
     "Clearnet adalah internet biasa, tempat sebuah node terhubung melalui alamat IP publiknya, yang dapat menunjukkan kira-kira lokasinya. Tor mengalirkan lalu lintas melalui beberapa relay untuk membantu menyamarkan alamat IP dan lokasi node.\nTor meningkatkan privasi, tetapi bukan jaminan anonimitas mutlak."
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
     "OP_RETURN Decoder",
     "OP_RETURN Decoder membaca data yang tersimpan di output OP_RETURN. Tempel TXID untuk membaca satu transaksi, block height atau block hash untuk memindai transaksi dalam satu block, address untuk memeriksa transaksi terbarunya, atau hex script untuk didekode langsung di browser Anda.\nHasilnya ditampilkan sebagai teks, hex, hex dump, Base64, dan JSON bila memungkinkan, lengkap dengan struktur script dan protokolnya jika dikenali. Halaman yang sama juga bisa mengubah teks pendek menjadi hex OP_RETURN. Alat ini tidak membuat atau menyiarkan transaksi."
    ],
    [
     "Saldo address",
     "Saldo sebuah address adalah jumlah output yang belum dibelanjakan, atau UTXO, yang terkunci pada address tersebut. Total diterima dan Total dikirim menunjukkan semua yang pernah masuk dan keluar, dan saldo adalah selisihnya.\nSatu orang dapat memiliki banyak address, sehingga saldo satu address bukan total kekayaan siapa pun."
    ],
    [
     "Status transaksi dan konfirmasi",
     "Status menunjukkan apakah transaksi Belum terkonfirmasi, yang berarti masih menunggu di mempool, atau Terkonfirmasi, yang berarti sudah masuk ke dalam block. Jumlah konfirmasi adalah banyaknya block yang ditambahkan sejak saat itu, termasuk block yang memuat transaksi tersebut."
    ],
    [
     "Estimasi fee",
     "Estimasi fee berasal dari penyedia data publik yang mempelajari mempool saat ini dan block terbaru untuk memperkirakan fee rate yang dibutuhkan agar terkonfirmasi dalam waktu tertentu. Hasilnya ditampilkan sebagai High, Medium, Low, dan No Priority.\nAngkanya terus berubah dan tidak dapat menjamin waktu konfirmasi."
    ],
    [
     "Konverter",
     "Konverter menghitung nilai antara bitcoin, satuan yang lebih kecil seperti satoshi, dan mata uang lokal. Konverter juga menyediakan kalkulator biaya pengiriman bitcoin. Kurs yang ditampilkan adalah perkiraan berdasarkan snapshot terakhir dan dapat sedikit berbeda dari yang ditawarkan exchange."
    ],
    [
     "Tag wallet",
     "Tag wallet adalah label pribadi yang dapat Anda pasang pada sebuah address di Explorer, misalnya Tabungan saya. Tag hanya disimpan di browser Anda dan tidak pernah dikirim ke server, sehingga akan hilang jika Anda menghapus data browser atau memakai perangkat lain."
    ],
    [
     "Waktu pembaruan dan real-time",
     "Waktu di bagian atas halaman menunjukkan kapan data harga dan fee terakhir diperbarui. Data lama berarti data sudah cukup lama tidak diperbarui. Real-time berarti block dan transaksi baru muncul otomatis tanpa perlu memuat ulang halaman."
    ]
   ]
  ],
  [
   "OP_RETURN",
   [
    [
     "Cara membaca hasil OP_RETURN",
     "Setiap hasil di Explorer dan OP_RETURN Decoder memuat label jenis data, nomor output, ukuran dalam byte, beberapa tab isi data, dan script lengkap output. Bagian ini menjelaskan arti istilah-istilah tersebut.\nTab yang tampil menyesuaikan isi datanya. Tab Teks hanya ada bila data terbaca sebagai teks, tab JSON hanya ada bila teksnya valid sebagai JSON, dan tab Runes hanya ada bila data adalah runestone. Hex dump, Base64, dan JSON hanya tersedia di OP_RETURN Decoder."
    ],
    [
     "Jenis data (Teks, Biner, Campuran)",
     "Label berwarna di bagian atas hasil menunjukkan jenis datanya.\nTeks berarti seluruh isi data terbaca sebagai teks UTF-8, jadi kemungkinan berupa pesan atau tulisan.\nBiner berarti isi data bukan teks biasa. Bisa berupa hash, angka terkode, atau data mentah sebuah protokol, jadi ditampilkan sebagai hex.\nCampuran berarti data terdiri dari beberapa push. Sebagian terbaca sebagai teks dan sebagian berupa biner.\nBila formatnya dikenali, label berisi nama protokolnya. Lihat entri Protokol yang dikenali."
    ],
    [
     "Nomor output",
     "Label Output #n menunjukkan urutan output yang memuat OP_RETURN di dalam transaksi, dihitung mulai dari 0. Jadi Output #0 adalah output pertama dan Output #2 adalah output ketiga.\nPada hasil pemindaian block atau address, TXID transaksinya tampil di sebelah label dan bisa diklik untuk membuka transaksi itu."
    ],
    [
     "Byte dan sat",
     "Angka byte adalah ukuran data. Satu byte ditulis sebagai dua karakter hex, dan angka ini adalah ukuran data setelah semua push digabung.\nAngka sat adalah nilai output dalam satoshi, dengan 100.000.000 sat sama dengan 1 BTC. Output OP_RETURN umumnya bernilai 0 sat, jadi angka sat hanya tampil bila nilainya lebih dari 0."
    ],
    [
     "Push",
     "Push adalah satu potong data di dalam script. Sebuah OP_RETURN bisa memuat beberapa push, dan decoder menggabungkan isinya supaya bisa ditampilkan sebagai satu data.\nTab Struktur menampilkan tiap push secara terpisah."
    ],
    [
     "Script",
     "Script adalah isi lengkap output dalam hex. Script OP_RETURN diawali 6a, yaitu opcode OP_RETURN, lalu diikuti datanya.\nDi hasil, script yang panjang dipersingkat dengan tanda titik tiga, dan tombol salin di sebelahnya menyalin scriptnya."
    ],
    [
     "Script OP_RETURN dan Data mentah",
     "Dua label ini muncul di OP_RETURN Decoder untuk isi yang Anda tempel sendiri.\nScript OP_RETURN berarti script yang Anda tempel. Script ini dibaca mulai dari opcode OP_RETURN (6a).\nData mentah berarti data hex yang Anda tempel, dibaca apa adanya tanpa script."
    ],
    [
     "Tab Teks, Hex, Hex dump, Base64, dan JSON",
     "Teks menampilkan isi data sebagai teks UTF-8, yaitu standar penulisan huruf dan simbol yang dipakai hampir semua situs.\nHex menampilkan tiap byte data sebagai dua karakter dari 0 sampai 9 dan a sampai f. Ini bentuk asli data sebelum diterjemahkan.\nHex dump menampilkan byte dalam baris berisi 16 byte. Kolom kiri adalah posisi baris (offset dalam hex), tengah adalah isi hex, dan kanan adalah huruf yang bisa dibaca.\nBase64 menulis data sebagai huruf, angka, dan tanda plus atau garis miring supaya lebih ringkas dan mudah disalin.\nJSON adalah format data terstruktur yang sering dipakai aplikasi. Tab ini muncul karena isi teksnya valid sebagai JSON."
    ],
    [
     "Tab Struktur",
     "Struktur memecah script menjadi elemen satu per satu, yaitu opcode dan tiap push data, lengkap dengan posisi dan panjangnya. Arti kolom tabelnya sebagai berikut.\n# adalah nomor urut elemen di dalam script.\nOffset adalah posisi byte tempat elemen mulai, dihitung dari awal script dan dimulai dari 0.\nElemen adalah nama opcode atau jenis push pada posisi itu.\nPanjang adalah jumlah byte data yang dibawa elemen itu.\nTeks adalah isi data jika terbaca sebagai teks UTF-8.\nData adalah isi data dalam bentuk hex.\nTanda seru (!) berarti push terpotong karena panjang yang dinyatakan melebihi sisa script."
    ],
    [
     "Opcode di output OP_RETURN",
     "Opcode adalah perintah kecil di dalam script. Di tab Struktur Anda mungkin menemukan opcode berikut.\nOP_RETURN (6a) menandai output ini tidak bisa dibelanjakan. Data setelahnya hanya catatan di blockchain.\nOP_PUSHBYTES_n mendorong data sebanyak n byte, dengan n dari 1 sampai 75.\nOP_PUSHDATA1 mendorong data 76 sampai 255 byte. Satu byte setelah opcode menyatakan panjang datanya.\nOP_PUSHDATA2 mendorong data 256 sampai 65.535 byte. Dua byte setelah opcode menyatakan panjang datanya.\nOP_PUSHDATA4 mendorong data yang lebih besar lagi. Empat byte setelah opcode menyatakan panjang datanya.\nOP_0 mendorong nilai kosong, yaitu angka nol.\nOP_1 sampai OP_16 mendorong angka kecil sesuai namanya, bukan data biasa. OP_1NEGATE mendorong angka minus 1.\nOP_13 mendorong angka 13. Pada OP_RETURN, 6a 5d adalah penanda runestone milik protokol Runes.\nOP_0x.. adalah opcode lain yang tidak punya nama khusus di tabel ini. Kode heksadesimalnya ada di belakang nama."
    ],
    [
     "Protokol yang dikenali",
     "Bila awal datanya cocok dengan penanda sebuah protokol, label jenis data diganti dengan nama protokol itu.\nRunes adalah protokol token fungible di Bitcoin. Script-nya diawali 6a 5d dan isinya berupa angka terkode, jadi ditampilkan sebagai hex dan diterjemahkan di tab Runes.\nOmni Layer ditandai penanda omni di awal data. Protokol ini dulu banyak dipakai untuk token seperti USDT.\nCounterparty ditandai penanda CNTRPRTY di awal data. Protokol ini dipakai untuk aset dan token.\nOpen Assets ditandai penanda Open Assets di awal data. Protokol ini adalah colored coins generasi awal.\nProof of Existence ditandai penanda DOCPROOF di awal data. Biasanya diikuti hash dokumen sebagai bukti bahwa dokumen itu sudah ada pada waktu block tempat data ini dicatat.\nRSK merge-mining ditandai penanda RSKBLOCK di awal data, yang dipakai sidechain RSK pada merge-mining.\nWitness commitment adalah komitmen witness SegWit pada coinbase transaction. Isinya hash 32 byte yang mengikat data witness ke block."
    ],
    [
     "Tab Runes dan jenis runestone",
     "Tab Runes menampilkan isi runestone, yaitu data protokol Runes di output OP_RETURN. Baris Jenis menunjukkan apa yang dilakukan runestone ini, yaitu membuat rune baru (etching), mencetak rune yang sudah ada (mint), atau memindahkan rune (transfer).\nEtching berarti membuat rune baru. ID rune ini nanti berupa nomor block dan nomor transaksi tempat etching ini dikonfirmasi.\nMint berarti mencetak tambahan rune yang sudah dibuat sebelumnya, sesuai aturan dari pembuatnya. ID rune berupa nomor block dan nomor transaksi tempat rune itu dibuat.\nTransfer berarti memindahkan rune ke output tertentu.\nRunes baru aktif di block 840.000, jadi ID dengan nomor block lebih kecil tidak valid.\nTab ini dibaca oleh decoder sederhana di browser, jadi hasilnya bisa berbeda dari indexer Runes resmi."
    ],
    [
     "Istilah etching di tab Runes",
     "Nama rune adalah nama unik rune, berupa huruf A sampai Z. Titik di tengah nama hanya pemisah agar mudah dibaca.\nDivisibility adalah banyaknya angka di belakang koma yang boleh dipakai rune ini. Nilai 8 artinya bisa dibagi sampai 8 angka desimal, seperti bitcoin.\nSimbol adalah satu karakter singkat sebagai lambang rune, mirip tanda mata uang.\nPremine adalah jumlah rune yang langsung dicetak untuk pembuatnya saat rune dibuat, sebelum mint dibuka untuk umum.\nTurbo adalah tanda dari pembuat bahwa rune ini mau mengikuti perubahan aturan protokol Runes di masa depan.\nJumlah per mint adalah rune yang didapat setiap kali satu mint berhasil.\nBatas mint adalah total berapa kali rune ini boleh di-mint. Setelah batas tercapai, mint ditutup.\nMulai block adalah nomor block paling awal untuk melakukan mint, dan Akhir block adalah nomor block terakhir yang masih menerima mint.\nOffset mulai berarti mint baru dibuka setelah sekian block sejak rune dibuat, dan Offset akhir berarti mint ditutup setelah sekian block sejak rune dibuat.\nDibuat di block adalah nomor block tempat etching rune ini dikonfirmasi, dan Waktu adalah waktu block itu.\nTransaksi etching adalah transaksi yang membuat rune ini, yaitu akar rune. Buka untuk menelusuri lebih jauh."
    ],
    [
     "Mint rune, Pointer, dan Edict",
     "Mint rune adalah ID rune yang sedang dicetak. Tombol Cari nama rune di sampingnya menampilkan nama dan aturan rune itu.\nPointer adalah nomor output yang menerima rune yang tidak diberi tujuan khusus.\nEdict adalah perintah transfer di dalam runestone. Tiap baris menyebut rune mana (ID rune), berapa banyak (Jumlah), dan dikirim ke output nomor berapa (Output). Jumlah Semua sisa berarti seluruh sisa rune itu dikirim."
    ]
   ]
  ],
  [
   "Testnet5",
   [
    [
     "Apa itu Testnet5",
     "Testnet5 adalah jaringan uji publik Bitcoin. Cara kerjanya mirip jaringan utama, tetapi koinnya tidak bernilai uang, jadi developer dan pengguna bisa mencoba banyak hal tanpa mempertaruhkan uang sungguhan.\nJaringan ini bisa direset kapan saja, jadi jangan menganggap riwayatnya akan selalu ada."
    ],
    [
     "Address Testnet5",
     "Address Testnet5 umumnya diawali tb1. Format lama diawali m, n, atau 2. Address ini berbeda dengan address jaringan utama yang diawali bc1, 1, atau 3.\nJangan pernah mengirim bitcoin asli ke address uji coba."
    ],
    [
     "Explorer Testnet5",
     "Buka halaman Testnet5 untuk mencari address, TXID, block hash, atau block height. Halaman itu juga menampilkan block terbaru, ringkasan chain, statistik pool, dan status faucet.\nSetiap hasil punya link sendiri, misalnya /testnet5/address/ atau /testnet5/hash/, yang bisa disalin dan dibagikan."
    ],
    [
     "Faucet Testnet5",
     "Faucet membagikan sedikit koin uji secara gratis supaya Anda bisa mencoba mengirim transaksi. Kadang saldonya kosong atau layanannya tidak tersedia. Koin uji tidak untuk diperjualbelikan."
    ]
   ]
  ]
 ],
 "sources": {
  "title": "Bacaan Lanjutan",
  "intro": "Halaman berikut dapat dibaca gratis secara online dan menjelaskan istilah Bitcoin dengan lebih rinci.",
  "items": [
   [
    "Bitcoin.org Vocabulary",
    "https://bitcoin.org/en/vocabulary?utm_source=mempool.my.id",
    "Definisi singkat untuk banyak istilah Bitcoin yang umum."
   ],
   [
    "Bitcoin.org Developer Guide",
    "https://developer.bitcoin.org/devguide/?utm_source=mempool.my.id",
    "Penjelasan yang lebih dalam tentang cara kerja transaksi, block, mining, dan jaringan."
   ],
   [
    "Bitcoin Wiki",
    "https://en.bitcoin.it/wiki/Main_Page?utm_source=mempool.my.id",
    "Ensiklopedia komunitas dengan artikel tentang hampir semua topik Bitcoin."
   ],
   [
    "Learn Me A Bitcoin",
    "https://learnmeabitcoin.com/beginners/?utm_source=mempool.my.id",
    "Panduan untuk pemula dengan diagram yang jelas."
   ],
   [
    "Bitcoin Optech Topics",
    "https://bitcoinops.org/en/topics/?utm_source=mempool.my.id",
    "Penjelasan topik seperti Replace-By-Fee, CPFP, dan SegWit."
   ],
   [
    "Mempool.space FAQ",
    "https://mempool.space/docs/faq?utm_source=mempool.my.id",
    "Jawaban tentang mempool, fee, dan data block, yang mirip dengan tampilan di situs ini."
   ],
   [
    "Lightning Labs Documentation",
    "https://docs.lightning.engineering/?utm_source=mempool.my.id",
    "Penjelasan tentang channel, likuiditas, routing, dan fee di Lightning Network."
   ]
  ]
 }
};
