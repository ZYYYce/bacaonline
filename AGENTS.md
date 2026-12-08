# AGENTS.md

Panduan untuk AI coding agent (Claude Code, Codex, Cursor, dll.) yang bekerja di repo ini. Baca sebelum mengubah apa pun.

## Ringkasan proyek

**Pustaka Purnama** (repo: `bacaonline`) adalah situs baca buku online berbahasa Indonesia dengan tampilan yang tenang dan elegan (nuansa kertas krem, tipografi serif).

Status saat ini: **prototipe front-end statis** yang disiapkan untuk migrasi ke PHP native (lihat *Arah pengembangan*). Tidak ada backend, database, build step, maupun package manager. Data buku ditulis langsung di HTML atau JavaScript. Sebagian alur sudah berfungsi: pencarian beranda membuka Jelajah dan memfilter seluruh katalog, kartu kategori mengarah ke Jelajah dengan filter genre, filter dan urutan Jelajah bekerja, tombol modal dapat menambah/menghapus koleksi, dan status masuk/koleksi memakai **simulasi browser** — lihat bagian *Alur akun*. `reader.html` hanya memiliki satu bab contoh dengan ID `contoh-buku`. Sampai isi bab katalog tersedia, aksi baca untuk buku katalog dinonaktifkan dan halaman reader menampilkan keterangan bahwa bab belum tersedia. Progres hanya disimpan untuk bab yang benar-benar dapat dibaca.

Arah teknologi **sudah diputuskan**: **PHP native**, dideploy di **InfinityFree** (hosting gratis, ringan untuk server). Jangan menambah framework, bundler, atau package manager.

## Struktur repo

```
bacaonline/
├── index.html     # Beranda: hero + pencarian, Kategori pilihan, Rekomendasi untukmu, modal detail buku
├── jelajah.html   # Jelajah: katalog buku, Pilihan Editor, modal detail buku
├── buku.html      # Detail buku: halaman mandiri via parameter ?id=<slug>, sinopsis, kutipan, status ketersediaan bab
├── koleksi.html   # Koleksi saya: isi dari localStorage, tab status, keadaan kosong, modal detail buku
├── reader.html    # Pembaca buku: contoh satu bab, keadaan bab belum tersedia, pengaturan, dan progres
├── style.css      # Gaya bersama halaman publik
├── app.js         # Fungsi bersama koleksi, progres, dan header publik
├── bisnis.html    # Keanggotaan: paket harga (bulanan, per buku, seikhlasnya)
├── tentang.html   # Tentang: "Di Balik Setiap Halaman" (visi, nilai, tim)
├── masuk.html     # Masuk: formulir masuk (simulasi) + keadaan "sudah masuk"
├── daftar.html    # Daftar: formulir buat akun (simulasi) + indikator kekuatan kata sandi
├── admin/
│   ├── masuk.html      # Masuk admin (simulasi browser)
│   ├── index.html      # Dasbor ringkas admin
│   ├── buku.html       # Daftar, pencarian, filter, dan pengelolaan buku
│   └── buku-form.html  # Formulir tambah dan ubah buku
├── tests/
│   ├── reader-progress.test.js     # Uji regresi progres baca
│   └── reader-preferences.test.js  # Uji preferensi ukuran huruf
├── 404.html
├── robots.txt
├── sitemap.xml
└── README.md
```

Halaman publik berada di root; folder `admin/` berisi empat halaman mockup agar nanti dapat dilindungi di sisi server.

## Menjalankan dan memeriksa

Tidak ada langkah install atau build.

- Cara tercepat: buka `index.html` di browser.
- Disarankan memakai server statis agar perilaku mirip produksi:
  `python3 -m http.server 8000` lalu buka `http://localhost:8000`.
- Untuk memeriksa alur akun (simulasi): daftar di `daftar.html` → tiba di `koleksi.html` dan nama muncul di header → klik "Keluar" → kembali ke beranda. Untuk melihat keadaan koleksi kosong: `koleksi.html?kosong=1` setelah masuk.
- Tidak ada framework test, linter, atau formatter. Uji reader dapat dijalankan dengan `node tests/reader-progress.test.js` dan `node tests/reader-preferences.test.js`. Verifikasi perubahan lainnya secara manual di browser: cek semua halaman, navigasi antarhalaman, modal buku, alur akun, dan tampilan mobile (breakpoint di bawah).
- Font (Google Fonts) dan ikon (Font Awesome 6.0.0-beta3 via cdnjs) dimuat dari CDN, jadi butuh internet saat melihat hasilnya.

