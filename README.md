# Budidaya Jamur Konsumsi

Aplikasi Android **offline** untuk belajar budidaya jamur konsumsi sekaligus mengelola kumbung, baglog, panen, dan keuangan usaha jamur. Tanpa akun, tanpa server, tanpa iklan, tanpa analitik. Semua data tersimpan di perangkat.

- **App ID:** `com.budidayajamurkonsumsi.app` · **Versi:** 1.0.0 · Android 7.0 (API 24) ke atas
- **Teknologi:** React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + Capacitor 8, IndexedDB (data), localStorage (preferensi)
- **Izin Android:** hanya notifikasi (diminta saat pengingat diaktifkan), plus `RECEIVE_BOOT_COMPLETED`/`WAKE_LOCK` agar pengingat bertahan setelah ponsel dinyalakan ulang. **Tidak ada izin internet**, kamera, lokasi, atau penyimpanan.

## Fitur

| Bagian | Isi |
|---|---|
| **Beranda** | Ringkasan Budidaya Saya (baglog aktif, produktif, kontaminasi, total panen, % keberhasilan), akses cepat, jadwal terdekat & terlewat, perkiraan panen (diberi label *Perkiraan*), panen & keuangan bulan ini, tips harian, aktivitas terbaru. Tampilan kosong yang ramah saat belum ada data. |
| **Belajar** | Ensiklopedia 9 jenis jamur (tiram putih, tiram merah muda, merang, kuping, kancing, shiitake, enoki, shimeji, lingzhi sebagai pembanding) dengan suhu/kelembapan per fase, media, tingkat kesulitan, filter & favorit. Panduan 6 tahap (42 materi: langkah, alat, kesalahan umum, tips, ringkasan, waktu baca, ilustrasi). 13 topik masalah & kontaminasi (tanpa diagnosis satu gejala, catatan keamanan pangan). Edukasi bisnis + simulasi usaha berlabel contoh, 16 tips + tips harian, glosarium yang bisa diketuk dari teks, pencarian semua konten, progres baca & favorit. |
| **Budidaya** | Kumbung (ukuran, kapasitas, kondisi, arsip). Batch baglog dengan 9 status; jumlah per status selalu sama dengan total; pindah sebagian baglog (mis. 35 kontaminasi), riwayat status, % keberhasilan. Pemantauan kondisi manual (suhu, RH, sirkulasi, cahaya, media) dengan grafik dan indikator rentang sesuai jenis & fase. Kalender & jadwal (hari ini / mendatang / terlewat / selesai, kalender bulanan, berulang, pengingat lokal). Jurnal dengan foto, tag, kumbung/batch, pencarian. |
| **Kalkulator** | 9 kalkulator: kebutuhan baglog, kapasitas kumbung, kebutuhan media, biaya produksi, estimasi panen, harga jual, keuntungan & titik impas, tingkat kontaminasi, produktivitas/BE. Masing-masing punya validasi, rumus, asumsi, reset, riwayat, dan label "estimasi". |
| **Panen** | Catat panen (g, kg, atau satuan sendiri), kualitas, harga; opsional langsung jadi pemasukan (terhubung, tidak tercatat dua kali). Statistik harian/mingguan/bulanan, produktivitas per batch/kumbung/jenis. **Keuangan:** modal awal (terpisah), pengeluaran produksi & operasional, pemasukan, laba/rugi bersih, biaya per kg, margin, balik modal, filter periode/kumbung/batch, grafik. |
| **Profil** | Nama (opsional), statistik, pengaturan (tema terang/gelap/sistem, ukuran huruf, kurangi animasi, pengingat, satuan & harga bawaan), cadangan JSON & pemulihan (diperiksa dulu, pilih gabung atau ganti, konfirmasi), ekspor CSV (panen, pengeluaran, pemasukan, produksi per batch/kumbung), hapus semua data, riwayat aktivitas, tentang & batasan. |

Menghapus kumbung atau batch **tidak** merusak riwayat: catatan panen dan keuangan menyimpan nama kumbung/kode batch sebagai label.

## Menjalankan

