/* Dompetku — perpustakaan Roast 🌶️ & Hype 💖
   Setiap "kasus" punya pembuka (fakta dari datamu) + punchline. Satu pembuka bisa dipasangkan
   dengan semua punchline di kasus yang sama, jadi tiap kombinasi tetap nyambung.
   Placeholder: {cat} kategori, {amt} nominal, {pct} persen, {n} jumlah kali, {per} "bulan ini"/"minggu ini",
   {name} nama, {avg} rata-rata, {prev} periode lalu, {days} jumlah hari. */
window.ROAST = {
  cat: {
    makan: {
      ro: ['🍛 Makanan nyedot {pct}% pengeluaranmu {per}.', '{n}× beli makan {per}, totalnya {amt}.', 'Budget makanmu {per} tembus {amt}.'],
      rp: ['Kamu nyatat keuangan atau review kuliner?', 'Perutmu bahagia, dompetmu puasa.', 'Ojol food udah hafal alamat rumahmu.', 'Kulkas di rumah cuma buat pajangan ya?', 'Mau buka cabang food vlogger sekalian?', 'Diet katanya, tapi dompetnya yang kurus.', 'Masak sendiri sekali-sekali nggak dosa kok.', 'Abang warteg udah nganggep kamu keluarga.', 'Lapar mata itu nyata, buktinya ini.', 'Makan enak boleh, tapi tanggal tua juga butuh makan.'],
      ho: ['Pengeluaran makanmu {per} cuma {pct}% — terkendali!', 'Makan {n}× dengan rata-rata {avg}, hemat parah.'],
      hp: ['Kenyang tapi tetap waras finansial 👏', 'Ini baru namanya mindful eating.', 'Chef dompet sejati 👨‍🍳', 'Perut aman, tabungan juga aman.', 'Balance-nya cakep banget.']
    },
    minum: {
      ro: ['☕ {n}× beli minuman {per}, totalnya {amt}.', 'Minuman & kopi makan {pct}% pengeluaranmu.', 'Kamu habisin {amt} cuma buat yang diseruput.'],
      rp: ['Barista udah hafal namamu belum?', 'Darahmu sekarang 50% gula aren.', 'Kopinya kekinian, tabungannya ketinggalan zaman.', 'Satu cup lagi, satu langkah menjauh dari DP rumah.', 'Air putih gratis lho, cuma kurang aesthetic aja.', 'Boba bukan investasi, bestie.', 'Kalau kopi bisa dicicil, kamu udah lunas belum?', 'Ngopi biar melek, tapi lihat saldo malah merem.', 'Tumbler kamu nangis nggak pernah dipakai.', 'Es kopi susu adalah pajak gaya hidupmu.'],
      ho: ['Minuman cuma {pct}% dari pengeluaranmu {per}.', 'Cuma {n}× jajan minuman {per}, mantap.'],
      hp: ['Self-control level barista 👏', 'Hidrasi aman, dompet juga aman.', 'Kamu membuktikan kopi bisa dikontrol.', 'Rem kopi paling pakem se-Indonesia.', 'Tumbler warrior detected 🥤']
    },
    jajan: {
      ro: ['🍩 Jajan {n}× {per}, totalnya {amt}.', 'Camilan nyedot {pct}% pengeluaranmu.', 'Total ngemil {per}: {amt}.'],
      rp: ['Mulutnya nggak bisa diam, dompetnya yang diam-diam nangis.', 'Seblak level 5 nggak sepedas tagihan ini.', 'Minimarket deket rumah kayaknya mau kasih kamu kartu member emas.', 'Satu gorengan nggak bahaya, seratus gorengan iya.', 'Ngemil sambil scroll, scroll sambil checkout.', 'Kamu jajan atau lagi nyetok buat kiamat?', 'Snack kecil-kecil, totalnya nggak kecil.', 'Ini kategori jajan atau kategori gaya hidup?', 'Kalau jajan dihitung olahraga, kamu atlet.', 'Kantong plastik minimarket di rumahmu udah segunung ya?'],
      ho: ['Jajan cuma {pct}% dari pengeluaranmu {per}.', 'Jajanmu {per} cuma {amt}, irit banget.'],
      hp: ['Kontrol ngemil level dewa 🧘', 'Godaan minimarket berhasil kamu tolak.', 'Mulut terjaga, dompet bahagia.', 'Snack boleh, asal kayak kamu gini.', 'Respect, jajanmu sopan banget.']
    },
    belanja: {
      ro: ['🛒 Belanja harian {per} tembus {amt}.', '{n}× belanja harian, totalnya {amt}.', 'Belanja harian makan {pct}% pengeluaranmu.'],
      rp: ['Niatnya beli sabun, pulang bawa satu troli.', 'Rak supermarket tahu kelemahanmu.', 'Promo beli 2 gratis 1 adalah musuh dalam selimut.', 'Kamu belanja kebutuhan atau belanja perasaan?', 'Kulkas penuh, saldo kosong. Equilibrium.', 'Daftar belanja dibuat buat diabaikan ya?', 'Struk belanjamu lebih panjang dari skripsimu.', 'Diskon bukan alasan, bestie.'],
      ho: ['Belanja harian {per} cuma {amt}.', 'Belanja harianmu rapi: {pct}% dari pengeluaran.'],
      hp: ['Kamu jago banget nahan godaan rak promo.', 'Belanja sesuai daftar, so satisfying.', 'Ibu rumah tangga terbaik se-RT 🏆', 'Efisien parah.', 'Troli kecil, hati besar.']
    },
    transport: {
      ro: ['🚌 Transportasi umum {per}: {amt}.', '{n}× naik transportasi umum {per}.', 'Transport umum makan {pct}% pengeluaranmu.'],
      rp: ['Kamu udah jadi warga tetap KRL.', 'Kartu e-money kamu lebih sering di-tap daripada layar HP.', 'Komuter sejati, dompetnya juga ikut berdesakan.', 'Saldo transport lebih rajin habis daripada kamu bangun pagi.', 'Peron udah kayak rumah kedua.', 'Gerbong wanita/laki-laki udah hafal mukamu.'],
      ho: ['Kamu pakai transportasi umum {n}× {per}.', 'Transport umum cuma {amt} {per}.'],
      hp: ['Hemat sekaligus ramah lingkungan 🌱', 'Anak transum, dompet adem.', 'Pilihan paling cerdas buat kantong.', 'Bumi berterima kasih padamu.', 'Hemat level komuter pro 🚆']
    },
    ojol: {
      ro: ['🛵 {n}× naik ojol {per}, totalnya {amt}.', 'Ojol nyedot {amt} dari dompetmu {per}.', 'Ojek online makan {pct}% pengeluaranmu.'],
      rp: ['Kakimu cuma buat pajangan ya?', 'Driver ojol udah hafal titik jemputmu.', 'Jalan kaki 300 meter juga pesan ojol?', 'Kamu customer prioritas, tapi bukan prioritas tabungan.', 'Rating bintang 5 dari driver, bintang 1 dari tabungan.', 'Tarif surge pricing adalah teman setiamu.', 'Kamu sumbang THR driver ojol tahun ini.', 'Hujan dikit langsung order. Valid sih, tapi…'],
      ho: ['Ojol cuma {n}× {per}.', 'Ojolmu {per} cuma {amt}, hemat.'],
      hp: ['Kakimu masih berfungsi optimal 🦵', 'Jalan kaki = olahraga gratis + hemat.', 'Kamu bijak milih kapan butuh ojol.', 'Mantap, dompet nggak ikut ngebut.', 'Langkahmu adalah tabunganmu.']
    },
    bensin: {
      ro: ['⛽ Bensin {per}: {amt}.', '{n}× isi bensin, totalnya {amt}.', 'Bensin makan {pct}% pengeluaranmu.'],
      rp: ['Motormu lebih sering diisi daripada perutmu.', 'Kamu touring atau cuma muter-muter cari makan?', 'SPBU udah kayak tempat nongkrong.', 'Full tank tiap hari, tabungan tetap kosong.', 'Petugas SPBU: "Mulai dari nol ya, kak" — tabunganmu juga.', 'Kamu bayar bensin atau bayar gabut keliling kota?'],
      ho: ['Bensin cuma {amt} {per}.', 'Isi bensin {n}× aja {per}, efisien.'],
      hp: ['Irit bensin, irit pengeluaran 👏', 'Rute kamu efisien banget.', 'Kendaraan & dompet sama-sama irit.', 'Eco-driver detected 🌿', 'Hemat BBM, hemat hidup.']
    },
    servis: {
      ro: ['🔧 Servis kendaraan {per}: {amt}.', 'Bengkel kebagian {amt} dari dompetmu.', 'Servis & perawatan kendaraan makan {pct}% pengeluaranmu.'],
      rp: ['Motormu lebih sering dimanja daripada kamu.', 'Montir langganan udah nyimpen nomormu sebagai "Sultan".', 'Kendaraanmu glow up, tabunganmu glow down.', 'Ganti oli rutin, ganti kebiasaan boros kapan?', 'Kamu servis kendaraan atau modifikasi biar estetik?', 'Spare part mahal, tapi rasa sayangmu lebih mahal.', 'Bengkel adalah spa buat motormu.', 'Biaya servis ini bisa jadi DP motor baru lho.'],
      ho: ['Kamu rutin servis kendaraan {per}.', 'Perawatan kendaraan {amt} — investasi keselamatan.'],
      hp: ['Rawat kendaraan = hemat biaya rusak besar 👏', 'Safety first, kamu keren.', 'Kendaraan sehat, kamu aman di jalan.', 'Perawatan rutin itu bentuk sayang diri.', 'Montir bangga punya klien kayak kamu.']
    },
    tiket: {
      ro: ['🎫 Tiket & perjalanan {per}: {amt}.', '{n}× beli tiket {per}, totalnya {amt}.', 'Tiket makan {pct}% pengeluaranmu.'],
      rp: ['Kamu traveler atau pelarian dari kenyataan?', 'Boarding pass lebih banyak daripada slip gaji.', 'Healing terus, kapan healing-nya ke tabungan?', 'Miles-mu naik, saldomu turun.', 'Kamu kangen kampung atau kangen check-in Instagram?', 'Konser, kereta, pesawat… dompet ikut turbulensi.', 'Destinasi berikutnya: tanggal tua.', 'War tiket menang, war tabungan kalah.'],
      ho: ['Kamu beli tiket {n}× {per} — hidupmu berwarna.', 'Tiket {per} masih wajar: {amt}.'],
      hp: ['Pengalaman adalah investasi kebahagiaan ✈️', 'Jalan-jalan terencana, mantap!', 'Kenangan > barang, kamu paham.', 'Healing yang bertanggung jawab 👏', 'Explorer dengan budget yang rapi.']
    },
    tagihan: {
      ro: ['💡 Listrik & air {per}: {amt}.', 'Tagihan rumah {per} tembus {amt}.', 'Listrik & air makan {pct}% pengeluaranmu.'],
      rp: ['AC kamu nyala 24 jam ya?', 'Charger dicolok terus kayak nggak ada hari esok.', 'PLN berterima kasih atas donasimu.', 'Lampu kamar mandi juga ikut begadang?', 'Mandi lama boleh, asal nggak lama-lama banget.', 'Token listrik bunyi tit-tit terus ya?'],
      ho: ['Tagihan listrik & air {per} cuma {amt}.', 'Tagihan rumahmu terkendali: {pct}%.'],
      hp: ['Hemat energi level juara 🌍', 'Kamu bukti cabut charger itu berguna.', 'Rumah adem, tagihan adem.', 'Bumi & dompet sama-sama senang.', 'Mantap, PLN agak sedih tapi kamu happy.']
    },
    pulsa: {
      ro: ['📶 Pulsa & internet {per}: {amt}.', '{n}× beli kuota {per}.', 'Kuota makan {pct}% pengeluaranmu.'],
      rp: ['Kuota habis lebih cepat dari gajimu.', 'Scroll TikTok tuh mahal ternyata.', 'Wifi gratis di kafe nangis nggak kamu pakai.', 'Streaming 4K di jaringan seluler? Berani banget.', 'Kuota unlimited, kebiasaan juga unlimited.', 'Paket data kamu lebih premium dari HP-mu.'],
      ho: ['Internet {per} cuma {amt}.', 'Kuota kamu hemat: {pct}% dari pengeluaran.'],
      hp: ['Pinter manfaatin wifi 📡', 'Online terus tapi tetap hemat. Skill.', 'Paket data paling efisien.', 'Kamu master per-kuota-an.', 'Hemat & tetap update, nice.']
    },
    kos: {
      ro: ['🏘️ Sewa/kos {per}: {amt}.', 'Tempat tinggal makan {pct}% pengeluaranmu.', 'Bayar tempat tinggal {amt} {per}.'],
      rp: ['Kamu bayar kamar atau bayar view?', 'Ibu kos lebih rutin dapat uangmu daripada tabunganmu.', 'Kamarnya kecil, sewanya nggak.', 'Tinggal mewah, tabungan merana.', 'Sewa naik, gaji jalan di tempat. Relate.', 'Rumah adalah tempat duitmu pulang dan pergi.'],
      ho: ['Biaya tinggalmu {pct}% dari pengeluaran — masih masuk akal.', 'Sewa {amt}, bayar tepat waktu.'],
      hp: ['Atap aman, kamu tenang 🏠', 'Bayar kos tepat waktu itu green flag.', 'Prioritasmu benar: tempat tinggal dulu.', 'Kebutuhan pokok terpenuhi, mantap.', 'Rumah nyaman = produktivitas naik.']
    },
    liburan: {
      ro: ['🏖️ Liburan & wisata {per}: {amt}.', 'Jalan-jalan nyedot {pct}% pengeluaranmu.', 'Total healing {per}: {amt}.'],
      rp: ['Healing-nya ke pantai, tabungannya ke dasar laut.', 'Foto liburannya estetik, saldonya tragis.', 'Kamu liburan atau lagi kabur dari tagihan?', 'Pulau Seribu oke, saldo seribu jangan.', 'Oleh-oleh buat semua orang, sisa buat diri sendiri nol.', 'Vacation mode on, budget mode off.', 'Liburan sebentar, cicilannya lama.', 'Pantai indah, tapi rekening lebih indah kalau terisi.'],
      ho: ['Kamu liburan {per} dan tetap terkendali.', 'Liburanmu {amt} — worth every rupiah.'],
      hp: ['Healing yang bertanggung jawab 🏝️', 'Main jauh, pulang tetap punya tabungan. Respect.', 'Life is short, kamu tahu cara menikmatinya.', 'Self-care level traveler ✨', 'Kenangan didapat, budget aman.']
    },
    sehat: {
      ro: ['💊 Kesehatan {per}: {amt}.', 'Biaya kesehatan makan {pct}% pengeluaranmu.', '{n}× keluar uang buat kesehatan {per}.'],
      rp: ['Semoga cepat sehat ya, dompetnya juga 🙏', 'Vitamin itu investasi, tapi jangan sampai over-dosis belanja suplemen.', 'Skincare & obat beda kategori ya, bestie.', 'Sehat itu mahal, makanya kita jaga bareng.', 'Klinik udah kayak langganan streaming.', 'Ini tanda kamu butuh asuransi kesehatan.'],
      ho: ['Kamu peduli kesehatan {per}: {amt}.', 'Investasi kesehatan {amt} — penting.'],
      hp: ['Health is wealth, kamu paham 💪', 'Merawat diri itu bukan pemborosan.', 'Tubuh sehat, masa depan cerah.', 'Prioritas yang benar 👏', 'Sehat terus ya, biar bisa cuan terus.']
    },
    didik: {
      ro: ['📚 Pendidikan formal {per}: {amt}.', 'Biaya sekolah/kuliah makan {pct}% pengeluaranmu.', 'UKT/SPP {per}: {amt}.'],
      rp: ['Ilmunya mahal, semoga IPK-nya juga tinggi.', 'Investasi otak itu berat, tapi worth it.', 'Fotokopian & print juga dihitung ya ternyata.', 'Semester baru, saldo lama.', 'Sarjana dulu, sultan kemudian.', 'Dompetnya ikut wisuda duluan.'],
      ho: ['Kamu investasi pendidikan {amt} {per}.', 'Biaya pendidikan {pct}% dari pengeluaranmu.'],
      hp: ['Investasi terbaik adalah ilmu 🎓', 'Masa depanmu terang benderang.', 'Kamu lagi upgrade diri, keren!', 'Pendidikan nggak pernah rugi.', 'Bangga sama komitmenmu belajar.']
    },
    kursus: {
      ro: ['🎓 Kursus & pengembangan diri {per}: {amt}.', '{n}× bayar kelas/kursus {per}.', 'Upgrade diri makan {pct}% pengeluaranmu.'],
      rp: ['Kelas online dibeli, ditonton kapan?', 'Sertifikat numpuk, praktiknya kapan nih?', 'Kamu kolektor kursus Udemy ya?', 'Beli kursus diskon 90% tapi belum dibuka 100%.', 'Webinar gratis juga ada lho, bestie.', 'Upgrade skill oke, tapi jangan lupa upgrade tabungan.'],
      ho: ['Kamu invest {amt} buat upgrade diri {per}.', 'Pengembangan diri {n}× {per}, rajin!'],
      hp: ['Growth mindset detected 🚀', 'Skill baru = peluang cuan baru.', 'Kamu investasi di aset terbaik: dirimu.', 'Level up IRL 🎮', 'Future you bakal berterima kasih.']
    },
    hiburan: {
      ro: ['🎬 Hiburan & langganan {per}: {amt}.', '{n}× bayar hiburan {per}.', 'Hiburan makan {pct}% pengeluaranmu.'],
      rp: ['Langganan 5 streaming, nontonnya cuma satu.', 'Netflix, Spotify, YouTube Premium… kamu CEO langganan.', 'Hiburanmu menghibur, saldomu menyedihkan.', 'Cek lagi deh, ada langganan yang lupa di-cancel?', 'Bioskop tiap minggu, popcorn tiap jam.', 'Kamu nonton konser atau ngumpulin bukti boros?', 'Auto-renew adalah jebakan halus.', 'Game top-up juga hiburan, sama mahalnya.'],
      ho: ['Hiburan cuma {amt} {per}.', 'Hiburanmu {pct}% dari pengeluaran, sehat.'],
      hp: ['Seneng-seneng secukupnya, mantap 🎉', 'Hiburan perlu, kamu tahu batasnya.', 'Mental health aman, dompet aman.', 'Fun tapi responsible 👏', 'Langgananmu efisien banget.']
    },
    fashion: {
      ro: ['👕 Pakaian & perawatan {per}: {amt}.', '{n}× belanja fashion/perawatan {per}.', 'Fashion makan {pct}% pengeluaranmu.'],
      rp: ['Lemarimu penuh, tapi tetap "nggak punya baju".', 'Kurir paket udah kayak pacar, datang tiap hari.', 'OOTD-nya cakep, saldo-nya OOTB (out of the budget).', 'Checkout dulu, mikir belakangan.', 'Skincare 10 step, nabung 0 step.', 'Kamu belanja atau koleksi kantong paket?', 'Flash sale jam 12 malam bukan kewajiban, bestie.', 'Keranjang kuning adalah zona bahaya.', 'Outfit baru, tabungan lama nggak nambah.', 'Gaya boleh glowing, saldo jangan redup.'],
      ho: ['Fashion cuma {amt} {per}.', 'Belanja fashionmu {pct}% — terkendali.'],
      hp: ['Tampil kece tanpa bikin bangkrut 💅', 'Capsule wardrobe energy.', 'Kamu glowing, dompet juga.', 'Stylish & smart, kombinasi langka.', 'Self-care yang rapi 👏']
    },
    rumah: {
      ro: ['🧺 Rumah tangga {per}: {amt}.', 'Perlengkapan rumah makan {pct}% pengeluaranmu.', '{n}× belanja perabot/rumah tangga.'],
      rp: ['Rumahmu makin aesthetic, saldomu makin minimalis.', 'Rak baru, wadah baru, organizer baru… kamu buka IKEA?', 'Barang rumah numpuk, rumahnya yang sesak.', 'Tanaman hias kamu lebih terawat dari tabunganmu.', 'Home decor goals, budget goals kapan?', 'Kamu belanja kebutuhan atau konten room tour?'],
      ho: ['Kebutuhan rumah {amt} {per}, wajar.', 'Rumah tangga terkendali: {pct}%.'],
      hp: ['Rumah rapi, keuangan juga rapi 🧹', 'Investasi kenyamanan, mantap.', 'Home sweet budget-friendly home.', 'Kamu jago ngatur rumah & duit.', 'Clean girl/boy aesthetic, dompet ikut bersih (dari utang).']
    },
    ortu: {
      ro: ['🤲 Kiriman ke orang tua {per}: {amt}.', 'Kamu kirim {pct}% pengeluaranmu buat orang tua.', 'Transfer ke orang tua {n}× {per}.'],
      rp: ['Sandwich generation detected. Semangat ya, kamu hebat 🥪💪', 'Roti lapis paling tangguh se-Indonesia. Semoga rezekimu terus lancar.', 'Berbakti itu mulia, jangan lupa sisihkan buat dirimu juga ya.', 'Doa orang tua menyertaimu, semoga cuanmu berlipat.', 'Kamu tulang punggung keluarga, tulang punggungnya jangan sampai encok ya.', 'Nggak semua pahlawan pakai jubah, ada yang pakai m-banking.', 'Sandwich-nya berat, tapi kamu kuat. Pelan-pelan bangun dana daruratmu.', 'Rezeki yang dibagi nggak akan berkurang. Semoga sukses di kemudian hari 🙏'],
      ho: ['Kamu bantu orang tua {amt} {per}.', 'Berbakti {n}× {per} — keren banget.'],
      hp: ['Anak berbakti, rezeki pasti dilancarkan 🤲', 'Orang tuamu pasti bangga banget.', 'Kamu sandwich generation paling tangguh 🥪✨', 'Kebaikanmu bakal balik berlipat.', 'Hebat, kamu jagain keluarga & dirimu sekaligus.']
    },
    saudara: {
      ro: ['👫 Kiriman ke adik/kakak {per}: {amt}.', 'Kamu bantu saudara {n}× {per}.', 'Kiriman saudara makan {pct}% pengeluaranmu.'],
      rp: ['Kakak/adik terbaik di dunia, sandwich-nya berlapis-lapis 🥪', 'Uang saku adikmu lebih stabil dari gajimu. Semangat!', 'Kamu ATM berjalan keluarga, jangan lupa isi ulang buat diri sendiri.', 'Saudaramu beruntung punya kamu. Semoga sukses terus ya 🙏', 'Peran ganda: anak + sponsor keluarga. Respect.', 'Bantu saudara itu mulia, tetap pasang batas sehat ya.'],
      ho: ['Kamu support saudara {amt} {per}.', 'Bantu saudara {n}× {per}, keren.'],
      hp: ['Family first, kamu luar biasa 👫', 'Kakak/adik idaman semua orang.', 'Rezekimu pasti makin luas.', 'Kebaikan kecil, dampak besar.', 'Kamu bikin keluarga makin kuat 💪']
    },
    sosial: {
      ro: ['🤝 Sosial & donasi {per}: {amt}.', '{n}× kondangan/donasi {per}.', 'Sosial makan {pct}% pengeluaranmu.'],
      rp: ['Musim kondangan, amplopmu tebal, dompetmu tipis.', 'Kamu donatur tetap semua acara.', 'Undangan nikah teman bertubi-tubi, kapan undanganmu sendiri? 😆', 'Baik hati boleh, jangan sampai kamu yang butuh donasi.', 'Patungan kado tiap minggu, kamu sponsor utamanya.', 'Kamu terlalu baik untuk dompet ini.'],
      ho: ['Kamu berbagi {amt} {per}.', 'Donasi/sosial {n}× {per} — hati emas.'],
      hp: ['Berbagi itu keren, kamu keren 💛', 'Hati emas detected.', 'Kebaikanmu pasti dibalas.', 'Sosialita yang dermawan ✨', 'Dunia butuh lebih banyak orang kayak kamu.']
    },
    cicilan: {
      ro: ['💳 Cicilan/utang {per}: {amt}.', 'Cicilan makan {pct}% pengeluaranmu.', 'Kamu bayar cicilan {n}× {per}.'],
      rp: ['Paylater bukan uang tambahan, bestie.', 'Cicilan lancar, tapi jangan nambah cicilan baru ya.', 'Barangnya udah rusak, cicilannya belum lunas.', 'Kamu nyicil HP atau nyicil penyesalan?', 'Bunga cicilan lebih subur dari tanaman hiasmu.', 'Lunasi satu, jangan buka dua.'],
      ho: ['Kamu bayar cicilan {amt} tepat waktu {per}.', 'Cicilan konsisten dibayar {n}×.'],
      hp: ['Bayar utang tepat waktu = green flag 🟢', 'Selangkah lagi menuju bebas utang!', 'Credit score-mu bangga.', 'Disiplin bayar cicilan, respect.', 'Lunas sebentar lagi, semangat!']
    },
    'lain-out': {
      ro: ['📦 Pengeluaran "Lainnya" {per}: {amt}.', '{n}× transaksi tanpa kategori jelas.', '"Lainnya" makan {pct}% pengeluaranmu.'],
      rp: ['"Lainnya" itu apa sih, bestie? Spill.', 'Misterius banget pengeluaranmu.', 'Kategori "lainnya" adalah tempat persembunyian barang aneh.', 'Kamu beli apa sampai malu dikategorikan?', 'Barang random dari marketplace detected.', 'Pasti ada barang lucu-lucu nggak penting di sini.'],
      ho: ['"Lainnya" cuma {amt} {per}.', 'Pengeluaran random cuma {pct}%.'],
      hp: ['Rapi, hampir semua punya kategori 👏', 'Pencatatan detail banget.', 'Kamu tahu persis duitmu ke mana.', 'Organized queen/king.', 'Data kamu bersih kinclong ✨']
    }
  },

  beh: {
    saveHigh: { mode: 'h', o: ['Kamu nabung {pct}% dari pemasukan {per}.', 'Tabungan bersih {per}: {amt}.', 'Rasio nabungmu {pct}% — di atas rata-rata.'],
      p: ['Financial glow up era ✨', 'Future you lagi sujud syukur.', 'Ini baru namanya main character.', 'Rich auntie/uncle energy loading…', 'Kamu bukan hemat, kamu strategis.', 'Tabunganmu lebih sehat dari pola tidurmu.', 'Slay, tapi versi finansial 💅', 'Dana pensiun: "akhirnya diperhatikan juga".'] },
    saveLow: { mode: 'r', o: ['Nabung cuma {pct}% dari pemasukan {per}.', 'Tabungan bersih {per} cuma {amt}.', 'Dari {amt} pemasukan, yang ditabung sedikit banget.'],
      p: ['Itu nabung atau sekadar mampir?', 'Tabunganmu lagi diet ketat.', 'Celengan ayam pun kecewa.', 'Future you lagi nangis di pojokan.', 'Prinsip "nabung sisa" jarang ada sisanya.', 'Coba "bayar diri sendiri dulu" pas gajian.', 'Nabung itu bukan opsi, itu kewajiban, bestie.', 'Pelan-pelan, mulai 10% dulu juga udah keren.'] },
    saveZero: { mode: 'r', o: ['Belum ada setoran tabungan {per}.', 'Tabungan {per}: nol besar.', 'Kantong tabungan belum disentuh {per}.'],
      p: ['Celenganmu lagi puasa total.', 'Tabungan: "aku dianggap apa?"', 'Nabung Rp10 ribu juga lebih baik dari nol.', 'Bikin auto-debet biar nggak lupa.', 'Masa depan nunggu kabar darimu.', 'Yuk mulai hari ini, sekecil apa pun.'] },
    invest: { mode: 'h', o: ['Kamu investasi {amt} {per}.', 'Kantong investasimu sekarang {amt}.', 'Investasi rutin {n}× {per}.'],
      p: ['Warren Buffett versi lokal 📈', 'Duitmu lagi kerja lembur buat kamu.', 'Compound interest adalah sahabatmu.', 'Investor muda detected, respect.', 'Bukan judi, ini investasi. Pinter!', 'Pasar naik turun, kamu tetap konsisten.', 'Portofolio > outfit, kamu paham.', 'Cuan jangka panjang loading…'] },
    investNone: { mode: 'r', o: ['Belum ada investasi {per}.', 'Kantong investasi masih kosong.', 'Investasi {per}: belum dimulai.'],
      p: ['Uang yang diam itu digerogoti inflasi.', 'Reksa dana mulai Rp10 ribu lho.', 'Investasi terbaik adalah yang dimulai hari ini.', 'Inflasi jalan terus, kamu kapan?', 'Coba belajar 1 instrumen dulu, pelan-pelan.', 'Jangan cuma lihat orang flexing cuan saham.'] },
    darStrong: { mode: 'h', o: ['Dana daruratmu {amt}.', 'Dana darurat cukup buat ±{n} bulan hidup.', 'Kantong darurat sehat: {amt}.'],
      p: ['Badai datang? Kamu siap ☔', 'Tidur nyenyak karena dana darurat aman.', 'Ini fondasi finansial yang kuat.', 'Kamu bukan panik, kamu prepared.', 'Plot twist hidup? Bring it on.', 'Financial security unlocked 🔓'] },
    darWeak: { mode: 'r', o: ['Dana daruratmu masih {amt}.', 'Kantong darurat belum terisi.', 'Dana darurat belum cukup sebulan.'],
      p: ['Hidup penuh plot twist, siapin bantalannya.', 'HP rusak mendadak, mau pakai apa?', 'Dana darurat dulu, healing kemudian.', 'Target awal: 3× pengeluaran bulanan.', 'Sisihkan dikit tiap gajian, pasti kekumpul.', 'Jangan sampai darurat jadi pinjol.'] },
    sandwich: { mode: 'both', o: ['{pct}% pemasukanmu buat keluarga {per}.', 'Kamu kirim {amt} ke keluarga {per}.', 'Kiriman ke keluarga {per}: {amt}.'],
      p: ['Sandwich generation paling tangguh 🥪💪', 'Semangat ya, kamu hebat banget nanggung semuanya.', 'Berbakti itu berpahala, tapi jaga dirimu juga.', 'Semoga sukses di kemudian hari & rezekimu berlipat 🙏', 'Kamu pahlawan tanpa tanda jasa versi keluarga.', 'Atur porsi: keluarga, kamu, masa depan. Bisa kok!', 'Nggak gampang, tapi kamu tetap jalan. Respect.', 'Kamu kuat, tapi boleh kok capek. Istirahat ya.'] },
    budgetOver: { mode: 'r', o: ['Budget {per} jebol {pct}%.', 'Kamu lewat {amt} dari budget.', 'Budget habis, padahal masih {days} hari lagi.'],
      p: ['Budget itu batas, bukan saran 😭', 'Rem blong detected 🛑', 'Mode hemat: aktifkan sekarang!', 'Sisa bulan ini: makan mi instan arc.', 'Kartu debit butuh healing juga.', 'Mulai besok, cuma kebutuhan pokok ya.', 'Dompetmu minta cuti.', 'Ini bukan budgeting, ini budget-ending.'] },
    budgetSafe: { mode: 'h', o: ['Budget {per} masih aman: baru {pct}%.', 'Sisa budget {amt}.', 'Pengeluaranmu di bawah target.'],
      p: ['Kamu jago banget ngerem 🛑✨', 'Disiplin level ninja.', 'Budget dijaga, mental dijaga.', 'Self-control kamu bikin iri.', 'Pertahankan sampai akhir bulan!', 'Finance bro/sis certified ✅'] },
    spendUp: { mode: 'r', o: ['Pengeluaran naik {pct}% dari {prev}.', 'Kamu keluar {amt} lebih banyak dari {prev}.', 'Grafik pengeluaranmu naik kayak saham meme.'],
      p: ['Inflasi pribadimu kenceng juga 📈', 'Gaya hidup naik kelas, gaji belum.', 'Lifestyle creep detected.', 'Ada apa nih? Lagi banyak acara?', 'Coba cek kategori yang paling naik.', 'Naiknya grafik ini bukan kabar baik, bestie.'] },
    spendDown: { mode: 'h', o: ['Pengeluaran turun {pct}% dari {prev}.', 'Kamu hemat {amt} dibanding {prev}.', 'Grafik pengeluaranmu turun 📉'],
      p: ['Main character energy 💅', 'Hemat tanpa drama, keren!', 'Kamu lagi on a roll.', 'Turun grafik, naik derajat.', 'Ini baru tren yang bagus.', 'Lanjutkan, kamu lagi di jalur yang benar.'] },
    hangHigh: { mode: 'r', o: ['Nongkrong {per}: {amt}.', 'Nongkrong makan {pct}% pengeluaranmu.', '{n}× transaksi nongkrong {per}.'],
      p: ['Temanmu kenyang, dompetmu yang diet 😭', 'Kamu social butterfly, dompetmu ulat.', 'FOMO itu mahal ya ternyata.', 'Nongkrong is your cardio.', 'Coba nongkrong di rumah, bawa snack sendiri.', 'Circle-mu kuat, saldo-mu lemah.', 'Split bill selalu kamu yang nalangin?', 'Weekend-mu meriah, Senin-mu meringis.'] },
    wantHigh: { mode: 'r', o: ['Belanja & liburan {per}: {amt}.', 'Keinginan nyedot {pct}% pengeluaranmu.', 'Self-reward {per} tembus {amt}.'],
      p: ['Healing terus, kapan healing ke tabungan?', 'Self-reward boleh, self-bankrupt jangan.', 'Treat yourself bukan tiap hari, bestie.', 'Retail therapy tagihannya nyata.', 'Kamu layak bahagia, dompet juga.', 'Wishlist boleh panjang, checkout-nya pendekin.'] },
    primerHigh: { mode: 'h', o: ['{pct}% pengeluaranmu buat kebutuhan pokok.', 'Kebutuhan primer {per}: {amt}.', 'Mayoritas duitmu ke kebutuhan, bukan keinginan.'],
      p: ['Prioritasmu juara 🏆', 'Hidup sederhana, mindset kaya.', 'Kebutuhan dulu, keinginan kemudian. Mantap.', 'Kamu budget-er yang realistis.', 'No flex, just smart.', 'Dewasa finansial unlocked.'] },
    streakLong: { mode: 'h', o: ['{n} hari berturut-turut kamu nyatat.', 'Streak {n} hari dan masih nyala 🔥', 'Konsisten {n} hari tanpa putus.'],
      p: ['Konsistensimu bikin iri 🔥', 'Disiplin itu sexy.', 'Habit tracker paling rajin.', 'Kamu bukti kebiasaan bisa dibangun.', 'Api streakmu lebih awet dari hubungan temanmu.', 'Keep the fire burning!'] },
    streakBroken: { mode: 'r', o: ['Kemarin kamu lupa nyatat.', 'Ada hari bolong di catatanmu.', 'Streak-mu sempat putus.'],
      p: ['Api streak-mu sempat padam 🥲', 'Nyatat itu 1 menit, lupa itu selamanya.', 'Ayo, pasang pengingat harian!', 'Duit nggak hilang, cuma catatannya yang hilang.', 'Konsisten itu susah, tapi kamu bisa.', 'Spill dong, kemarin beli apa?'] },
    manyTx: { mode: 'r', o: ['{n} transaksi {per}.', 'Kamu transaksi {n}× {per}.', 'Rata-rata {avg} transaksi per hari.'],
      p: ['Kamu belanja atau speedrun checkout?', 'Jempolmu lebih aktif dari otakmu.', 'Notifikasi m-banking kamu nggak pernah sepi.', 'Banyak transaksi kecil = bocor halus.', 'Coba satu hari no-spend challenge.', 'Kamu customer favorit semua toko.'] },
    fewTx: { mode: 'h', o: ['Cuma {n} transaksi {per}.', 'Kamu jarang belanja {per}.', 'Transaksimu minimalis {per}.'],
      p: ['Minimalis sejati 🤍', 'Hemat tanpa usaha, bakat alami.', 'No-spend era, kamu menang.', 'Dompetmu jarang dibuka, bagus!', 'Kamu kebal godaan diskon.', 'Kalem tapi cuan.'] },
    bigTx: { mode: 'r', o: ['Transaksi terbesarmu {amt} buat {cat}.', 'Sekali bayar {amt} di {cat}.', '{cat} nyedot {amt} dalam satu kali transaksi.'],
      p: ['Semoga worth it ya 🙂', 'Gesek sekali, nyesel berkali-kali?', 'Big purchase energy.', 'Udah dipikirin 3 hari sebelum beli?', 'Kartu kredit/debitmu kaget.', 'Itu beli barang atau beli kebahagiaan sesaat?'] },
    smallLeaks: { mode: 'r', o: ['{n} transaksi kecil di bawah Rp20 rb, totalnya {amt}.', 'Pengeluaran receh {per}: {amt}.', 'Transaksi kecil-kecil numpuk jadi {amt}.'],
      p: ['Sedikit-sedikit lama-lama jadi bukit… tagihan.', 'Bocor halus itu nyata.', 'Receh tapi rutin = mahal.', 'Latte factor versi Indonesia.', 'Kecil di mata, besar di total.', 'Kamu dirampok pelan-pelan oleh dirimu sendiri.'] },
    weekend: { mode: 'r', o: ['{pct}% pengeluaranmu terjadi di akhir pekan.', 'Sabtu-Minggu nyedot {amt}.', 'Weekend-mu paling boros: {amt}.'],
      p: ['Weekend warrior, Monday worrier.', 'Senin sampai Jumat hemat, Sabtu-Minggu khilaf.', 'Akhir pekan = akhir tabungan.', 'Malam minggu memang mahal ya.', 'Coba weekend gratisan: jogging, piknik, nonton di rumah.', 'Hari libur bukan hari bebas budget.'] },
    payday: { mode: 'r', o: ['{pct}% pengeluaranmu terjadi 3 hari setelah gajian.', 'Habis gajian langsung keluar {amt}.', 'Gajian masuk, {amt} langsung terbang.'],
      p: ['Gaji numpang lewat 💨', 'Payday splurge detected.', 'Tanggal muda serasa sultan, tanggal tua serasa santri.', 'Pas gajian, pindahin dulu ke tabungan.', 'Gajimu kayak mantan: datang sebentar, pergi tanpa pamit.', 'Rem dulu, bulan masih panjang.'] },
    negative: { mode: 'r', o: ['Saldo {per} minus {amt}.', 'Kamu keluar lebih banyak dari yang masuk.', 'Arus kasmu {per} negatif.'],
      p: ['Ini bukan saldo, ini plot twist 😵', 'Defisit kayak APBN.', 'Saatnya mode survival.', 'Cek lagi: mana yang bisa ditunda?', 'Jangan sampai nutup lubang gali lubang.', 'Tarik napas, kurangi keinginan, kamu bisa.'] },
    noIncome: { mode: 'r', o: ['Belum ada pemasukan tercatat {per}.', 'Pemasukan {per}: nol.', 'Yang ada cuma pengeluaran {per}.'],
      p: ['Gajinya belum masuk atau lupa dicatat?', 'Duit keluar terus, masuknya kapan?', 'Catat pemasukannya juga ya biar rasio akurat.', 'Hidup dari tabungan? Hati-hati ya.', 'Semoga rezeki segera datang 🙏', 'Cuan, kamu di mana?'] },
    freelance: { mode: 'h', o: ['Pemasukan freelance {per}: {amt}.', 'Kamu dapat {amt} dari side hustle.', 'Freelance nyumbang {pct}% pemasukanmu.'],
      p: ['Side hustle-mu jalan, keren! 💻', 'Hustler sejati.', 'Pemasukan ganda = tidur lebih nyenyak.', 'Klien puas, dompet puas.', 'Ingat sisihkan buat pajak & dana darurat ya.', 'Entrepreneur in the making 🚀'] },
    dividen: { mode: 'h', o: ['Dividen {per}: {amt}.', 'Kamu terima {amt} dari investasi.', 'Passive income masuk {amt}.'],
      p: ['Duit kerja sambil kamu tidur 😴💰', 'Passive income unlocked.', 'Ini baru namanya cuan elegan.', 'Reinvest biar makin gede!', 'Investor gang 📈', 'Satu langkah menuju financial freedom.'] },
    bonus: { mode: 'both', o: ['Dapat bonus/THR {amt} {per}.', 'Ada rezeki tambahan {amt}.', 'Bonus masuk {amt}.'],
      p: ['Jangan langsung dihabisin ya!', 'Bagi dulu: tabungan, investasi, baru self-reward.', 'Rezeki nomplok, jangan nomplok di keranjang belanja.', 'Bonusnya buat masa depan, bukan buat checkout.', 'Selamat! Kerja kerasmu terbayar 🎉', 'Mantap, dompetmu lagi bahagia.'] },
    multiIncome: { mode: 'h', o: ['Kamu punya {n} sumber pemasukan {per}.', 'Pemasukan datang dari {n} arah.', '{n} sumber cuan aktif.'],
      p: ['Diversifikasi pemasukan, smart move.', 'Multi-talenta, multi-cuan.', 'Nggak bergantung satu sumber, keren.', 'Kamu CEO hidupmu sendiri.', 'Pemasukan beragam, risiko berkurang.', 'Hustle smart, not just hard.'] },
    wdSavings: { mode: 'r', o: ['Kamu pakai {amt} dari tabungan {per}.', 'Tabungan dicolek {n}× {per}.', 'Dana tabungan terpakai {amt}.'],
      p: ['Tabungan bukan ATM cadangan, bestie.', 'Ambil dikit nggak papa, asal diisi lagi.', 'Celengan: "aku dibobol lagi?"', 'Darurat beneran atau darurat pengen?', 'Pakai tabungan itu wajar, asal terencana.', 'Isi ulang bulan depan ya!'] },
    newUser: { mode: 'h', o: ['Kamu baru {days} hari pakai Dompetku.', 'Datamu baru {n} transaksi.', 'Perjalanan finansialmu baru dimulai.'],
      p: ['Langkah pertama paling susah, kamu udah lewat 🎉', 'Welcome to the finance glow up club ✨', 'Nyatat aja udah keren, sumpah.', 'Datanya masih dikit, roast-nya nanti makin pedas 😏', 'Konsisten 7 hari, lihat bedanya.', 'Proud of you for starting.'] },
    lateMonthBroke: { mode: 'r', o: ['Tanggal tua, saldo tinggal {amt}.', 'Sisa {days} hari, saldo {amt}.', 'Akhir bulan mendekat, dompet menipis.'],
      p: ['Tanggal tua arc dimulai 🍜', 'Mi instan sudah menunggumu.', 'Mode bertahan hidup: ON.', 'Semangat, gajian sebentar lagi!', 'Kurangi jajan, perbanyak doa.', 'Tahan, jangan checkout dulu.'] },
    richMonth: { mode: 'h', o: ['Saldo {per} masih {amt}.', 'Kamu surplus {amt} {per}.', 'Arus kasmu positif {amt}.'],
      p: ['Surplus era 💸', 'Dompetmu lagi glowing.', 'Pindahin sebagian ke tabungan biar makin aman.', 'Kamu lagi di puncak permainan.', 'Cuan stabil, hati tenang.', 'Ini rasanya punya kendali atas uang.'] }
  },

  generic: {
    r: ['Aku nyari bahan roast tapi keuanganmu rapi banget. Nyebelin 😤', 'Datanya kurang pedas, catat lebih banyak dong biar aku bisa ngeroast.', 'Kamu terlalu sempurna, aku nggak tega.', 'Roast-ku mogok, kamu kebanyakan bener.'],
    h: ['Udah mau nyatat keuangan aja udah keren 💪', 'Nggak semua orang berani lihat angkanya. Kamu berani.', 'Langkah kecil hari ini, cuan besar nanti.', 'Kamu lagi bangun kebiasaan terbaik dalam hidupmu.']
  }
};