## Teknologi dan konvensi

- HTML5 + CSS + JavaScript vanilla. Tanpa jQuery, bundler, atau framework.
- `<html lang="id">`. **Seluruh teks UI, komentar kode, dan konten memakai bahasa Indonesia.** Pertahankan bahasa ini untuk teks baru.
- Tipografi: `Cormorant Garamond` (judul, logo) dan `Inter` (teks isi).
- Ikon: Font Awesome (`fas`, `far`, `fab`). Sampul buku saat ini berupa ikon di dalam blok berwarna (`cover-1`, `cover-2`, dst.), bukan gambar.
- Palet warna (hard-coded di tiap halaman, belum jadi CSS variable): latar `#faf9f6`, teks `#2c2c2c`, aksen cokelat `#7a5d4a` (hover `#5e4739`), garis/aksen lembut `#b7a089` dan `#e0dcd3`. Pakai nilai yang sama untuk elemen baru agar tampilan konsisten.
- Container utama: `.wrapper` (max-width 1280px). Struktur tiap halaman: `.main-header` (logo + `.nav-links` + `.user-actions`) → konten → `.main-footer`.
- Responsif lewat `@media (max-width: ...)`. Breakpoint yang dipakai bervariasi per halaman (sekitar 900px/850px/800px, 768px, 550px). Ikuti breakpoint halaman yang sedang diedit.
- Line ending file adalah **CRLF** (dibuat di Windows). Jangan ubah line ending seluruh file; itu akan membuat diff membengkak. Pertahankan CRLF pada file yang sudah ada.

## Pola penting yang harus dipahami

### 1. CSS dan JavaScript bersama dan inline
Halaman publik memakai `style.css` dan `app.js` bersama. Gaya khusus halaman tetap inline, begitu pula blok modal (markup, gaya, atau skrip) pada halaman yang memilikinya. `reader.html` memuat `app.js`, tetapi tidak memakai `style.css` dan menyimpan seluruh gayanya inline. Keempat halaman `admin/` tetap memakai CSS dan JavaScript inline sendiri serta tidak memuat berkas bersama publik.

HTML header, navigasi, dan footer masih diduplikasi manual di halaman-halaman terkait sampai dipindahkan ke `include` PHP.

- Mengubah aturan gaya bersama dilakukan di `style.css`; gaya khusus tetap mengikuti blok halaman terkait.
- Perubahan fungsi bersama publik dilakukan di `app.js`; jangan mengekstrak atau merombak blok inline lain kecuali diminta.

### 2. Navigasi diduplikasi manual
Link nav (`Beranda`, `Jelajah`, `Koleksi`, `Bisnis`, `Tentang`) ditulis ulang di tiap halaman. Halaman aktif ditandai dengan `class="active"` pada link-nya. Saat menambah atau mengganti nama halaman, perbarui nav dan footer di semua file, dan pastikan `active` hanya ada di halaman yang sesuai.

### 2b. Judul halaman
Format `<title>`: `Nama Halaman · Pustaka Purnama` (contoh: `Jelajah · Pustaka Purnama`). Beranda memakai `Pustaka Purnama · Baca Online Elegan`.

### 3. Modal detail buku (index, jelajah, koleksi)
Data buku disimpan sebagai atribut `data-*` pada elemen sampul, dan satu modal `#bookModal` per halaman diisi lewat JavaScript saat sampul diklik.

Atribut yang dibaca script: `data-title`, `data-author`, `data-year`, `data-rating`, `data-synopsis`, `data-genre`, `data-pages`, `data-quote`, dan `data-quote-type`. Ikon sampul diambil dari elemen `<i>` di dalam sampul. Kartu koleksi dirender dari data buku yang tersimpan dan mengisi atribut tersebut saat dibuat. Metadata kosong ditampilkan sebagai "Belum tersedia".

Selektor sampul yang diberi event klik berbeda tiap halaman:

| Halaman       | Selektor sampul   |
|---------------|-------------------|
| `index.html`   | `.book-cover`     |
| `jelajah.html` | `.cover-wrapper`  |
| `koleksi.html` | `.card-cover`     |

Saat menambah buku baru, salin pola kartu yang sudah ada di halaman tersebut dan **isi semua atribut `data-*`** di atas. Jangan menambah selektor baru kecuali perlu.

