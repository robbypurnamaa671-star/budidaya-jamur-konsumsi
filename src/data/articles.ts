// Business lessons and short knowledge articles. Body markup: blank line between
// paragraphs, "## " heading, "- " bullet, "> " highlighted note, [[term]] glossary link.

export interface Article {
  id: string
  kind: 'bisnis' | 'tips'
  category: string
  title: string
  summary: string
  body: string
}

const B = (id: string, category: string, title: string, summary: string, body: string): Article => ({ id, kind: 'bisnis', category, title, summary, body })
const T = (id: string, category: string, title: string, summary: string, body: string): Article => ({ id, kind: 'tips', category, title, summary, body })

export const BUSINESS: Article[] = [
  B('usaha-dari-rumah', 'Memulai', 'Memulai usaha jamur dari rumah', 'Langkah awal yang realistis dengan risiko kecil.',
    `Usaha jamur bisa dimulai dari pekarangan atau ruang kosong di rumah. Kuncinya adalah mulai kecil, belajar dari setiap siklus, dan memastikan ada pembeli.

## Langkah awal
- Pelajari panduan budidaya tahap 1–6 di aplikasi ini.
- Kunjungi petani jamur untuk melihat proses nyata.
- Mulai dengan 300–1.000 baglog siap produksi.
- Catat semua biaya dan hasil panen sejak hari pertama.
- Tawarkan hasil ke tetangga, warung, dan pedagang sayur terdekat.

## Setelah satu siklus
Evaluasi tingkat kontaminasi, hasil per baglog, dan keuntungan. Jika hasilnya baik dan pembeli bertambah, tambah baglog bertahap atau mulai belajar membuat baglog sendiri.

> Usaha jamur bukan cara cepat kaya. Keuntungan datang dari perawatan konsisten, pencatatan, dan pemasaran yang tekun.`),
  B('skala-produksi', 'Memulai', 'Menentukan skala produksi', 'Sesuaikan jumlah baglog dengan pasar, modal, dan tenaga.',
    `Skala produksi ideal adalah yang hasilnya bisa Anda rawat dan jual seluruhnya.

## Pertimbangan
- Permintaan pasar: berapa kg per hari yang bisa terjual?
- Tenaga: satu orang bisa merawat sekitar beberapa ribu baglog, tergantung pengalaman dan alat.
- Modal dan dana cadangan.
- Luas kumbung (lihat Kalkulator Kapasitas Kumbung).

## Panen yang stabil
Pembeli menyukai pasokan yang rutin. Isi kumbung secara bertahap, misalnya beberapa ratus baglog setiap 2–4 minggu, agar selalu ada baglog di masa produktif.

Gunakan Kalkulator Kebutuhan Baglog untuk menghitung jumlah baglog dari target panen per bulan.`),
  B('modal-awal', 'Keuangan', 'Menghitung modal awal', 'Bedakan investasi, biaya produksi, dan dana cadangan.',
    `Modal usaha jamur terdiri dari tiga bagian.

## 1. Modal awal (investasi)
Kumbung, rak, drum sterilisasi, alat pengabut, timbangan, dan peralatan lain yang dipakai bertahun-tahun.

## 2. Biaya produksi
Baglog atau bahan media, bibit, plastik, cincin, bahan bakar, dan tenaga kerja per siklus.

## 3. Dana cadangan
Biaya operasional selama menunggu panen pertama dan cadangan bila ada kegagalan.

## Di aplikasi ini
Catat investasi sebagai "Modal awal" di menu Keuangan. Aplikasi memisahkannya dari pengeluaran rutin, lalu menampilkan berapa persen modal yang sudah kembali dari keuntungan bersih.

> Gunakan harga di daerah Anda. Semua angka contoh di aplikasi ini adalah simulasi.`),
  B('lokasi-usaha', 'Memulai', 'Memilih lokasi usaha', 'Lokasi memengaruhi biaya perawatan dan akses pasar.',
    `Lokasi yang tepat menghemat biaya dan tenaga.

- Teduh dan sejuk sehingga kelembapan mudah dijaga.
- Dekat sumber air bersih.
- Jauh dari kandang, tempat sampah, dan polusi.
- Akses jalan yang memudahkan pengiriman pagi hari.
- Dekat dengan pasar atau pembeli agar jamur tetap segar saat tiba.

Jika lahan terbatas, kumbung kecil di belakang rumah dengan rak bertingkat sudah cukup untuk memulai.`),
  B('target-pasar', 'Pemasaran', 'Menentukan target pasar', 'Kenali siapa yang membeli dan berapa banyak.',
    `Target pasar menentukan cara Anda mengemas, memberi harga, dan mengirim jamur.

## Pilihan pasar
- Rumah tangga dan tetangga: kemasan kecil, harga eceran.
- Pedagang pasar dan pengepul: jumlah besar, harga grosir.
- Warung makan, rumah makan, dan penjual jamur krispi: pasokan rutin.
- Toko sayur dan swalayan: kualitas seragam dan kemasan rapi.

## Cara mengenali pasar
Tanyakan langsung kebutuhan harian, harga beli, dan syarat kualitas. Catat calon pembeli dan kebutuhannya sebelum menambah produksi.`),
  B('harga-jual', 'Keuangan', 'Menentukan harga jual', 'Harga yang menutup biaya dan tetap bersaing.',
    `Harga jual harus menutup seluruh biaya dan menyisakan keuntungan, tetapi tetap masuk akal dibanding harga pasar.

## Langkah
- Hitung biaya pokok per kg: total biaya dibagi berat jamur yang terjual.
- Tentukan margin yang diinginkan.
- Bandingkan dengan harga pasar di daerah Anda.
- Bedakan harga grosir dan eceran.

## Rumus margin
Harga = biaya pokok ÷ (1 − margin). Contoh simulasi: biaya pokok Rp8.000/kg dengan margin 30% menjadi sekitar Rp11.430/kg.

Gunakan Kalkulator Harga Jual untuk menghitung harga per kg dan per kemasan.`),
  B('jual-segar', 'Pemasaran', 'Menjual jamur segar', 'Kecepatan dan kesegaran adalah kunci.',
    `Jamur segar paling laku dan paling mudah rusak.

- Panen pagi, kirim pada hari yang sama.
- Sortir berdasarkan ukuran dan kualitas.
- Jangan mencuci jamur sebelum dijual.
- Gunakan keranjang berventilasi, bukan karung tertutup.
- Sepakati jadwal antar dengan pembeli tetap.

Jamur yang tidak terjual bisa diolah agar tidak terbuang.`),
  B('pengemasan', 'Produk', 'Pengemasan produk', 'Kemasan sederhana yang menjaga kualitas dan menaikkan nilai.',
    `Kemasan melindungi jamur dan membantu pembeli mengenali produk Anda.

- Pilih ukuran sesuai pasar (misalnya 200–250 g untuk eceran).
- Plastik atau mika dengan lubang ventilasi kecil.
- Label nama usaha, berat, dan tanggal panen.
- Masukkan biaya kemasan ke dalam harga jual.

> Untuk produk olahan seperti keripik jamur, biasanya diperlukan izin edar (misalnya PIRT). Tanyakan ke dinas kesehatan atau dinas terkait di daerah Anda.`),
  B('menjaga-kualitas', 'Produk', 'Menjaga kualitas produk', 'Kualitas yang konsisten membuat pembeli kembali.',
    `Pembeli tetap datang karena kualitas yang bisa diandalkan.

- Panen tepat waktu, jangan terlalu tua.
- Tangani jamur dengan lembut dan bersih.
- Sortir dan pisahkan grade.
- Simpan di tempat sejuk; gunakan pendingin bila perlu.
- Jangan pernah menjual jamur yang berlendir, berbau, atau tumbuh dari baglog terkontaminasi.

Catat kualitas setiap panen di aplikasi untuk melihat apakah perawatan Anda membaik.`),
  B('menemukan-pelanggan', 'Pemasaran', 'Menemukan pelanggan', 'Cara sederhana membangun pembeli tetap.',
    `Pelanggan tetap adalah aset terbesar usaha jamur.

- Tawarkan contoh gratis kepada warung dan rumah makan.
- Manfaatkan grup pesan dan media sosial lingkungan.
- Jaga ketepatan waktu dan kualitas.
- Minta masukan dan perbaiki.
- Catat pelanggan dan pesanan rutin di jurnal.

Bangun hubungan baik: pembeli yang puas akan merekomendasikan Anda.`),
  B('pasar-tradisional', 'Pemasaran', 'Menjual ke pasar tradisional', 'Volume besar dengan harga grosir.',
    `Pasar tradisional menyerap jamur dalam jumlah besar, biasanya melalui pedagang atau pengepul.

- Kenali pedagang jamur di pasar terdekat.
- Tanyakan kebutuhan harian dan harga beli.
- Antar pagi-pagi sebelum pasar ramai.
- Siapkan harga grosir yang tetap menguntungkan.

Harga di pasar bisa naik turun mengikuti pasokan. Catat harga jual di setiap panen agar Anda tahu polanya.`),
  B('restoran', 'Pemasaran', 'Menjual ke restoran dan usaha kuliner', 'Pasokan rutin dengan standar kualitas.',
    `Rumah makan, penjual jamur krispi, dan katering membutuhkan pasokan rutin.

- Tawarkan contoh dan daftar harga.
- Pastikan Anda sanggup memasok rutin sesuai jumlah yang diminta.
- Sepakati cara pembayaran dan jadwal antar.
- Jaga kualitas seragam.

Pembeli kuliner menghargai ketepatan pasokan lebih dari sekadar harga murah.`),
  B('olahan', 'Produk', 'Mengolah jamur menjadi produk makanan', 'Nilai tambah dari jamur yang tidak terjual segar.',
    `Olahan jamur memperpanjang umur produk dan menambah pendapatan.

## Contoh olahan
- Jamur krispi dan keripik jamur.
- Nugget, bakso, atau sate jamur.
- Abon jamur.
- Jamur kuping kering.

## Perhatikan
- Kebersihan dapur dan bahan.
- Label dan izin edar sesuai aturan setempat.
- Hitung biaya bahan, minyak, kemasan, dan tenaga dalam harga jual.

Catat penjualan olahan sebagai "Penjualan jamur olahan" di menu Keuangan.`),
  B('mengembangkan', 'Pengembangan', 'Mengembangkan kapasitas produksi', 'Tumbuh bertahap berdasarkan data.',
    `Kembangkan usaha berdasarkan data, bukan perkiraan.

## Sebelum menambah kapasitas
- Tingkat kontaminasi sudah rendah dan stabil.
- Hasil per baglog sesuai harapan.
- Ada pembeli untuk tambahan hasil.
- Arus kas mencukupi.

## Pilihan pengembangan
- Menambah kumbung atau rak.
- Membuat baglog sendiri untuk menekan biaya.
- Menjual baglog atau bibit ke petani lain.
- Mengembangkan produk olahan.

Gunakan statistik produksi dan keuangan di aplikasi ini untuk mengambil keputusan.`),
]

