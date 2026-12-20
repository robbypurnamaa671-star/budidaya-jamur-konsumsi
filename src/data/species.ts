// Built-in encyclopedia of edible (and one functional) mushrooms. Ranges are
// typical values from Indonesian extension material and cultivation literature;
// they vary by strain, altitude and method, and are shown with that caveat.

export type Difficulty = 'mudah' | 'sedang' | 'sulit'
export type ArtKind = 'tiram' | 'merang' | 'kuping' | 'kancing' | 'shiitake' | 'enoki' | 'lingzhi' | 'shimeji'

export interface Range {
  min: number
  max: number
}

export interface Species {
  id: string
  name: string
  scientific: string
  aka: string
  difficulty: Difficulty
  media: 'Baglog serbuk kayu' | 'Jerami/kompos' | 'Kompos + tanah penutup' | 'Botol/baglog serbuk kayu'
  art: ArtKind
  colors: [string, string]
  priority?: boolean
  functional?: boolean
  summary: string
  description: string
  physical: string
  habitat: string
  environment: string
  incubationTemp: Range
  fruitingTemp: Range
  incubationRH: Range
  fruitingRH: Range
  tempNote: string
  humidityNote: string
  air: string
  light: string
  incubation: string
  production: string
  methods: string[]
  equipment: string[]
  yield: string
  challenges: string[]
  problems: string[]
  tips: string[]
  note?: string
}

export const DIFFICULTY: Record<Difficulty, { label: string; tone: 'good' | 'brown' | 'danger' }> = {
  mudah: { label: 'Mudah', tone: 'good' },
  sedang: { label: 'Sedang', tone: 'brown' },
  sulit: { label: 'Sulit', tone: 'danger' },
}