Penutupan modal: tombol `.modal-close`, klik `.modal-backdrop`, klik di luar modal, dan tombol `Escape`.

### 4. Markup modal dan CSS-nya berada setelah footer
Di halaman yang punya modal, HTML modal dan blok `<style>` tambahannya diletakkan **setelah** `</footer>`/`</div>` penutup `.wrapper`, bukan di `<head>`. Ini bekerja di browser, tetapi tidak rapi. Jangan memindahkannya secara diam-diam saat mengerjakan tugas lain.

### 5. Halaman detail buku (`buku.html`), array `BOOKS`, dan aturan slug `id`
- `buku.html` membaca parameter `?id=<slug>` dari URL (`URLSearchParams`), mencocokkannya dengan array `BOOKS` di bagian atas `<script>`, lalu merender detail buku menggunakan `textContent` dan elemen DOM (bukan `innerHTML`). Jika `id` kosong atau tidak cocok, halaman menampilkan state "Buku tidak ditemukan" yang ramah beserta daftar buku lain.
- Array `BOOKS` berisi data sementara seluruh buku dari `index.html`, `jelajah.html`, dan `koleksi.html` (`id`, `title`, `author`, `year`, `rating`, `genre`, `pages`, `synopsis`, `quote`, `quoteType` bila diperlukan, `coverClass`, `icon`). Nantinya array ini akan diganti query database saat pindah ke PHP (`buku.php?id=...`).
- Aturan pembuatan slug `id`: judul diubah menjadi huruf kecil (`toLowerCase()`), spasi di awal/akhir dipangkas (`trim()`), rangkaian karakter selain huruf/angka (`[^a-z0-9]+`) diganti menjadi satu tanda hubung (`-`), lalu tanda hubung di awal dan akhir dihapus. Fungsi slug yang sama dipakai di modal (`index.html`, `jelajah.html`, `koleksi.html`) untuk mengarahkan tombol "Lihat detail" ke `buku.html?id=<slug>`.

### 6. Alur akun — hanya simulasi, tanpa autentikasi sungguhan
Tahap ini memutuskan tampilan dan alur sebelum proyek pindah ke PHP native. **Tidak ada autentikasi sungguhan.** Perilakunya:

- **Kunci sesi:** satu kunci `localStorage` bernama **`pp_session`**, isinya hanya `{ name, email }`. Semua akses storage dibungkus `try/catch`; bila storage gagal, halaman dianggap belum masuk dan tetap berfungsi.
- **Jangan pernah menyimpan kata sandi** di `localStorage`, `sessionStorage`, cookie, atau tempat lain — bahkan untuk demo. Kata sandi hanya dibaca saat validasi lalu dibuang. Nanti di PHP: hash dengan `password_hash()` dan sesi dengan `session_start()`.
- **Validasi formulir** (`masuk.html`, `daftar.html`) hanya untuk pengalaman pengguna: pesan galat berbahasa Indonesia di bawah tiap field, terhubung `aria-describedby`, dan fokus pindah ke field pertama yang salah. Tidak ada `alert()`/`confirm()`/`prompt()`; pesan status memakai area `aria-live`.
- **`masuk.html?next=`** menentukan tujuan setelah masuk. Yang diterima hanya nama file `.html` relatif dari daftar halaman repo beserta query-nya (mis. `buku.html?id=laut-bercerita`, `koleksi.html?kosong=1`). Daftar yang diizinkan: `index.html`, `jelajah.html`, `koleksi.html`, `bisnis.html`, `tentang.html`, `buku.html`, `reader.html` (`masuk.html`/`daftar.html` sengaja dikecualikan agar tidak berputar). URL absolut, nilai yang diawali `//`, `javascript:`, atau halaman di luar daftar diabaikan dan `koleksi.html` dipakai — ini mencegah open redirect. Bila pengguna sudah masuk, `masuk.html` menampilkan keadaan "Kamu sudah masuk sebagai …" (tombol Ke Koleksi + Keluar), bukan formulir.
- **`daftar.html`** menyimpan sesi yang sama lalu mengarahkan ke `koleksi.html` setelah pesan sukses singkat.
- **Ikon profil di header** (ada di `index`, `jelajah`, `koleksi`, `bisnis`, `tentang`, `buku`, `masuk`, `daftar`; `reader.html` tidak punya ikon profil) mengarah ke `masuk.html`. Satu cuplikan script identik disalin di tiap halaman: bila ada sesi, ikon berganti jadi nama (dipotong dengan `…` bila panjang) plus tombol "Keluar" yang menghapus `pp_session` lalu kembali ke `index.html`. Komentar di kode menandai bahwa duplikasi ini hilang saat header menjadi file `include` di PHP. Teks nama dimasukkan dengan `textContent`, bukan `innerHTML`.
- **Keadaan `koleksi.html`:**
  1. **Belum masuk** → seluruh isi koleksi diganti panel ajakan ("Masuk untuk melihat koleksimu", tombol Masuk/Daftar); tab dan grid disembunyikan.
  2. **Sudah masuk, koleksi kosong** → tab tetap tampil, tiap tab menampilkan state kosong dengan pesan khas dan tombol "Jelajahi buku"; statistik dan lencana mengikuti data yang tersimpan.
  3. **Sudah masuk, ada isi** → hanya buku yang tersimpan di `pustakaPurnamaKoleksi` ditampilkan. Buku dari tombol "Tambah ke Koleksi" masuk ke tab "Ingin Dibaca"; reader memperbarui progres berdasarkan bab aktif dan mengubah status menjadi "Sedang Dibaca" atau "Selesai". Status "Selesai" hanya diberikan setelah progres mencapai 100% di bab terakhir.
  - `pustakaPurnamaKoleksi` berisi array data buku (`id`, metadata, `collectionStatus`, dan `progress` 0–100). Reader memperbarui buku yang sudah ada di koleksi hanya untuk bab yang tersedia; entri ID string lama diubah menjadi objek saat progres pertama kali disimpan. Progres tersimpan setelah scroll berhenti sekitar 1,5 detik, saat tab disembunyikan, dan saat halaman ditinggalkan. Tautan "Baca contoh bab" membuka `reader.html?id=contoh-buku`; setelah progres bertambah, reader membuat entri "Contoh Buku" bila belum ada. Aksi baca untuk buku katalog tetap nonaktif sampai isi bab tersedia.
  - `pustakaPurnamaReaderProgress` menyimpan posisi terakhir per ID buku (`chapter` dan `scrollY`) hanya untuk bacaan yang tersedia. Tautan mulai/lanjut membaca memulihkan posisi tersebut; parameter `?bab=` yang diminta secara eksplisit tetap diprioritaskan.
  - `?kosong=1` (mis. `koleksi.html?kosong=1`) memunculkan keadaan kosong untuk keperluan prototipe. **Ini hanya alat demo** dan akan diganti dengan hasil query database.
  - Tab mengganti buku dan pesan kosong sesuai status yang dipilih.

### 7. Panel admin (`admin/`) — simulasi browser saja

- Hanya peran **admin** yang dapat menambah dan mengelola buku. Tidak ada peran penulis atau alur persetujuan.
- **Kunci sesi simulasi:** `localStorage` `pp_admin`, hanya berisi `{ name, role: "admin" }`. Jangan menyimpan kata sandi di storage mana pun.
- **Salinan data buku admin:** `localStorage` `pp_admin_books`, di-seed dari array `BOOKS` di `buku.html`. Data admin tidak mengubah halaman publik. Setiap buku memiliki `status` (`draf`/`terbit`), `akses` (`gratis`/`anggota`), dan `bab` berupa array `{ judul, isi }`. Rating hanya baca-saja karena nantinya berasal dari ulasan.
- **Toast sekali-pakai:** `sessionStorage` `pp_admin_flash` membawa pesan setelah penyimpanan formulir ke `admin/buku.html`, lalu dihapus setelah dibaca.
- Semua akses storage simulasi dibungkus `try/catch`. Pemeriksaan akses di JavaScript tidak memberi keamanan.
- Unggahan sampul diperiksa di prototipe; validasi MIME, ukuran, dan tanda tangan wajib diulang di server PHP.
- Pada versi PHP, penjagaan wajib dilakukan di sisi server: sesi PHP, pemeriksaan peran di setiap halaman admin, kata sandi dengan `password_hash`, dan token CSRF pada setiap form.

### 8. Kunci storage simulasi

Semua kunci berikut hanya simulasi browser; **tidak ada** yang menyimpan kata sandi, dan akses storage dibungkus `try/catch`.