```bash
npm install
npm run dev          # buka http://localhost:5173 (mode browser)
npm test             # 30 tes unit & penyimpanan (Vitest + fake-indexeddb)
npm run lint
npm run build
npx vite preview --port 4173 &   # lalu:
npm run smoke        # uji alur lengkap di Chrome ukuran ponsel (50 pemeriksaan)
```

## Membuat APK / AAB

Kebutuhan: Node 20+, JDK 21, Android Studio (atau Android SDK dengan platform 36).

```bash
npm install
npm run android:sync          # build web + salin ke proyek Android
```

**APK debug** (untuk dicoba langsung):
```bash
cd android && ./gradlew assembleDebug
# hasil: android/app/build/outputs/apk/debug/app-debug.apk
```
Atau `npm run android:open` lalu di Android Studio: *Build → Build App Bundle(s) / APK(s) → Build APK(s)*.

**APK rilis & AAB (Play Store)** perlu kunci tanda tangan:
```bash
keytool -genkey -v -keystore jamur-release.jks -alias jamur -keyalg RSA -keysize 2048 -validity 10000
```
Di Android Studio: *Build → Generate Signed App Bundle / APK*, pilih **Android App Bundle** (untuk Play Store, hasil `app-release.aab`) atau **APK** (hasil `app-release.apk`), lalu masukkan keystore di atas. Lewat terminal, isi `signingConfigs` di `android/app/build.gradle` lalu jalankan `./gradlew bundleRelease` atau `./gradlew assembleRelease`. Simpan berkas `.jks` dan kata sandinya dengan aman; tanpa itu pembaruan aplikasi tidak bisa diterbitkan.

Ikon dan splash dibuat dari `resources/*.svg`: ubah SVG-nya lalu jalankan `npm run icons` dan `npx cap sync android`. Ikon notifikasi ada di `android/app/src/main/res/drawable/ic_stat_jamur.xml`.

## Struktur

```
src/
  App.tsx               rute, navigasi bawah, tombol kembali Android, keyboard, sinkron pengingat
  types/models.ts       model data (kumbung, batch, status, kondisi, aktivitas, panen, transaksi, jurnal, …)
  database/             IndexedDB + migrasi versi (db.ts), validasi/pembersihan (validate.ts), cadangan & CSV (backup.ts)
  services/             store (state + simpan per aksi), notifikasi, foto, berbagi/ekspor berkas
  lib/                  logika murni: batch, keuangan, kalkulator, tanggal, format, label
  data/                 konten bawaan: jenis jamur, panduan, masalah, artikel & tips, glosarium (terpisah dari data pengguna)
  components/           UI dasar, grafik SVG tanpa dependensi, ilustrasi
  features/             layar per fitur
  test/                 tes Vitest
scripts/                smoke-test.mjs (Playwright), render-icons.mjs
resources/              sumber ikon & splash
android/                proyek Android (Capacitor)
```

Data: IndexedDB `budidaya-jamur-konsumsi` (satu store per koleksi + `photos` untuk foto jurnal sebagai Blob + `meta`), dengan cadangan ke localStorage jika IndexedDB tidak tersedia. Preferensi di localStorage `bjk:prefs`. Format cadangan memiliki `backupVersion` dan jalur migrasi.

## Batasan

- Kalkulator, simulasi usaha, dan perkiraan panen adalah **estimasi** dari asumsi umum, bukan jaminan hasil.
- Rentang suhu/kelembapan adalah acuan umum; strain, musim, dan daerah bisa berbeda.
- Tidak ada sensor: suhu dan kelembapan diisi manual.
- Panduan masalah bukan diagnosis pasti. Jangan konsumsi jamur yang mencurigakan.
- Data hanya ada di perangkat; tanpa cadangan, data hilang jika aplikasi dihapus. Tidak ada sinkronisasi antarperangkat.
- Pengingat memakai alarm tidak-presisi (tanpa izin *exact alarm*), jadi bisa terlambat beberapa menit; mode hemat baterai di beberapa merek ponsel dapat menundanya lebih lama.
- Foto jurnal maksimal 4 per catatan dan diperkecil (1280 px) agar hemat ruang.
- Di browser, notifikasi tidak tersedia (jadwal tetap tampil di aplikasi).