export const SPECIES: Species[] = [
  {
    id: 'tiram-putih',
    name: 'Jamur Tiram Putih',
    scientific: 'Pleurotus ostreatus',
    aka: 'Oyster mushroom',
    difficulty: 'mudah',
    media: 'Baglog serbuk kayu',
    art: 'tiram',
    colors: ['#F4EFE6', '#D9CDB8'],
    priority: true,
    summary: 'Pilihan paling umum untuk memulai usaha jamur di Indonesia: baglog mudah didapat, perawatan sederhana, dan pasarnya luas.',
    description:
      'Jamur tiram putih adalah jamur kayu yang tudungnya melebar seperti cangkang tiram. Di Indonesia jamur ini paling banyak dibudidayakan karena bisa tumbuh di dataran rendah sampai tinggi, memakai media serbuk gergaji yang murah, dan bisa dipanen berkali-kali dari satu baglog. Rasanya gurih dan teksturnya kenyal, cocok untuk tumis, sup, pepes, hingga keripik dan jamur krispi.',
    physical: 'Tudung putih sampai krem, diameter 5–15 cm, berbentuk kipas/tiram dengan tepi yang menggulung ke dalam saat muda. Bilah (insang) di bawah tudung memanjang sampai tangkai. Tangkai pendek, tumbuh di samping, dan biasanya bergerombol (rumpun).',
    habitat: 'Di alam tumbuh pada batang kayu lapuk. Dalam budidaya memakai baglog berisi serbuk kayu (sengon, karet, atau kayu lunak lain yang tidak bergetah berlebihan) ditambah dedak dan kapur.',
    environment: 'Kumbung teduh, lembap, bersih, dengan pertukaran udara yang baik. Bisa berhasil di dataran rendah selama kelembapan dijaga, tetapi suhu siang yang terlalu panas menurunkan hasil.',
    incubationTemp: { min: 22, max: 28 },
    fruitingTemp: { min: 20, max: 28 },
    incubationRH: { min: 60, max: 80 },
    fruitingRH: { min: 80, max: 95 },
    tempNote: 'Miselium tumbuh baik pada 22–28 °C. Tubuh buah ideal sekitar 20–28 °C; di atas ±30 °C tudung cepat layu dan pertumbuhan terhambat.',
    humidityNote: 'Ruang inkubasi cukup sedang (±60–80%). Saat produksi pertahankan 80–95% dengan pengabutan ringan, tanpa membuat baglog tergenang air.',
    air: 'Butuh udara segar saat produksi. Kadar CO₂ tinggi (ruang pengap) membuat tangkai panjang dan tudung kecil. Buka ventilasi secara teratur namun hindari angin kencang yang mengeringkan.',
    light: 'Inkubasi boleh gelap. Saat produksi butuh cahaya redup tidak langsung (cukup untuk membaca di dalam kumbung). Hindari sinar matahari langsung.',
    incubation: 'Sekitar 30–45 hari sampai miselium memenuhi baglog 1–1,2 kg (tergantung bibit, media, dan suhu).',
    production: 'Pinhead (bakal jamur) muncul 7–14 hari setelah baglog dibuka. Panen berulang setiap 1–2 minggu selama ±3–5 bulan (sekitar 4–8 kali panen).',
    methods: ['Baglog plastik PP berisi serbuk kayu + dedak + kapur, disterilkan dengan kukus (drum/steamer) atau autoklaf.', 'Inokulasi bibit F3 (biasanya bibit jagung/serbuk) secara aseptis.', 'Baglog disusun rebah di rak; mulut baglog menghadap lorong agar mudah dipanen.', 'Bisa membeli baglog siap produksi untuk pemula sehingga hanya perlu merawat dan memanen.'],
    equipment: ['Kumbung/rak bambu atau kayu', 'Sprayer/pengabut', 'Termometer & higrometer', 'Pisau atau cutter bersih', 'Keranjang panen', 'Timbangan', 'Drum/steamer dan kompor (jika membuat baglog sendiri)'],
    yield: 'Umumnya 0,4–0,8 kg jamur segar per baglog 1–1,2 kg selama masa produksi. Angka ini hanya gambaran; hasil nyata bergantung bibit, media, dan perawatan.',
    challenges: ['Kontaminasi saat pembuatan baglog jika sterilisasi atau kebersihan kurang.', 'Kelembapan turun saat musim kemarau atau siang hari panas.', 'Hama lalat jamur, tungau, dan siput di kumbung yang kotor.', 'Harga di pasar bisa turun saat pasokan melimpah.'],
    problems: ['Muncul bercak hijau (umumnya Trichoderma) pada baglog.', 'Tudung kecil dengan tangkai panjang karena kurang udara segar.', 'Tepi tudung pecah/kering karena kelembapan rendah.', 'Jamur kuning dan lembek karena terlalu sering disiram langsung.'],
    tips: ['Mulailah dengan 500–1.000 baglog siap produksi agar belajar merawat dulu sebelum membuat baglog sendiri.', 'Siram/kabut lantai dan dinding kumbung, bukan menyemprot langsung ke jamur secara berlebihan.', 'Panen saat tepi tudung masih sedikit menggulung, sebelum spora banyak keluar.', 'Catat suhu dan kelembapan pagi serta siang untuk mengenali pola kumbung Anda.'],
  },
  {
    id: 'tiram-merah-muda',
    name: 'Jamur Tiram Merah Muda',
    scientific: 'Pleurotus djamor',
    aka: 'Pink oyster mushroom',
    difficulty: 'mudah',
    media: 'Baglog serbuk kayu',
    art: 'tiram',
    colors: ['#F2B8C0', '#D9808F'],
    summary: 'Kerabat tiram yang tahan suhu hangat dan cepat tumbuh, dengan warna merah muda menarik. Umur simpannya lebih pendek.',
    description: 'Jamur tiram merah muda menyukai iklim tropis dan suhu yang lebih hangat dibanding tiram putih, sehingga cocok untuk dataran rendah. Warnanya memudar saat dimasak. Teksturnya sedikit lebih liat dan aromanya kuat, cocok untuk jamur krispi atau olahan.',
    physical: 'Tudung merah muda cerah, berbentuk kipas, bergerombol rapat. Warna memudar menjadi krem saat tua atau dimasak.',
    habitat: 'Kayu lapuk di daerah tropis. Budidaya memakai baglog serbuk kayu seperti tiram putih.',
    environment: 'Kumbung hangat dan lembap dengan udara segar. Lebih toleran panas daripada tiram putih.',
    incubationTemp: { min: 24, max: 30 },
    fruitingTemp: { min: 24, max: 30 },
    incubationRH: { min: 60, max: 80 },
    fruitingRH: { min: 85, max: 95 },
    tempNote: 'Tumbuh baik pada 24–30 °C. Pada suhu dingin (<20 °C) pertumbuhan melambat.',
    humidityNote: 'Saat produksi butuh kelembapan tinggi 85–95%.',
    air: 'Butuh pertukaran udara yang baik; mudah membentuk tangkai panjang jika pengap.',
    light: 'Cahaya redup tidak langsung saat produksi membantu warna lebih cerah.',
    incubation: 'Relatif cepat, sekitar 15–25 hari.',
    production: 'Pinhead muncul ±5–10 hari setelah baglog dibuka. Masa produksi biasanya lebih pendek dari tiram putih.',
    methods: ['Sama seperti tiram putih: baglog serbuk kayu disterilkan lalu diinokulasi.', 'Cocok diselingi dengan tiram putih untuk variasi produk.'],
    equipment: ['Kumbung dan rak', 'Pengabut', 'Termometer & higrometer', 'Kemasan yang menjaga kesegaran'],
    yield: 'Umumnya 0,3–0,6 kg per baglog 1 kg. Gambaran saja.',
    challenges: ['Umur simpan pendek (cepat layu) sehingga harus segera dijual.', 'Pasar belum seluas tiram putih.', 'Spora banyak saat tua, bisa mengganggu pernapasan pekerja.'],
    problems: ['Tudung cepat mengering di siang panas.', 'Warna pucat jika terlalu gelap atau terlalu tua.'],
    tips: ['Panen lebih awal saat tudung masih rapat.', 'Kenakan masker saat memanen kumbung penuh jamur tua.', 'Pastikan ada pembeli (rumah makan, olahan) sebelum produksi besar.'],
  },
  {
    id: 'merang',
    name: 'Jamur Merang',
    scientific: 'Volvariella volvacea',
    aka: 'Straw mushroom, jamur jerami',
    difficulty: 'sedang',
    media: 'Jerami/kompos',
    art: 'merang',
    colors: ['#6E5A4A', '#B8A48E'],
    summary: 'Jamur tropis bersiklus cepat yang tumbuh di jerami padi. Harganya baik, tetapi butuh suhu hangat stabil dan harus cepat dijual.',
    description: 'Jamur merang banyak dibudidayakan di daerah sentra padi karena memanfaatkan jerami. Siklusnya cepat (sekitar satu bulan), tetapi sangat peka terhadap suhu dan kelembapan. Jamur dipanen saat masih berbentuk "telur" sebelum selubungnya pecah.',
    physical: 'Saat muda berbentuk bulat telur, terbungkus selubung (volva) abu-abu kecokelatan. Jika dibiarkan, selubung pecah dan tudung mekar berwarna abu-abu gelap dengan bilah merah muda.',
    habitat: 'Tumpukan jerami padi, limbah kapas, atau limbah organik lembap di daerah hangat.',
    environment: 'Kumbung tertutup, hangat, dan lembap. Biasanya rak bertingkat berisi media jerami yang telah dikomposkan dan dipasteurisasi.',
    incubationTemp: { min: 32, max: 36 },
    fruitingTemp: { min: 28, max: 32 },
    incubationRH: { min: 80, max: 95 },
    fruitingRH: { min: 85, max: 95 },
    tempNote: 'Miselium suka 32–36 °C; tubuh buah sekitar 28–32 °C. Suhu di bawah ±25 °C membuat pertumbuhan terhenti, dan suhu dingin merusak jamur.',
    humidityNote: 'Kelembapan tinggi 85–95% selama pembentukan jamur.',
    air: 'Ventilasi dibuka bertahap setelah miselium menyebar untuk merangsang pembentukan tubuh buah.',
    light: 'Gelap saat miselium menyebar, lalu cahaya redup untuk membantu pembentukan jamur.',
    incubation: 'Miselium menyebar dalam ±7–10 hari setelah bibit ditebar pada media yang dipasteurisasi.',
    production: 'Panen pertama ±10–14 hari setelah tanam bibit, berlangsung ±2–3 minggu. Satu siklus termasuk persiapan media sekitar 30–40 hari.',
    methods: ['Jerami/limbah kapas direndam, dikomposkan beberapa hari, disusun di rak, lalu dipasteurisasi dengan uap (±60–70 °C beberapa jam).', 'Bibit ditebar setelah suhu media turun.', 'Kumbung ditutup rapat saat inkubasi, lalu ventilasi diatur saat pembentukan jamur.'],
    equipment: ['Kumbung tertutup dengan rak', 'Drum/boiler uap untuk pasteurisasi', 'Termometer media dan ruang', 'Higrometer', 'Plastik penutup', 'Keranjang panen berventilasi'],
    yield: 'Kisaran umum 10–20 kg jamur dari 100 kg media jerami kering per siklus. Gambaran saja.',
    challenges: ['Suhu ruang harus hangat dan stabil.', 'Jamur cepat mekar dan rusak; harus dipanen 1–2 kali sehari dan segera dijual.', 'Kualitas jerami dan pasteurisasi sangat menentukan.'],
    problems: ['Jamur mekar/pecah sebelum dipanen.', 'Media ditumbuhi jamur liar (mis. Coprinus) karena kompos kurang matang.', 'Bakal jamur mati karena suhu turun mendadak.'],
    tips: ['Panen di pagi dan sore hari saat jamur masih berbentuk telur.', 'Jangan simpan jamur merang di kulkas terlalu dingin; suhu dingin merusak teksturnya.', 'Gunakan jerami yang bersih dan kering, tidak berjamur.'],
  },
  {
    id: 'kuping',
    name: 'Jamur Kuping',
    scientific: 'Auricularia polytricha',
    aka: 'Jamur kuping hitam, wood ear',
    difficulty: 'mudah',
    media: 'Baglog serbuk kayu',
    art: 'kuping',
    colors: ['#5A3B2E', '#8E5E48'],
    summary: 'Jamur kayu berbentuk daun telinga yang tahan disimpan kering. Perawatannya mirip tiram dan cocok untuk dataran rendah.',
    description: 'Jamur kuping memiliki tekstur kenyal-renyah seperti tulang rawan dan banyak dipakai pada masakan Tionghoa, sup, dan bakso. Keunggulannya: bisa dijual segar maupun kering sehingga lebih fleksibel untuk dipasarkan.',
    physical: 'Tubuh buah tipis, lentur, berbentuk telinga/mangkuk, cokelat kemerahan sampai hitam. Permukaan bawah berbulu halus. Saat kering menjadi keras dan menyusut, lalu mengembang lagi jika direndam.',
    habitat: 'Batang kayu mati di hutan tropis. Budidaya memakai baglog serbuk kayu.',
    environment: 'Kumbung lembap dan hangat dengan cahaya lebih banyak daripada tiram.',
    incubationTemp: { min: 25, max: 30 },
    fruitingTemp: { min: 22, max: 30 },
    incubationRH: { min: 60, max: 80 },
    fruitingRH: { min: 85, max: 95 },
    tempNote: 'Miselium tumbuh baik pada 25–30 °C dan tubuh buah pada 22–30 °C.',
    humidityNote: 'Butuh kelembapan tinggi 85–95% saat produksi. Jamur yang mengering bisa segar kembali setelah kelembapan naik.',
    air: 'Udara segar cukup; terlalu pengap membuat bentuk tidak sempurna.',
    light: 'Cahaya lebih terang (tidak langsung) membantu warna lebih gelap dan tebal.',
    incubation: 'Sekitar 30–40 hari sampai miselium penuh.',
    production: 'Pinhead muncul ±10–20 hari setelah baglog disobek/dilubangi. Masa produksi ±3–4 bulan.',
    methods: ['Baglog serbuk kayu seperti tiram; sering dibuka dengan menyayat sisi baglog atau membuka cincin.', 'Baglog bisa digantung atau disusun di rak.'],
    equipment: ['Kumbung/rak atau tali gantung', 'Pengabut', 'Pisau/cutter steril', 'Para-para atau pengering untuk jamur kering'],
    yield: 'Umumnya 0,3–0,7 kg segar per baglog 1–1,2 kg. Jamur kering kira-kira 1/8–1/10 dari berat segar.',
    challenges: ['Inkubasi lebih lama daripada tiram.', 'Butuh kelembapan sangat tinggi.', 'Harga jamur segar bisa rendah; nilai tambah dari pengeringan.'],
    problems: ['Tubuh buah tipis dan pucat karena kurang cahaya.', 'Jamur busuk berlendir jika air menggenang di permukaan.'],
    tips: ['Keringkan hasil berlebih dengan sinar matahari atau pengering agar tahan lama.', 'Pisahkan baglog kuping dari tiram jika kebutuhan kelembapannya berbeda di kumbung Anda.'],
  },
  {
    id: 'kancing',
    name: 'Jamur Kancing',
    scientific: 'Agaricus bisporus',
    aka: 'Champignon, button mushroom',
    difficulty: 'sulit',
    media: 'Kompos + tanah penutup',
    art: 'kancing',
    colors: ['#F7F3EC', '#E1D6C4'],
    summary: 'Jamur paling populer di dunia, tetapi butuh kompos khusus, tanah penutup, dan suhu sejuk. Di Indonesia umumnya di dataran tinggi.',
    description: 'Jamur kancing (champignon) tumbuh di kompos yang dibuat dari jerami dan kotoran ternak, lalu ditutup lapisan tanah penutup (casing). Budidayanya lebih teknis dan bermodal besar dibanding jamur kayu, karena butuh pengomposan terkontrol dan suhu sejuk stabil.',
    physical: 'Tudung bulat seperti kancing, putih hingga cokelat muda, diameter 3–10 cm. Bilah merah muda saat muda lalu cokelat gelap. Tangkai pendek dan tebal.',
    habitat: 'Padang rumput dan tanah kaya bahan organik di daerah beriklim sedang.',
    environment: 'Ruang tertutup sejuk dengan kontrol suhu, kelembapan, dan CO₂. Di Indonesia biasanya di dataran tinggi (mis. Dieng) atau ruang berpendingin.',
    incubationTemp: { min: 23, max: 26 },
    fruitingTemp: { min: 15, max: 19 },
    incubationRH: { min: 85, max: 95 },
    fruitingRH: { min: 85, max: 92 },
    tempNote: 'Miselium di kompos ±23–26 °C; pembentukan jamur butuh suhu udara ±15–19 °C. Dataran rendah tanpa pendingin hampir tidak memungkinkan.',
    humidityNote: 'Kelembapan 85–92% saat produksi. Tanah penutup dijaga lembap tetapi tidak becek.',
    air: 'Kadar CO₂ harus rendah saat pembentukan jamur; ventilasi aktif sangat penting.',
    light: 'Tidak membutuhkan cahaya untuk tumbuh.',
    incubation: 'Penyebaran miselium di kompos ±14–21 hari, lalu ±7–14 hari di tanah penutup.',
    production: 'Panen pertama ±18–21 hari setelah penutupan tanah, dalam beberapa gelombang (flush) selama ±4–6 minggu.',
    methods: ['Pengomposan fase I (beberapa minggu) dan fase II (pasteurisasi & pengkondisian) pada jerami, kotoran ternak, dan gipsum.', 'Bibit ditebar di kompos, lalu ditutup tanah penutup (campuran gambut/tanah + kapur).', 'Suhu diturunkan untuk memicu pembentukan jamur.'],
    equipment: ['Rumah kompos dan ruang pasteurisasi', 'Ruang tanam berinsulasi/berpendingin', 'Rak bertingkat', 'Termometer kompos', 'Kipas/ventilasi'],
    yield: 'Kisaran umum 15–25 kg per m² rak per siklus pada sistem yang baik. Gambaran saja.',
    challenges: ['Investasi dan keahlian pengomposan tinggi.', 'Butuh suhu sejuk stabil.', 'Banyak penyakit spesifik (mis. bercak bakteri, jamur liar pada kompos).'],
    problems: ['Kompos tidak matang sehingga ditumbuhi jamur liar.', 'Jamur membuka terlalu cepat karena suhu tinggi.', 'Bercak cokelat karena air menggenang.'],
    tips: ['Tidak disarankan untuk pemula di dataran rendah. Mulailah dengan jamur tiram.', 'Belajar langsung dari petani jamur kancing di dataran tinggi sebelum berinvestasi.'],
  },
  {
    id: 'shiitake',
    name: 'Jamur Shiitake',
    scientific: 'Lentinula edodes',
    aka: 'Jamur payung, jamur hioko',
    difficulty: 'sulit',
    media: 'Baglog serbuk kayu',
    art: 'shiitake',
    colors: ['#7A4B2C', '#B07A50'],
    summary: 'Jamur bernilai tinggi dengan inkubasi panjang dan butuh suhu sejuk serta perlakuan khusus untuk berbuah.',
    description: 'Shiitake dikenal dengan aroma kuat dan harga jual yang lebih tinggi. Budidayanya memakai baglog serbuk kayu keras, tetapi inkubasinya lama karena miselium harus "matang" (permukaan baglog menjadi cokelat). Pembuahan biasanya dipicu dengan perendaman air dan perubahan suhu.',
    physical: 'Tudung cokelat tua, diameter 5–12 cm, permukaan kadang retak membentuk pola bunga. Bilah putih krem, tangkai berserat dan liat.',
    habitat: 'Kayu pohon berdaun lebar (keras) di Asia Timur.',
    environment: 'Sejuk dan lembap; di Indonesia umumnya dataran menengah–tinggi atau dengan strain toleran hangat.',
    incubationTemp: { min: 22, max: 25 },
    fruitingTemp: { min: 14, max: 22 },
    incubationRH: { min: 60, max: 75 },
    fruitingRH: { min: 80, max: 90 },
    tempNote: 'Inkubasi ±22–25 °C. Pembuahan kebanyakan strain ±14–22 °C (bergantung strain dingin/menengah/hangat). Perbedaan suhu siang–malam membantu memicu pembuahan.',
    humidityNote: 'Kelembapan ±85–90% saat pembentukan primordia, sedikit lebih rendah (±75–85%) saat jamur membesar agar tudung tidak berlendir.',
    air: 'Udara segar penting saat pembuahan.',
    light: 'Butuh cahaya redup selama pematangan baglog (pencokelatan) dan pembuahan.',
    incubation: 'Panjang, sekitar 60–120 hari termasuk pencokelatan baglog.',
    production: 'Beberapa gelombang panen dengan masa istirahat 2–3 minggu dan perendaman ulang di antaranya.',
    methods: ['Baglog serbuk kayu keras + dedak, disterilkan sempurna (lebih baik autoklaf).', 'Setelah matang, plastik dibuka dan baglog direndam air dingin untuk memicu pembuahan.'],
    equipment: ['Autoklaf atau steamer yang andal', 'Ruang inkubasi', 'Bak perendaman', 'Kumbung sejuk', 'Termometer & higrometer'],
    yield: 'Umumnya 0,2–0,4 kg segar per baglog ±1,2 kg, tergantung strain dan media. Gambaran saja.',
    challenges: ['Inkubasi lama sehingga modal tertahan lebih lama.', 'Risiko kontaminasi selama inkubasi panjang.', 'Butuh suhu sejuk; sulit di dataran rendah panas.'],
    problems: ['Baglog tidak kunjung berbuah karena belum matang atau tidak ada pemicu suhu.', 'Kontaminasi hijau selama pencokelatan.'],
    tips: ['Tanyakan pada pemasok bibit tentang strain yang cocok untuk ketinggian lokasi Anda.', 'Catat tanggal inokulasi; jangan memaksa membuka baglog sebelum matang.'],
  },
  {
    id: 'enoki',
    name: 'Jamur Enoki',
    scientific: 'Flammulina velutipes',
    aka: 'Jamur jarum emas, golden needle',
    difficulty: 'sulit',
    media: 'Botol/baglog serbuk kayu',
    art: 'enoki',
    colors: ['#FBF6E9', '#E9DFC6'],
    summary: 'Jamur bertangkai panjang ramping yang di pasar umumnya hasil budidaya ruang dingin. Tidak praktis tanpa ruang berpendingin.',
    description: 'Enoki yang dijual di pasar berwarna putih dengan tangkai panjang karena ditanam dalam botol di ruang gelap, dingin, dan ber-CO₂ tinggi. Budidaya rumahan di iklim tropis sangat sulit tanpa pendingin. Enoki harus dimasak hingga matang sebelum dikonsumsi.',
    physical: 'Tangkai panjang (8–15 cm) dan ramping, tudung kecil 0,5–1 cm, putih krem bila ditanam di tempat gelap.',
    habitat: 'Di alam tumbuh pada kayu di musim dingin dengan warna oranye kecokelatan dan tangkai pendek.',
    environment: 'Ruang pendingin gelap dengan kontrol kelembapan dan CO₂.',
    incubationTemp: { min: 20, max: 24 },
    fruitingTemp: { min: 6, max: 12 },
    incubationRH: { min: 65, max: 75 },
    fruitingRH: { min: 80, max: 90 },
    tempNote: 'Inkubasi ±20–24 °C; pembentukan dan pertumbuhan jamur butuh ±6–12 °C. Suhu ruang tropis terlalu panas.',
    humidityNote: 'Kelembapan ±80–90% saat pembuahan.',
    air: 'CO₂ agak tinggi justru membuat tangkai memanjang; biasanya memakai selongsong kertas/plastik di mulut botol.',
    light: 'Gelap agar tetap putih.',
    incubation: 'Sekitar 25–35 hari dalam botol/baglog.',
    production: 'Setelah pemicuan (pengerokan permukaan dan suhu dingin), jamur siap panen ±3–4 minggu kemudian; biasanya hanya satu panen utama per wadah.',
    methods: ['Botol plastik tahan panas berisi serbuk kayu + dedak, disterilkan dengan autoklaf.', 'Ruang pendingin untuk pemicuan dan pertumbuhan.'],
    equipment: ['Autoklaf', 'Botol tahan panas', 'Ruang pendingin', 'Selongsong kertas/plastik', 'Kontrol kelembapan'],
    yield: 'Umumnya ±150–300 g per botol/baglog kecil. Gambaran saja.',
    challenges: ['Butuh ruang pendingin dan listrik besar.', 'Bersaing dengan enoki impor yang murah.'],
    problems: ['Jamur tidak tumbuh karena suhu terlalu tinggi.', 'Tangkai pendek dan berwarna karena terkena cahaya.'],
    tips: ['Untuk pemula, enoki lebih cocok sebagai pengetahuan; fokuslah pada jamur yang cocok dengan iklim setempat.', 'Selalu masak enoki hingga matang.'],
  },
  {
    id: 'shimeji',
    name: 'Jamur Shimeji',
    scientific: 'Hypsizygus tessellatus',
    aka: 'Beech mushroom, buna shimeji',
    difficulty: 'sulit',
    media: 'Botol/baglog serbuk kayu',
    art: 'shimeji',
    colors: ['#C9A982', '#8C6A48'],
    summary: 'Jamur bergerombol bertudung kecil cokelat dengan inkubasi panjang dan kebutuhan suhu sejuk.',
    description: 'Shimeji tumbuh berumpun dengan tudung kecil dan tangkai padat. Rasanya agak pahit saat mentah namun gurih setelah dimasak. Produksi komersial memakai botol dan ruang berpendingin.',
    physical: 'Tudung cembung 1–4 cm, cokelat muda dengan pola marmer, tangkai putih padat bergerombol dari satu pangkal.',
    habitat: 'Kayu pohon beech dan pohon berdaun lebar di daerah beriklim sedang.',
    environment: 'Ruang sejuk dengan kontrol kelembapan.',
    incubationTemp: { min: 20, max: 25 },
    fruitingTemp: { min: 13, max: 18 },
    incubationRH: { min: 65, max: 75 },
    fruitingRH: { min: 85, max: 95 },
    tempNote: 'Inkubasi ±20–25 °C, lalu pematangan; pembuahan ±13–18 °C.',
    humidityNote: 'Kelembapan tinggi 85–95% saat pembentukan jamur.',
    air: 'Pertukaran udara sedang.',
    light: 'Cahaya redup dibutuhkan saat pembuahan.',
    incubation: 'Panjang, sekitar 60–90 hari termasuk pematangan.',
    production: 'Biasanya satu panen utama per botol ±3–4 minggu setelah pemicuan.',
    methods: ['Botol/baglog serbuk kayu + dedak, autoklaf, inkubasi panjang, lalu pemicuan dengan suhu dingin.'],
    equipment: ['Autoklaf', 'Ruang inkubasi', 'Ruang pendingin', 'Higrometer'],
    yield: 'Umumnya ±150–250 g per botol. Gambaran saja.',
    challenges: ['Inkubasi panjang dan butuh pendingin.', 'Pasar terbatas pada supermarket dan restoran.'],
    problems: ['Tidak berbuah karena suhu terlalu tinggi.', 'Tudung pucat karena kurang cahaya.'],
    tips: ['Cocok sebagai pengetahuan lanjutan setelah menguasai jamur tiram.'],
  },
  {
    id: 'lingzhi',
    name: 'Jamur Lingzhi',
    scientific: 'Ganoderma lucidum',
    aka: 'Reishi',
    difficulty: 'sedang',
    media: 'Baglog serbuk kayu',
    art: 'lingzhi',
    colors: ['#8E2F1F', '#C4642F'],
    functional: true,
    summary: 'Informasi pembanding: lingzhi bukan jamur sayur. Teksturnya keras berkayu dan umumnya dikeringkan untuk diseduh atau diolah.',
    description:
      'Lingzhi dibudidayakan dengan baglog serbuk kayu seperti jamur tiram, tetapi kegunaannya berbeda. Jamur ini keras dan pahit sehingga tidak dimasak sebagai lauk sehari-hari. Biasanya dikeringkan lalu diiris dan direbus/diseduh, atau diolah menjadi produk lain.',
    physical: 'Tudung berbentuk ginjal/kipas, merah kecokelatan mengilap seperti dipernis, tepi kuning-putih saat masih tumbuh. Tekstur keras seperti gabus/kayu.',
    habitat: 'Pangkal pohon dan kayu berdaun lebar yang lapuk di daerah tropis dan subtropis.',
    environment: 'Hangat dan lembap dengan udara segar dan cahaya cukup.',
    incubationTemp: { min: 25, max: 30 },
    fruitingTemp: { min: 25, max: 32 },
    incubationRH: { min: 60, max: 80 },
    fruitingRH: { min: 85, max: 95 },
    tempNote: 'Cocok untuk iklim tropis: ±25–32 °C saat pembentukan tubuh buah.',
    humidityNote: 'Kelembapan ±85–95% di awal pembentukan, sedikit lebih rendah saat pematangan.',
    air: 'Butuh udara segar. CO₂ tinggi membuat bentuk seperti tanduk (antler) alih-alih tudung.',
    light: 'Butuh cahaya cukup (tidak gelap) untuk membentuk tudung dan warna.',
    incubation: 'Sekitar 25–40 hari.',
    production: 'Satu tubuh buah matang dalam ±2–3 bulan setelah muncul; satu siklus sekitar 3–4 bulan.',
    methods: ['Baglog serbuk kayu disterilkan dan diinokulasi; ada juga metode potongan kayu.', 'Dipanen saat tepi tudung tidak lagi kuning-putih (pertumbuhan berhenti), lalu dikeringkan.'],
    equipment: ['Kumbung dengan cahaya cukup', 'Pengabut', 'Pengering', 'Gunting/pisau tajam'],
    yield: 'Umumnya puluhan gram berat kering per baglog. Gambaran saja.',
    challenges: ['Siklus panjang.', 'Pasar khusus (produk kesehatan/herbal).', 'Produk olahan yang dijual umumnya perlu izin edar.'],
    problems: ['Tubuh buah berbentuk tanduk karena kurang udara segar.', 'Kontaminasi selama siklus panjang.'],
    tips: ['Jangan memasarkan lingzhi dengan klaim menyembuhkan penyakit.', 'Pelajari aturan izin edar sebelum menjual produk olahan.'],
    note: 'Lingzhi berbeda dari jamur konsumsi sehari-hari: tidak dimasak sebagai sayur dan sering dipasarkan sebagai produk kesehatan. Aplikasi ini tidak memberi saran kesehatan. Konsultasikan dengan tenaga kesehatan sebelum mengonsumsinya, terutama bila sedang hamil, menyusui, atau minum obat.',
  },
]