| Kunci | Isi | Dipakai oleh |
|-------|-----|--------------|
| `pp_session` | `{ name, email }` | sesi publik (header semua halaman, `masuk`, `daftar`, `koleksi`) |
| `pp_admin` | `{ name, role: "admin" }` | sesi `admin/` |
| `pp_admin_books` | array buku admin (seed dari `BOOKS`) | `admin/buku.html`, `admin/buku-form.html`, `admin/index.html` |
| `pp_admin_flash` (`sessionStorage`) | pesan konfirmasi sekali-pakai | `admin/buku-form.html`, `admin/buku.html` |
| `pustakaPurnamaKoleksi` | array data buku dengan `collectionStatus` dan `progress` 0–100 | `buku.html` (tulis), `reader.html` (progres), `koleksi.html` (baca) |
| `pustakaPurnamaReaderProgress` | objek posisi terakhir per ID buku (`chapter`, `scrollY`) | `reader.html` |
| `pustakaPurnamaReaderPreferences` | tema, jenis huruf, dan `sizePx` (16–28 px, langkah 2); nilai lama `sizeIndex` (0–4) diterjemahkan menjadi 18–22 px | `reader.html` |
| `pustakaPurnamaReaderBookmark` | `"true"`/`"false"` | `reader.html` |

Penamaan sengaja tidak seragam (`pp_*` snake_case vs `pustakaPurnama*` camelCase) — warisan prototipe. **Jangan mengganti nama kunci yang sudah ada** (data pengguna prototipe akan hilang); saat migrasi PHP semuanya diganti sesi/tabel server.

## Masalah yang sudah diketahui

Ini kondisi nyata kode saat ini. Jangan "memperbaiki" secara diam-diam saat mengerjakan tugas lain; sebutkan di ringkasan, atau perbaiki hanya jika diminta.

1. **Tautan placeholder `href="#"`** masih ada di footer (Privasi, Bantuan, Kontak, dan sosial media) serta pada "Lupa kata sandi?" di `masuk.html`.
2. **Isi bab masih terbatas.** Reader hanya memiliki satu bab contoh; belum ada isi bab untuk buku katalog. Aksi baca buku katalog sengaja dinonaktifkan sampai isi yang boleh digunakan tersedia.
3. **Keamanan modal:** beberapa nilai `data-*` (`year`, `rating`, `pages`) masih dimasukkan melalui `innerHTML`. Nilainya saat ini hardcoded; jika kelak berasal dari sumber eksternal/pengguna, gunakan `textContent` atau sanitasi.

## Catatan deploy InfinityFree

Sebelum deploy:
- Ganti domain placeholder pada `sitemap.xml` dan `robots.txt`.
- Atur `ErrorDocument 404 /404.html` melalui `.htaccess`; berkas itu belum dibuat di prototipe.
- Jangan unggah `AGENTS.md`, `README.md`, atau folder `tests/` ke hosting publik.

## Aturan kerja untuk agent

**Lakukan**
- Pertahankan tampilan, palet warna, dan nuansa bahasa yang sudah ada. Perubahan visual sebaiknya halus dan konsisten dengan halaman lain.
- Jaga konsistensi lintas halaman (header, nav, footer, judul, breakpoint).
- Pakai HTML semantik dan perhatikan aksesibilitas pada kode baru (label, `alt`, fokus keyboard).
- Buat perubahan kecil dan terfokus; satu tujuan per perubahan.
- Setelah mengubah, cek manual minimal: halaman yang diubah dan halaman yang berbagi komponen dengannya.

**Jangan**
- Menambah dependency, build tool, atau framework (React, Tailwind, npm, dll.). Stack sudah diputuskan: PHP native di InfinityFree, ringan untuk server.
- Menambah library CDN baru tanpa alasan kuat. Ketergantungan eksternal yang ada saat ini hanya Google Fonts dan Font Awesome.
- Mengubah line ending (CRLF) atau memformat ulang seluruh file; itu menyulitkan review.
- Menghapus atau mengganti data buku yang ada, atau mengarang data/fakta buku yang menyesatkan. Jika menambah contoh buku, tandai jelas bahwa itu data contoh.
- Jangan mengarang atau "memperbaiki" fakta tentang buku nyata (penulis, tahun, halaman, sinopsis, kutipan) dari pengetahuan sendiri. Hanya terapkan data yang ditetapkan pemilik repo, dan beri label bila teks bukan kutipan asli.
- Menulis ulang UI ke bahasa lain atau mencampur bahasa Inggris ke teks antarmuka.
- Menambahkan fitur backend (login, pembayaran, database) tanpa diskusi arsitektur terlebih dahulu.