// Pembuka tambahan yang berlaku untuk semua kategori
(function () {
  const R = window.ROAST;
  for (const k in R.cat) {
    R.cat[k].ro.push('{cat} jadi juara pengeluaranmu {per} ({amt}).');
    R.cat[k].ho.push('{cat} {per} masih dalam batas wajar: {amt}.');
  }
  R.beh.danaLibur = { mode: 'h', o: ['Kamu nyisihin {amt} ke Dana Liburan {per}.', 'Kantong liburanmu sekarang {amt}.', 'Sinking fund liburan aktif: {amt}.'],
    p: ['Liburan tanpa ngutang, planner sejati ✈️', 'Healing terencana = healing tanpa penyesalan.', 'Pantai menunggu, dompet tetap aman.', 'Kamu traveler yang cerdas.', 'Next trip: fully funded 💸', 'Ini cara liburan orang dewasa.'] };
  R.beh.tabunganBig = { mode: 'h', o: ['Total tabunganmu {amt}.', 'Semua kantong tabunganmu: {amt}.', 'Kekayaan tabunganmu sekarang {amt}.'],
    p: ['Celenganmu lagi kenyang 🐷✨', 'Pelan tapi pasti, gunung tabungan terbentuk.', 'Rich in the making.', 'Ini hasil disiplin, bukan keberuntungan.', 'Keep stacking 💰', 'Kamu panutan anak kos se-Indonesia.'] };
})();
