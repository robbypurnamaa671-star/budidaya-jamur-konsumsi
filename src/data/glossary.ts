// Short explanations of technical terms. In lesson text, [[istilah]] or
// [[istilah|teks tampil]] becomes a tappable term that opens this definition.

export interface Term {
  id: string
  term: string
  short: string
}

export const GLOSSARY: Term[] = [
  { id: 'miselium', term: 'Miselium', short: 'Kumpulan benang halus berwarna putih yang merupakan "akar" atau tubuh utama jamur. Miselium tumbuh menyelimuti media sebelum jamur (tubuh buah) muncul.' },
  { id: 'baglog', term: 'Baglog', short: 'Kantong plastik berisi media tanam (biasanya serbuk kayu, dedak, dan kapur) tempat jamur tumbuh. Satu baglog umumnya berisi 1–1,5 kg media.' },
  { id: 'kumbung', term: 'Kumbung', short: 'Bangunan atau ruangan khusus untuk menyimpan baglog dan menumbuhkan jamur. Dilengkapi rak, dijaga teduh, lembap, dan bersih.' },
  { id: 'sterilisasi', term: 'Sterilisasi', short: 'Pemanasan media (dengan uap atau autoklaf) untuk membunuh bakteri, jamur liar, dan spora lain agar hanya jamur budidaya yang tumbuh.' },
  { id: 'pasteurisasi', term: 'Pasteurisasi', short: 'Pemanasan pada suhu lebih rendah (±60–70 °C) yang mengurangi mikroba pengganggu tanpa membunuh semuanya. Dipakai pada media jerami jamur merang dan kompos.' },
  { id: 'inokulasi', term: 'Inokulasi', short: 'Proses memasukkan bibit jamur ke dalam media yang sudah steril dan dingin. Dilakukan dengan sangat bersih (aseptis).' },
  { id: 'inkubasi', term: 'Inkubasi', short: 'Masa menunggu setelah inokulasi, saat miselium tumbuh menyelimuti seluruh media. Baglog disimpan di ruang teduh dan bersih.' },
  { id: 'kontaminasi', term: 'Kontaminasi', short: 'Tumbuhnya jamur liar, bakteri, atau mikroba lain di media sehingga mengganggu atau mengalahkan jamur budidaya. Sering terlihat sebagai warna hijau, hitam, oranye, atau berlendir.' },
  { id: 'aseptis', term: 'Aseptis', short: 'Cara kerja yang menjaga agar mikroba dari luar tidak masuk: tangan dan alat disterilkan, ruangan bersih, dan pekerjaan dilakukan cepat.' },
  { id: 'autoklaf', term: 'Autoklaf', short: 'Alat sterilisasi bertekanan yang mencapai ±121 °C, sehingga waktu sterilisasi lebih singkat dan hasilnya lebih andal daripada kukus biasa.' },
  { id: 'bibit', term: 'Bibit (F0–F3)', short: 'Bibit jamur dibuat bertahap: F0 biakan murni di media agar, F1 dan F2 perbanyakan di biji-bijian, F3 bibit siap tanam ke baglog. Petani biasanya membeli F2/F3.' },
  { id: 'pinhead', term: 'Pinhead (primordia)', short: 'Bakal jamur berukuran sangat kecil seperti kepala jarum yang muncul di permukaan media sebelum tumbuh menjadi jamur.' },
  { id: 'tubuh-buah', term: 'Tubuh buah', short: 'Bagian jamur yang terlihat dan dipanen (tudung dan tangkai). Tubuh buah muncul setelah miselium cukup kuat dan kondisi lingkungan sesuai.' },
  { id: 'flush', term: 'Flush (gelombang panen)', short: 'Satu gelombang kemunculan jamur. Satu baglog bisa menghasilkan beberapa flush dengan jeda istirahat di antaranya.' },
  { id: 'kadar-air', term: 'Kadar air', short: 'Persentase air dalam media. Media jamur kayu umumnya 55–65%: digenggam tidak meneteskan air, dan saat dibuka tetap menggumpal lalu retak.' },
  { id: 'ph', term: 'pH', short: 'Ukuran keasaman. Kapur ditambahkan agar media tidak terlalu asam sehingga miselium tumbuh baik dan mikroba lain tertekan.' },
  { id: 'co2', term: 'CO₂ (karbon dioksida)', short: 'Gas yang dihasilkan jamur saat bernapas. Jika menumpuk karena ruang pengap, jamur tumbuh bertangkai panjang dan bertudung kecil.' },
  { id: 'spora', term: 'Spora', short: 'Sel perbanyakan jamur, sangat kecil seperti debu, dilepas dari bilah di bawah tudung jamur tua. Spora jamur liar adalah sumber utama kontaminasi.' },
  { id: 'efisiensi-biologis', term: 'Efisiensi biologis (BE)', short: 'Perbandingan berat jamur segar yang dipanen dengan berat media kering, dalam persen. Dipakai untuk membandingkan produktivitas antarbatch.' },
  { id: 'casing', term: 'Tanah penutup (casing)', short: 'Lapisan campuran gambut/tanah dan kapur yang ditaburkan di atas kompos pada budidaya jamur kancing untuk memicu pembentukan jamur.' },
  { id: 'afkir', term: 'Afkir', short: 'Baglog yang sudah tidak produktif dan dikeluarkan dari kumbung. Bekas baglog bisa dijadikan kompos atau pupuk.' },
  { id: 'kumbung-inkubasi', term: 'Ruang inkubasi', short: 'Ruangan atau bagian kumbung yang khusus untuk baglog yang belum dibuka, biasanya lebih gelap dan tidak perlu lembap tinggi.' },
  { id: 'trichoderma', term: 'Trichoderma', short: 'Jamur liar yang sering menyebabkan bercak hijau pada baglog. Tumbuh cepat dan sporanya mudah menyebar ke baglog lain.' },
]

export const termById = (id: string) => GLOSSARY.find((t) => t.id === id)