## Prinsip Clean Code, Clean Architecture, dan Anti AI Slop

**Clean Code**
- Buat fungsi kecil, fokus pada satu tanggung jawab (*single responsibility*), dan jaga alur tetap datar (*early return*, hindari percabangan bersarang terlalu dalam).
- Jangan duplikasi logika: satukan perilaku berulang ke fungsi bersama atau pemetaan data (mis. di `app.js`, `style.css`, atau helper PHP nantinya) alih-alih menyalin blok kode.
- Gunakan penamaan variabel, fungsi, dan ID yang jelas dan bermakna; hindari nama generik seperti `data`, `item`, atau `temp` bila konteks domain lebih spesifik.
- Tulis komentar singkat hanya untuk menjelaskan *mengapa* (alasan keputusan, batasan, atau konteks migrasi), bukan mengulang *apa* yang sudah jelas terbaca di kode.

**Clean Architecture**
- Pisahkan tanggung jawab secara tegas: struktur (HTML), tampilan (CSS), interaksi (JS), dan nantinya logika/data server (PHP + MySQL).
- Jaga arah ketergantungan tetap bersih: komponen UI tidak mengakses storage mentah secara tersebar — bungkus akses data (saat ini `localStorage` dengan `try/catch`, kelak query/repository PHP) di titik yang terpusat dan konsisten.
- Pertahankan kontrak data yang eksplisit antar halaman (mis. format slug `id`, struktur objek `pustakaPurnamaKoleksi`, dan parameter URL).
- Saat migrasi ke PHP native, pisahkan berkas *partial* tampilan (`include`), validasi + CSRF + sesi, serta kueri database (*prepared statement*).

**Anti AI Slop**
- **Estetika UI**: Jangan mengubah identitas tenang Pustaka Purnama menjadi tampilan generik ala template SaaS (gradien mencolok, bayangan tebal, *glow* neon, *glassmorphism* berlebihan, atau animasi memantul). Tetap gunakan palet krem/cokelat (`#faf9f6`, `#7a5d4a`, `#b7a089`) dan tipografi yang sudah ditetapkan.
- **Teks antarmuka**: Tulis salinan berbahasa Indonesia yang wajar, ringkas, dan jelas. Hindari kalimat pemasaran bertele-tele, klise superlatif, atau mencampur istilah Inggris tanpa alasan.
- **Kode & komentar**: Hindari abstraksi prematur, *boilerplate* kosong, komentar normatif yang tidak menambah informasi, atau perubahan di luar cakupan tugas.

## Arah pengembangan — PHP native di InfinityFree (sudah diputuskan)

Prototipe statis ini adalah cetak biru tampilan dan alur; target sebenarnya adalah **PHP native** di **InfinityFree** (hosting gratis PHP + MySQL), tetap ringan untuk server. Urutan migrasi:

1. **Gabungkan duplikasi**: pindahkan CSS, JS, header, nav, dan footer bersama ke satu tempat lalu muat dengan `include`/`require` PHP; ubah halaman `.html` menjadi `.php`.
2. **Data ke server**: pindahkan array `BOOKS`, atribut `data-*`, dan salinan admin (`pp_admin_books`) ke database MySQL; render di server (`buku.php?id=...`) dengan `htmlspecialchars()` dan prepared statement.
3. **Akun sungguhan**: ganti seluruh simulasi `localStorage` dengan sesi PHP + tabel pengguna (`password_hash()`/`password_verify()`), pengecekan peran admin di server, token CSRF pada setiap form, dan validasi ulang berkas unggahan.
4. **Koleksi & preferensi**: pindahkan `pustakaPurnamaKoleksi`, `pustakaPurnamaReaderPreferences`, dan `pustakaPurnamaReaderBookmark` ke tabel per pengguna.

Jangan membangun backend/PHP di tengah tugas tampilan; migrasi dikerjakan sebagai satu tahap terpisah yang disepakati.

## Git

- Remote: `origin` → `https://github.com/qtonnnn/bacaonline.git`, branch `main`.
- Gunakan pesan commit singkat dan jelas, dalam bahasa Indonesia atau Inggris secara konsisten. Jangan commit file hasil olahan/sementara.