export const TIPS: Article[] = [
  T('kenapa-kelembapan', 'Lingkungan', 'Mengapa kelembapan penting?', 'Jamur sebagian besar terdiri dari air.',
    `Jamur segar terdiri dari sekitar 90% air. Saat udara kering, permukaan jamur dan media kehilangan air sehingga bakal jamur mati dan tepi tudung pecah.

Sebaliknya, kelembapan berlebihan sampai air menggenang memancing bakteri dan membuat jamur berlendir.

> Jaga kelembapan sesuai jenis jamur dengan pengabutan halus dan catat angkanya setiap hari.`),
  T('kebersihan-kumbung', 'Kebersihan', 'Mengapa kebersihan kumbung harus dijaga?', 'Spora liar ada di mana-mana.',
    `Udara di sekitar kita penuh [[spora]] jamur liar dan bakteri. Kumbung yang kotor, penuh sisa jamur dan baglog afkir, menjadi tempat berkembang biak hama dan mikroba pengganggu.

- Buang sisa jamur dan baglog afkir jauh dari kumbung.
- Sapu dan taburi kapur di lantai secara berkala.
- Pasang kasa pada ventilasi.`),
  T('fungsi-miselium', 'Dasar', 'Apa fungsi miselium?', 'Miselium adalah "akar" sekaligus tubuh utama jamur.',
    `[[miselium|Miselium]] adalah jaringan benang halus yang mengurai media dan menyerap makanan. Jamur yang kita panen hanyalah [[tubuh-buah|tubuh buah]], bagian kecil dari organisme jamur.

Miselium yang kuat dan memenuhi baglog adalah syarat agar jamur tumbuh banyak dan sehat.`),
  T('kenapa-kontaminasi', 'Kebersihan', 'Mengapa baglog bisa terkontaminasi?', 'Mikroba lain ikut tumbuh dan bersaing.',
    `Kontaminasi terjadi saat mikroba lain masuk dan tumbuh lebih cepat dari bibit.

## Penyebab umum
- Sterilisasi kurang lama atau tidak merata.
- Inokulasi di tempat kotor atau berangin.
- Bibit sudah tercemar.
- Plastik bocor atau penutup lepas.
- Media terlalu basah atau dedak berlebihan.

Lihat Panduan Masalah & Kontaminasi untuk mengenali gejalanya.`),
  T('waktu-panen-terbaik', 'Panen', 'Kapan waktu terbaik melakukan pemanenan?', 'Pagi hari, saat tepi tudung masih menggulung.',
    `Jamur tiram paling baik dipanen pagi hari saat udara sejuk, ketika tepi tudung masih sedikit menggulung ke bawah.

Jamur yang terlalu tua tudungnya datar atau bergelombang, lebih cepat rusak, dan melepaskan banyak spora.`),
  T('kualitas-pasca-panen', 'Panen', 'Bagaimana menjaga kualitas jamur setelah dipanen?', 'Sejuk, bersih, dan berventilasi.',
    `- Jangan mencuci jamur sebelum disimpan atau dijual.
- Letakkan di keranjang berventilasi, tudung menghadap ke atas.
- Simpan di tempat sejuk; gunakan pendingin untuk jamur tiram (kecuali jamur merang).
- Kemas dengan plastik berlubang, bukan kantong rapat.
- Jual secepatnya.`),
  T('jamur-kecil', 'Masalah', 'Apa penyebab jamur tumbuh kecil?', 'Biasanya lingkungan atau umur baglog.',
    `Jamur kecil bisa disebabkan kelembapan kurang, suhu terlalu panas, udara pengap, atau baglog yang sudah tua dan nutrisinya menipis.

Bandingkan catatan kondisi kumbung dengan rentang rekomendasi dan perhatikan umur baglog.`),
  T('kurangi-kerusakan', 'Panen', 'Bagaimana mengurangi kerusakan hasil panen?', 'Tangani dengan lembut dan cepat.',
    `- Panen dengan memutar pangkal rumpun, bukan menarik tudung.
- Jangan menumpuk jamur terlalu tinggi.
- Gunakan wadah yang tidak menekan jamur.
- Segera simpan di tempat sejuk.
- Pisahkan jamur rusak agar tidak menular ke yang baik.`),
  T('membaca-higrometer', 'Lingkungan', 'Cara membaca termometer-higrometer dengan benar', 'Letak alat memengaruhi angka.',
    `- Letakkan di tengah kumbung setinggi rak, bukan di dekat pintu atau lantai basah.
- Baca pada jam yang sama setiap hari, misalnya pagi dan siang.
- Catat angkanya di menu Kondisi Kumbung agar terlihat polanya.
- Alat murah bisa meleset beberapa persen; perhatikan kecenderungan, bukan satu angka.`),
  T('pengabutan', 'Lingkungan', 'Pengabutan yang benar', 'Kabut halus, bukan siraman besar.',
    `Pengabutan bertujuan menaikkan kelembapan udara, bukan membasahi media.

- Arahkan kabut ke udara, lantai, dan dinding.
- Hindari air masuk ke mulut baglog.
- Kurangi saat musim hujan, tambah saat kemarau.`),
  T('bibit-berkualitas', 'Dasar', 'Ciri bibit jamur yang baik', 'Bibit menentukan sebagian besar keberhasilan.',
    `- Miselium putih, tebal, dan merata.
- Tidak ada warna hijau, hitam, oranye, atau lendir.
- Tidak berbau asam atau busuk.
- Tidak terlalu tua (tanyakan tanggal pembuatan).
- Dari pemasok yang jelas dan bisa dihubungi.

Catat asal bibit di setiap batch untuk membandingkan pemasok.`),
  T('pencatatan', 'Usaha', 'Mengapa pencatatan penting?', 'Data membantu Anda belajar lebih cepat.',
    `Tanpa catatan, sulit mengetahui mengapa satu batch berhasil dan batch lain gagal.

- Catat asal bibit, tanggal, dan jumlah baglog.
- Catat suhu dan kelembapan.
- Catat setiap panen dan penjualan.
- Evaluasi setiap batch: tingkat kontaminasi dan hasil per baglog.`),
  T('baglog-bekas', 'Usaha', 'Memanfaatkan baglog bekas', 'Limbah yang masih berguna.',
    `Baglog yang sudah tidak produktif ([[afkir]]) bisa dikeluarkan dari plastiknya dan dijadikan kompos atau campuran media tanam sayuran.

Lakukan jauh dari kumbung agar tidak menjadi sumber hama dan kontaminasi.`),
  T('keamanan-konsumsi', 'Keamanan', 'Jamur yang tidak boleh dikonsumsi', 'Utamakan keamanan pangan.',
    `- Jamur yang berlendir, berbau busuk, atau berubah warna.
- Jamur yang tumbuh dari baglog terkontaminasi berat.
- Jamur liar yang tidak Anda kenali dengan pasti.

Aplikasi ini hanya membahas jamur budidaya. Jangan mengonsumsi jamur liar berdasarkan kemiripan gambar.`),
  T('musim-hujan', 'Lingkungan', 'Merawat kumbung saat musim hujan', 'Kelembapan tinggi, risiko jamur liar naik.',
    `- Kurangi penyiraman.
- Buka ventilasi saat tidak hujan agar udara tidak pengap.
- Pastikan tidak ada genangan dan atap tidak bocor.
- Perhatikan kontaminasi dan hama lebih sering.`),
  T('musim-kemarau', 'Lingkungan', 'Merawat kumbung saat musim kemarau', 'Jaga kelembapan dan suhu.',
    `- Tambah frekuensi pengabutan, terutama siang hari.
- Basahi lantai dan karung goni di dinding.
- Kurangi angin langsung.
- Pasang naungan tambahan di atas atap bila sangat panas.`),
]