export const speciesById = (id: string) => SPECIES.find((s) => s.id === id)
export const speciesName = (id: string) => speciesById(id)?.name ?? (id ? 'Jenis lain' : '—')

export function envRange(id: string, phase: 'inkubasi' | 'produksi') {
  const s = speciesById(id)
  if (!s) return null
  return phase === 'inkubasi' ? { temp: s.incubationTemp, rh: s.incubationRH } : { temp: s.fruitingTemp, rh: s.fruitingRH }
}

export type Verdict = 'ok' | 'low' | 'high' | 'none'
export function checkRange(v: number | null, r: Range): Verdict {
  if (v === null) return 'none'
  if (v < r.min) return 'low'
  if (v > r.max) return 'high'
  return 'ok'
}

/** Typical timings (days) used only for clearly-labelled estimates on the dashboard. */
export const TIMING: Record<string, { incubation: Range; firstHarvest: Range; flush: Range }> = {
  'tiram-putih': { incubation: { min: 30, max: 45 }, firstHarvest: { min: 7, max: 14 }, flush: { min: 7, max: 14 } },
  'tiram-merah-muda': { incubation: { min: 15, max: 25 }, firstHarvest: { min: 5, max: 10 }, flush: { min: 7, max: 12 } },
  merang: { incubation: { min: 7, max: 10 }, firstHarvest: { min: 3, max: 6 }, flush: { min: 1, max: 3 } },
  kuping: { incubation: { min: 30, max: 40 }, firstHarvest: { min: 10, max: 20 }, flush: { min: 10, max: 20 } },
  kancing: { incubation: { min: 21, max: 35 }, firstHarvest: { min: 18, max: 21 }, flush: { min: 7, max: 10 } },
  shiitake: { incubation: { min: 60, max: 120 }, firstHarvest: { min: 7, max: 14 }, flush: { min: 14, max: 21 } },
  enoki: { incubation: { min: 25, max: 35 }, firstHarvest: { min: 21, max: 28 }, flush: { min: 21, max: 28 } },
  shimeji: { incubation: { min: 60, max: 90 }, firstHarvest: { min: 21, max: 28 }, flush: { min: 21, max: 28 } },
  lingzhi: { incubation: { min: 25, max: 40 }, firstHarvest: { min: 60, max: 90 }, flush: { min: 60, max: 90 } },
}
