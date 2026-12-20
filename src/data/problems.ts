// Panduan identifikasi masalah & kontaminasi. Wording avoids certainty: a colour
// or smell can have several causes, so every page asks for more than one sign.

export type ProblemArt = 'kosong' | 'lambat' | 'hijau' | 'hitam' | 'bau' | 'basah' | 'kering' | 'tidak-tumbuh' | 'kecil' | 'abnormal' | 'lembap' | 'pengap' | 'hama'

export interface Problem {
  id: string
  title: string
  phase: 'Inkubasi' | 'Produksi' | 'Semua tahap'
  art: ProblemArt
  severity: 'ringan' | 'sedang' | 'serius'
  summary: string
  symptoms: string[]
  causes: string[]
  check: string[]
  handling: string[]
  prevention: string[]
  separate: string
}

export const SAFETY_NOTE = 'Diagnosis dari aplikasi hanya panduan awal. Warna atau bau tertentu bisa punya beberapa penyebab, jadi periksa beberapa tanda sekaligus. Jangan mengonsumsi jamur yang mencurigakan, berlendir, berbau tidak normal, atau tumbuh dari baglog yang terkontaminasi. Utamakan kebersihan dan jangan memakai bahan kimia sembarangan.'

export const PROBLEMS: Problem[] = [
  {
    id: 'miselium-tidak-tumbuh', title: 'Baglog tidak ditumbuhi miselium', phase: 'Inkubasi', art: 'kosong', severity: 'serius',
    summary: 'Setelah 1–2 minggu, tidak ada benang putih di sekitar bibit.',
    symptoms: ['Bibit tetap terlihat seperti saat dimasukkan, tidak ada benang putih baru.', 'Kadang bibit berubah warna atau berlendir.'],
    causes: ['Bibit mati karena baglog masih panas saat inokulasi.', 'Bibit sudah tua atau rusak.', 'Media terlalu basah atau terlalu kering.', 'Media terkontaminasi bakteri sehingga bibit kalah.'],
    check: ['Bandingkan dengan baglog lain dari batch yang sama.', 'Periksa catatan suhu baglog saat inokulasi.', 'Cium bau dari dekat: asam/busuk menandakan bakteri.', 'Periksa kondisi bibit sisa dari botol yang sama.'],
    handling: ['Tunggu beberapa hari lagi bila baru sekitar seminggu dan tanpa tanda lain.', 'Jika tetap tidak tumbuh atau ada tanda busuk, pisahkan baglog.', 'Media bisa disterilkan ulang dan diinokulasi kembali jika belum rusak dan tidak berbau.'],
    prevention: ['Inokulasi hanya pada baglog yang sudah dingin.', 'Gunakan bibit segar dari sumber tepercaya.', 'Lakukan uji kepal untuk kadar air.'],
    separate: 'Pisahkan bila setelah ±2 minggu tetap tidak tumbuh, berbau busuk, atau berlendir.',
  },
  {
    id: 'miselium-lambat', title: 'Pertumbuhan miselium lambat', phase: 'Inkubasi', art: 'lambat', severity: 'ringan',
    summary: 'Miselium tumbuh, tetapi jauh lebih lambat dibanding biasanya.',
    symptoms: ['Miselium baru menutupi sebagian kecil baglog setelah beberapa minggu.', 'Pertumbuhan tidak merata antarbaglog.'],
    causes: ['Suhu ruang terlalu rendah atau terlalu tinggi.', 'Kadar air media tidak sesuai.', 'Media terlalu padat.', 'Bibit kurang vigor (lemah).', 'Jenis kayu kurang cocok.'],
    check: ['Catat suhu ruang inkubasi selama beberapa hari.', 'Bandingkan dengan batch lain yang memakai bibit berbeda.', 'Periksa kepadatan dan berat baglog.'],
    handling: ['Atur suhu ruang mendekati rentang jenis jamur (lihat Ensiklopedia).', 'Beri jarak antar baglog agar panas tidak terperangkap.', 'Beri waktu lebih lama; jangan buka baglog sebelum miselium penuh.'],
    prevention: ['Gunakan bibit dari sumber yang konsisten.', 'Jaga resep dan kepadatan seragam.', 'Pantau suhu inkubasi secara rutin.'],
    separate: 'Tidak perlu dipisahkan jika tidak ada tanda kontaminasi; cukup ditandai dan diamati.',
  },
  {
    id: 'warna-hijau', title: 'Muncul warna hijau pada media', phase: 'Semua tahap', art: 'hijau', severity: 'serius',
    summary: 'Bercak hijau yang meluas umumnya tanda jamur liar seperti Trichoderma.',
    symptoms: ['Bercak putih yang lalu berubah hijau tua/hijau kebiruan.', 'Area hijau meluas dari hari ke hari.', 'Kadang tercium bau apek.'],
    causes: ['Sterilisasi kurang sempurna.', 'Spora masuk saat inokulasi atau dari plastik yang bocor.', 'Kumbung kotor atau banyak baglog bekas di sekitarnya.', 'Media terlalu basah atau dedak berlebihan.'],
    check: ['Lihat apakah warna hijau berupa serbuk halus (spora) dan meluas.', 'Periksa apakah plastik bocor atau penutup lepas.', 'Hitung berapa banyak baglog di batch yang sama mengalami hal serupa.'],
    handling: ['Pisahkan segera dengan hati-hati, sebaiknya dibungkus plastik agar spora tidak menyebar.', 'Keluarkan dari kumbung dan jauhkan dari baglog sehat.', 'Catat sebagai baglog terkontaminasi di batch.', 'Evaluasi sterilisasi dan kebersihan.'],
    prevention: ['Perbaiki waktu sterilisasi dan kebersihan inokulasi.', 'Keluarkan baglog afkir dan sisa jamur dari sekitar kumbung.', 'Jangan menambah dedak berlebihan.'],
    separate: 'Pisahkan sesegera mungkin. Baglog dengan bercak hijau meluas sebaiknya tidak dipakai lagi untuk produksi.',
  },
  {
    id: 'warna-hitam', title: 'Muncul warna hitam atau warna mencurigakan', phase: 'Semua tahap', art: 'hitam', severity: 'serius',
    summary: 'Warna hitam, oranye, merah muda, atau kuning pekat bisa berasal dari jamur liar atau bakteri.',
    symptoms: ['Bercak hitam, abu-abu gelap, oranye, atau merah muda.', 'Bagian berlendir atau basah mengilap.', 'Miselium putih berhenti tumbuh di dekat bercak.'],
    causes: ['Jamur liar (misalnya Aspergillus, Rhizopus, Neurospora) atau bakteri.', 'Sterilisasi kurang atau media terlalu basah.', 'Baglog terkena panas berlebih saat inkubasi.'],
    check: ['Bedakan dengan cairan kuning kecokelatan di permukaan miselium tua, yang bisa merupakan cairan metabolit miselium.', 'Perhatikan apakah warna disertai bau busuk/asam.', 'Pantau apakah bercak meluas.'],
    handling: ['Pisahkan baglog yang bercaknya meluas atau berbau.', 'Gunakan masker saat menangani, terutama bila berspora.', 'Catat jumlahnya sebagai kontaminasi.'],
    prevention: ['Sterilisasi sempurna dan kadar air tepat.', 'Hindari tumpukan baglog yang panas.', 'Jaga kebersihan ruang inkubasi.'],
    separate: 'Pisahkan bila bercak meluas, berspora, berlendir, atau berbau. Jangan konsumsi jamur dari baglog seperti ini.',
  },
  {
    id: 'bau-tidak-normal', title: 'Media berbau tidak normal', phase: 'Semua tahap', art: 'bau', severity: 'sedang',
    summary: 'Bau asam, busuk, atau seperti alkohol menandakan proses yang tidak normal.',
    symptoms: ['Bau asam menyengat, busuk, atau seperti tapai/alkohol.', 'Kadang media lembek dan berair.'],
    causes: ['Bakteri karena media terlalu basah atau sterilisasi kurang.', 'Media terlalu lama didiamkan sebelum disterilkan.', 'Dedak sudah tengik.'],
    check: ['Bandingkan dengan aroma jamur segar yang normal (harum jamur/kayu).', 'Periksa apakah ada cairan menggenang di dasar baglog.', 'Periksa catatan waktu antara pencampuran dan sterilisasi.'],
    handling: ['Pisahkan baglog berbau busuk.', 'Media yang masih utuh bisa dibongkar, dicampur ulang, lalu disterilkan ulang.'],
    prevention: ['Sterilkan pada hari yang sama dengan pencampuran.', 'Atur kadar air dengan uji kepal.', 'Gunakan dedak segar.'],
    separate: 'Pisahkan bila berbau busuk atau asam kuat. Jangan konsumsi jamur yang tumbuh dari media berbau busuk.',
  },
  {
    id: 'baglog-basah', title: 'Baglog terlalu basah', phase: 'Semua tahap', art: 'basah', severity: 'sedang',
    summary: 'Air menggenang di dasar atau permukaan baglog.',
    symptoms: ['Ada air di dasar plastik.', 'Media gelap dan lembek.', 'Mulut baglog berlendir saat produksi.'],
    causes: ['Air terlalu banyak saat pencampuran.', 'Uap air masuk saat sterilisasi karena penutup kurang rapat.', 'Penyiraman langsung ke mulut baglog saat produksi.'],
    check: ['Lihat dasar baglog.', 'Periksa cara penyiraman di kumbung.'],
    handling: ['Saat produksi, kurangi penyiraman langsung dan miringkan baglog agar air keluar.', 'Tambah sirkulasi udara.', 'Bersihkan bagian mulut yang berlendir.'],
    prevention: ['Uji kepal saat pencampuran.', 'Tutup baglog rapat saat sterilisasi.', 'Kabutkan udara dan lantai, bukan menyiram ke dalam baglog.'],
    separate: 'Pisahkan bila mulai berbau busuk atau ditumbuhi warna lain.',
  },
  {
    id: 'baglog-kering', title: 'Baglog terlalu kering', phase: 'Produksi', art: 'kering', severity: 'ringan',
    summary: 'Permukaan media mengeras dan menyusut sehingga jamur sulit tumbuh.',
    symptoms: ['Permukaan mulut baglog keras dan kering.', 'Media menyusut menjauhi plastik.', 'Pinhead mengering dan mati.'],
    causes: ['Kelembapan kumbung rendah.', 'Angin langsung atau ventilasi terlalu terbuka.', 'Baglog sudah tua dan media menipis.'],
    check: ['Catat kelembapan pagi dan siang.', 'Periksa posisi rak terhadap ventilasi.'],
    handling: ['Tingkatkan pengabutan udara dan lantai.', 'Kurangi angin langsung.', 'Sebagian petani merendam atau menyuntik air pada baglog tua; lakukan hati-hati dan amati hasilnya.'],
    prevention: ['Pantau kelembapan setiap hari.', 'Gunakan karung goni basah atau dinding yang menahan lembap.'],
    separate: 'Baglog yang sangat kering dan tidak produktif lagi bisa dicatat sebagai tidak produktif dan diafkir.',
  },
  {
    id: 'jamur-tidak-tumbuh', title: 'Jamur tidak tumbuh', phase: 'Produksi', art: 'tidak-tumbuh', severity: 'sedang',
    summary: 'Baglog sudah dibuka tetapi tidak muncul pinhead.',
    symptoms: ['Lebih dari 2–3 minggu setelah dibuka tidak ada pinhead.', 'Permukaan tetap putih atau mengering.'],
    causes: ['Miselium belum benar-benar penuh saat dibuka.', 'Suhu terlalu panas atau terlalu dingin untuk jenis jamur.', 'Kelembapan rendah.', 'Kurang udara segar atau cahaya.', 'Bibit kurang baik.'],
    check: ['Catat suhu, kelembapan, sirkulasi, dan cahaya di menu Kondisi Kumbung.', 'Bandingkan dengan rentang rekomendasi jenis jamur.', 'Lihat apakah batch lain di kumbung yang sama tumbuh normal.'],
    handling: ['Sesuaikan kelembapan dan ventilasi.', 'Beri cahaya redup tidak langsung.', 'Untuk jenis tertentu (misalnya shiitake), dibutuhkan pemicu seperti perendaman atau perbedaan suhu.'],
    prevention: ['Buka baglog hanya saat miselium penuh.', 'Pilih jenis jamur yang cocok dengan iklim setempat.'],
    separate: 'Tidak perlu dipisahkan selama tidak ada kontaminasi; tandai dan evaluasi kondisi kumbung.',
  },
  {
    id: 'tubuh-buah-kecil', title: 'Tubuh buah berukuran kecil', phase: 'Produksi', art: 'kecil', severity: 'ringan',
    summary: 'Jamur muncul tetapi kecil-kecil dan cepat layu.',
    symptoms: ['Tudung kecil dan tipis.', 'Banyak pinhead tetapi sedikit yang membesar.'],
    causes: ['Kelembapan atau suhu tidak sesuai.', 'Nutrisi media sudah menurun (baglog tua).', 'Terlalu banyak pinhead dalam satu rumpun.', 'Dipanen terlalu cepat.'],
    check: ['Lihat umur baglog dan jumlah panen sebelumnya.', 'Bandingkan catatan kondisi kumbung.'],
    handling: ['Perbaiki kelembapan dan sirkulasi.', 'Biarkan jamur tumbuh sampai ciri siap panen.'],
    prevention: ['Media dengan nutrisi cukup dan bibit berkualitas.', 'Jaga kondisi stabil.'],
    separate: 'Tidak perlu dipisahkan. Baglog yang sudah sangat menurun hasilnya dapat diafkir.',
  },
  {
    id: 'jamur-abnormal', title: 'Jamur tumbuh tidak normal', phase: 'Produksi', art: 'abnormal', severity: 'sedang',
    summary: 'Tangkai panjang, tudung kecil, bentuk seperti terompet atau karang.',
    symptoms: ['Tangkai sangat panjang dengan tudung kecil.', 'Bentuk seperti karang/tanduk.', 'Tudung berwarna pucat atau menguning.'],
    causes: ['CO₂ tinggi karena kurang udara segar.', 'Cahaya terlalu sedikit.', 'Penyiraman langsung berlebihan (menguning).'],
    check: ['Periksa catatan sirkulasi dan cahaya.', 'Perhatikan apakah masalah lebih banyak di bagian kumbung tertentu.'],
    handling: ['Tambah ventilasi secara bertahap.', 'Beri cahaya redup tidak langsung.', 'Kurangi penyiraman langsung ke jamur.'],
    prevention: ['Atur ventilasi rutin dan jangan memadatkan kumbung berlebihan.'],
    separate: 'Jamur berbentuk aneh tetapi tidak berlendir/berbau biasanya masih bisa dipanen, tetapi jangan konsumsi jamur yang berlendir, berbau, atau berwarna mencurigakan.',
  },
  {
    id: 'kelembapan-tidak-sesuai', title: 'Kelembapan tidak sesuai', phase: 'Semua tahap', art: 'lembap', severity: 'sedang',
    summary: 'Kelembapan terlalu rendah atau terlalu tinggi dibanding kebutuhan jenis jamur.',
    symptoms: ['Terlalu rendah: tepi tudung pecah dan kering, pinhead mati.', 'Terlalu tinggi: embun menetes, jamur berlendir, bercak bakteri.'],
    causes: ['Cuaca kemarau/hujan.', 'Penyiraman tidak teratur.', 'Ventilasi tidak seimbang.'],
    check: ['Catat kelembapan pagi, siang, dan sore selama beberapa hari.', 'Pastikan higrometer tidak diletakkan dekat lantai basah atau pintu.'],
    handling: ['Rendah: tambah pengabutan, basahi lantai dan dinding, kurangi angin langsung.', 'Tinggi: kurangi penyiraman, buka ventilasi, keringkan genangan.'],
    prevention: ['Buat jadwal pengabutan dan pencatatan kondisi rutin.'],
    separate: 'Tidak perlu dipisahkan kecuali muncul tanda busuk atau kontaminasi.',
  },
  {
    id: 'sirkulasi-buruk', title: 'Sirkulasi udara buruk', phase: 'Semua tahap', art: 'pengap', severity: 'sedang',
    summary: 'Kumbung terasa pengap, panas, atau berbau apek.',
    symptoms: ['Udara terasa pengap dan panas.', 'Jamur bertangkai panjang.', 'Kontaminasi lebih banyak di bagian yang tertutup.'],
    causes: ['Ventilasi terlalu sedikit atau selalu ditutup.', 'Kumbung terlalu padat.', 'Tidak ada lorong udara.'],
    check: ['Rasakan udara di berbagai sudut kumbung.', 'Bandingkan kondisi jamur di dekat dan jauh dari ventilasi.'],
    handling: ['Buka ventilasi beberapa kali sehari.', 'Kurangi kepadatan baglog.', 'Tambahkan ventilasi atas dan bawah yang bisa diatur.'],
    prevention: ['Rancang kumbung dengan lorong dan ventilasi yang cukup (lihat Kalkulator Kapasitas Kumbung).'],
    separate: 'Tidak perlu dipisahkan, tetapi baglog yang terkontaminasi akibat pengap harus dikeluarkan.',
  },
  {
    id: 'hama', title: 'Serangan serangga atau hama', phase: 'Semua tahap', art: 'hama', severity: 'sedang',
    summary: 'Lalat kecil, tungau, kumbang, siput, atau tikus merusak jamur dan baglog.',
    symptoms: ['Lalat kecil beterbangan di kumbung.', 'Jamur berlubang atau ada larva.', 'Bintik kecil bergerak (tungau).', 'Jejak lendir (siput) atau baglog digerogoti (tikus).'],
    causes: ['Sisa jamur dan baglog afkir dibiarkan di sekitar kumbung.', 'Ventilasi tanpa kasa.', 'Kumbung lembap dan kotor.'],
    check: ['Pasang perangkap lem kuning untuk memantau jumlah serangga.', 'Periksa bagian bawah rak dan sudut kumbung.'],
    handling: ['Bersihkan sisa jamur dan baglog afkir.', 'Pasang kasa pada ventilasi dan pintu.', 'Gunakan perangkap fisik (lem, perangkap tikus).', 'Hindari pestisida pada jamur konsumsi; konsultasikan dengan penyuluh bila serangan berat.'],
    prevention: ['Kebersihan rutin, kasa, dan pembuangan sampah organik jauh dari kumbung.'],
    separate: 'Pisahkan baglog yang dipenuhi larva atau rusak berat. Jangan konsumsi jamur yang berlarva atau busuk.',
  },
]

export const problemById = (id: string) => PROBLEMS.find((p) => p.id === id)