export const DAILY_TIPS = [
  'Kabutkan lantai dan dinding kumbung, bukan langsung ke dalam baglog.',
  'Panen jamur tiram saat tepi tudung masih sedikit menggulung ke bawah.',
  'Catat suhu dan kelembapan pada jam yang sama setiap hari agar polanya terlihat.',
  'Keluarkan baglog terkontaminasi dari kumbung secepatnya agar tidak menular.',
  'Isi kumbung bertahap agar panen lebih stabil sepanjang bulan.',
  'Bersihkan sisa pangkal jamur di mulut baglog setelah panen.',
  'Jangan mencuci jamur sebelum dijual; cukup bersihkan pangkalnya.',
  'Pasang kasa pada ventilasi untuk mengurangi lalat jamur.',
  'Tangan dan alat yang bersih adalah pencegahan kontaminasi termurah.',
  'Tangkai panjang dan tudung kecil biasanya tanda kumbung kurang udara segar.',
  'Bandingkan hasil antarbatch untuk mengetahui bibit dan media terbaik.',
  'Pisahkan modal awal dari biaya produksi agar keuntungan terhitung jujur.',
  'Siapkan pembeli sebelum panen, bukan setelah jamur menumpuk.',
  'Jaga higrometer jauh dari pintu dan lantai basah agar angkanya akurat.',
  'Inokulasi hanya pada baglog yang benar-benar sudah dingin.',
  'Jamur merang tidak tahan suhu dingin; jangan simpan terlalu dingin.',
  'Taburi kapur di lantai kumbung secara berkala untuk kebersihan.',
  'Gunakan masker saat memanen kumbung penuh jamur tua yang berspora.',
  'Catat asal bibit di setiap batch untuk membandingkan pemasok.',
  'Hasil per baglog dan tingkat kontaminasi adalah dua angka terpenting untuk dievaluasi.',
]

export const ALL_ARTICLES = [...BUSINESS, ...TIPS]
export const articleById = (id: string) => ALL_ARTICLES.find((a) => a.id === id)

export function dailyTip(dayKey: string): string {
  let h = 0
  for (const c of dayKey) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return DAILY_TIPS[h % DAILY_TIPS.length]
}
