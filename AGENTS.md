# AGENTS.md

Panduan untuk AI coding agent (Claude Code, Codex, Cursor, dll.) yang bekerja di repo ini. Baca sebelum mengubah apa pun.

## Ringkasan proyek

**Pustaka Purnama** (repo: `bacaonline`) adalah situs baca buku online berbahasa Indonesia dengan tampilan yang tenang dan elegan (nuansa kertas krem, tipografi serif).

Status saat ini: **prototipe front-end statis**. Tidak ada backend, database, autentikasi, build step, maupun package manager. Semua data buku (judul, penulis, rating, sinopsis, kutipan) ditulis langsung di HTML. Tombol seperti "Mulai Baca", "Ke Koleksi", pencarian, dan tab di halaman Koleksi masih berupa UI saja dan belum terhubung ke logika apa pun. Status masuk sudah ada, tetapi hanya **simulasi di browser** untuk mematangkan tampilan dan alur — lihat bagian *Alur akun*.

Catatan dari `README.md`: pemilik repo masih mempertimbangkan arah teknologi berikutnya (PHP, React, atau opsi lain) dengan syarat **ringan untuk server**. Jangan memilih atau memperkenalkan framework/stack baru tanpa persetujuan eksplisit dari pemilik repo.

## Struktur repo

```
bacaonline/
├── index.html     # Beranda: hero + pencarian, Kategori pilihan, Rekomendasi untukmu, modal detail buku
├── jelajah.html   # Jelajah: katalog buku, Pilihan Editor, modal detail buku
├── buku.html      # Detail buku: halaman mandiri via parameter ?id=<slug>, sinopsis, kutipan, bab contoh
├── koleksi.html   # Koleksi saya: tiga keadaan tampilan (belum masuk / kosong / berisi) + tab + modal detail buku
├── reader.html    # Pembaca buku: contoh satu bab, pengaturan tampilan, daftar bab, dan progres membaca
├── bisnis.html    # Keanggotaan: paket harga (bulanan, per buku, seikhlasnya)
├── tentang.html   # Tentang: "Di Balik Setiap Halaman" (visi, nilai, tim)
├── masuk.html     # Masuk: formulir masuk (simulasi) + keadaan "sudah masuk"
├── daftar.html    # Daftar: formulir buat akun (simulasi) + indikator kekuatan kata sandi
├── admin/
│   ├── masuk.html      # Masuk admin (simulasi browser)
│   ├── index.html      # Dasbor ringkas admin
│   ├── buku.html       # Daftar, pencarian, filter, dan pengelolaan buku
│   └── buku-form.html  # Formulir tambah dan ubah buku
└── README.md
```

Sembilan halaman situs publik berdiri sendiri di root. Folder `admin/` berisi empat halaman mockup admin agar nanti dapat dilindungi di sisi server. Tidak ada folder `css/`, `js/`, atau `assets/`.

## Menjalankan dan memeriksa

Tidak ada langkah install atau build.

- Cara tercepat: buka `index.html` di browser.
- Disarankan memakai server statis agar perilaku mirip produksi:
  `python3 -m http.server 8000` lalu buka `http://localhost:8000`.
- Untuk memeriksa alur akun (simulasi): daftar di `daftar.html` → tiba di `koleksi.html` dan nama muncul di header → klik "Keluar" → kembali ke beranda. Untuk melihat keadaan koleksi kosong: `koleksi.html?kosong=1` setelah masuk.
- Tidak ada test suite, linter, atau formatter yang dikonfigurasi. Verifikasi perubahan secara manual di browser: cek semua halaman, navigasi antarhalaman, modal buku, alur akun, dan tampilan mobile (breakpoint di bawah).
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

### 1. CSS dan JS ditulis inline per halaman
Setiap halaman membawa blok `<style>` sendiri, dan CSS dasar (reset, header, footer, grid) **diduplikasi** di kelima file. Konsekuensinya:

- Mengubah gaya bersama (mis. warna header, footer, lebar `.wrapper`) harus dilakukan di **semua halaman** yang relevan, atau Anda menyisakan inkonsistensi.
- Jika diminta merapikan, solusi yang tepat adalah mengekstrak ke satu `style.css` dan satu `app.js` bersama lalu mengganti blok inline di semua halaman. Lakukan hanya jika diminta, dan sebagai satu perubahan terpisah.

### 2. Navigasi diduplikasi manual
Link nav (`Beranda`, `Jelajah`, `Koleksi`, `Bisnis`, `Tentang`) ditulis ulang di tiap halaman. Halaman aktif ditandai dengan `class="active"` pada link-nya. Saat menambah atau mengganti nama halaman, perbarui nav dan footer di semua file, dan pastikan `active` hanya ada di halaman yang sesuai.

### 2b. Judul halaman
Format `<title>`: `Nama Halaman · Pustaka Purnama` (contoh: `Jelajah · Pustaka Purnama`). Beranda memakai `Pustaka Purnama · Baca Online Elegan`.

### 3. Modal detail buku (index, jelajah, koleksi)
Data buku disimpan sebagai atribut `data-*` pada elemen sampul, dan satu modal `#bookModal` per halaman diisi lewat JavaScript saat sampul diklik.

Atribut yang dibaca script: `data-title`, `data-author`, `data-year`, `data-rating`, `data-synopsis`, `data-genre`, `data-pages`, `data-quote`. Ikon sampul diambil dari elemen `<i>` di dalam sampul.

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
- Array `BOOKS` berisi data sementara seluruh buku dari `index.html`, `jelajah.html`, dan `koleksi.html` (`id`, `title`, `author`, `year`, `rating`, `genre`, `pages`, `synopsis`, `quote`, `coverClass`, `icon`). Nantinya array ini akan diganti query database saat pindah ke PHP (`buku.php?id=...`).
- Aturan pembuatan slug `id`: judul diubah menjadi huruf kecil (`toLowerCase()`), spasi di awal/akhir dipangkas (`trim()`), rangkaian karakter selain huruf/angka (`[^a-z0-9]+`) diganti menjadi satu tanda hubung (`-`), lalu tanda hubung di awal dan akhir dihapus. Fungsi slug yang sama dipakai di modal (`index.html`, `jelajah.html`, `koleksi.html`) untuk mengarahkan tombol "Lihat detail" ke `buku.html?id=<slug>`.

### 6. Alur akun — hanya simulasi, tanpa autentikasi sungguhan
Tahap ini memutuskan tampilan dan alur sebelum proyek pindah ke PHP native. **Tidak ada autentikasi sungguhan.** Perilakunya:

- **Kunci sesi:** satu kunci `localStorage` bernama **`pp_session`**, isinya hanya `{ name, email }`. Semua akses storage dibungkus `try/catch`; bila storage gagal, halaman dianggap belum masuk dan tetap berfungsi.
- **Jangan pernah menyimpan kata sandi** di `localStorage`, `sessionStorage`, cookie, atau tempat lain — bahkan untuk demo. Kata sandi hanya dibaca saat validasi lalu dibuang. Nanti di PHP: hash dengan `password_hash()` dan sesi dengan `session_start()`.
- **Validasi formulir** (`masuk.html`, `daftar.html`) hanya untuk pengalaman pengguna: pesan galat berbahasa Indonesia di bawah tiap field, terhubung `aria-describedby`, dan fokus pindah ke field pertama yang salah. Tidak ada `alert()`/`confirm()`/`prompt()`; pesan status memakai area `aria-live`.
- **`masuk.html?next=`** menentukan tujuan setelah masuk. Yang diterima hanya nama file `.html` relatif dari daftar halaman repo beserta query-nya (mis. `buku.html?id=laut-bercerita`, `koleksi.html?kosong=1`). URL absolut, nilai yang diawali `//`, `javascript:`, atau halaman di luar daftar diabaikan dan `koleksi.html` dipakai — ini mencegah open redirect. Bila pengguna sudah masuk, `masuk.html` menampilkan keadaan "Kamu sudah masuk sebagai …" (tombol Ke Koleksi + Keluar), bukan formulir.
- **`daftar.html`** menyimpan sesi yang sama lalu mengarahkan ke `koleksi.html` setelah pesan sukses singkat.
- **Ikon profil di header** (ada di `index`, `jelajah`, `koleksi`, `bisnis`, `tentang`, `buku`, `masuk`, `daftar`; `reader.html` tidak punya ikon profil) mengarah ke `masuk.html`. Satu cuplikan script identik disalin di tiap halaman: bila ada sesi, ikon berganti jadi nama (dipotong dengan `…` bila panjang) plus tombol "Keluar" yang menghapus `pp_session` lalu kembali ke `index.html`. Komentar di kode menandai bahwa duplikasi ini hilang saat header menjadi file `include` di PHP. Teks nama dimasukkan dengan `textContent`, bukan `innerHTML`.
- **Tiga keadaan `koleksi.html`:**
  1. **Belum masuk** → seluruh isi koleksi diganti panel ajakan ("Masuk untuk melihat koleksimu", tombol Masuk/Daftar); tab dan grid disembunyikan.
  2. **Sudah masuk, koleksi kosong** → tab tetap tampil, isi tiap tab jadi state kosong (ikon + pesan khas tab + tombol "Jelajahi buku" ke `jelajah.html`), statistik dan lencana tab jadi `0`.
  3. **Sudah masuk, ada isi** → tampilan lama, tidak berubah.
  - `?kosong=1` (mis. `koleksi.html?kosong=1`) memunculkan keadaan 2 untuk keperluan prototipe. **Ini hanya alat demo** dan akan diganti dengan hasil query database.
  - Keadaan 2 juga muncul bila kunci `pustakaPurnamaKoleksi` (dipakai tombol "Tambah ke Koleksi" di `buku.html`) sudah pernah ada tetapi berisi array kosong. Bila kunci itu belum pernah ada, tampilan lama tetap dipakai.
  - Tab masih berfungsi secara visual seperti sebelumnya; pada keadaan 2 pesan kosongnya ikut mengikuti tab yang aktif.

### 7. Panel admin (`admin/`) — simulasi browser saja

- Hanya peran **admin** yang dapat menambah dan mengelola buku. Tidak ada peran penulis atau alur persetujuan.
- **Kunci sesi simulasi:** `localStorage` `pp_admin`, hanya berisi `{ name, role: "admin" }`. Jangan menyimpan kata sandi di storage mana pun.
- **Salinan data buku admin:** `localStorage` `pp_admin_books`, di-seed dari array `BOOKS` di `buku.html`. Data admin tidak mengubah halaman publik. Setiap buku memiliki `status` (`draf`/`terbit`), `akses` (`gratis`/`anggota`), dan `bab` berupa array `{ judul, isi }`. Rating hanya baca-saja karena nantinya berasal dari ulasan.
- Semua akses storage simulasi dibungkus `try/catch`. Pemeriksaan akses di JavaScript tidak memberi keamanan.
- Pada versi PHP, penjagaan wajib dilakukan di sisi server: sesi PHP, pemeriksaan peran di setiap halaman admin, kata sandi dengan `password_hash`, dan token CSRF pada setiap form. Berkas unggahan juga harus divalidasi ulang di server.

## Masalah yang sudah diketahui

Ini kondisi nyata kode saat ini. Jangan "memperbaiki" secara diam-diam saat mengerjakan tugas lain; sebutkan di ringkasan, atau perbaiki hanya jika diminta.

1. **`koleksi.html`: modal tidak berfungsi.** Script modal ada, tetapi elemen `.card-cover` tidak punya atribut `data-title` dan kawan-kawannya, sehingga klik menampilkan nilai `undefined`.
2. **Karakter tutup modal rusak.** Tombol `.modal-close` berisi `&amp;#215;` (ter-escape dua kali), jadi yang tampil literal `&#215;` dan bukan tanda ×. Seharusnya `&#215;` atau `×`.
3. **`bisnis.html`: link "Bisnis" di nav memakai `href="#"`**, bukan `bisnis.html`. Halaman lain sudah memakai `bisnis.html`.
4. **Banyak link placeholder `href="#"`** (ikon pencarian/favorit/profil di header, "Lihat semua", dan footer: Privasi, Bantuan, Kontak, sosial media). Bukan bug yang harus dibereskan sekaligus, tetapi jangan dianggap sebagai tujuan yang valid.
5. **Tab di `koleksi.html`** hanya mengganti kelas `active` secara visual. Konten grid tidak berubah (ada komentar "untuk demo" di kodenya).
6. **Tombol "Mulai Baca" dan "Ke Koleksi"** di modal belum punya handler. Belum ada pembaca buku sungguhan.
7. **Aksesibilitas dan metadata belum lengkap.** Tidak ada `<meta name="description">` maupun favicon. `aria-label` pada ikon header hanya ada di `index.html` dan `jelajah.html`; `koleksi.html`, `bisnis.html`, dan `tentang.html` tidak punya. Sampul buku berupa ikon yang bisa diklik tanpa peran/label untuk pembaca layar atau keyboard.
8. Keamanan: script modal memasukkan nilai `data-*` lewat `innerHTML` pada beberapa field (`year`, `rating`, `pages`). Nilainya saat ini hardcoded dan aman. Jika data kelak berasal dari sumber eksternal/pengguna, ganti dengan `textContent` atau sanitasi.
9. **Scroll horizontal di 375px pada halaman lama.** `index.html`, `jelajah.html`, `koleksi.html`, `bisnis.html`, dan `tentang.html` melebar 26–114px di lebar 375px: `.nav-links` (jelajah, koleksi, bisnis, tentang), `.greeting`/`.search-compact` (index), `.logo-area` (jelajah), dan `.contact-text` (tentang) tidak mengecil di breakpoint terkecil. Angkanya identik dengan versi HEAD sebelum perubahan alur akun — murni bug lama, bukan dari header baru (dipastikan dengan mengukur file `git show HEAD:...`). `masuk.html`, `daftar.html`, dan `buku.html` aman (0px), serta semua halaman aman di 768px dan desktop. Jangan kaitkan dengan alur akun saat memperbaikinya.

## Aturan kerja untuk agent

**Lakukan**
- Pertahankan tampilan, palet warna, dan nuansa bahasa yang sudah ada. Perubahan visual sebaiknya halus dan konsisten dengan halaman lain.
- Jaga konsistensi lintas halaman (header, nav, footer, judul, breakpoint).
- Pakai HTML semantik dan perhatikan aksesibilitas pada kode baru (label, `alt`, fokus keyboard).
- Buat perubahan kecil dan terfokus; satu tujuan per perubahan.
- Setelah mengubah, cek manual minimal: halaman yang diubah dan halaman yang berbagi komponen dengannya.

**Jangan**
- Menambah dependency, build tool, atau framework (React, Tailwind, npm, dll.) tanpa diminta. Pilihan stack belum diputuskan pemilik repo, dan prioritasnya adalah ringan untuk server.
- Menambah library CDN baru tanpa alasan kuat. Ketergantungan eksternal yang ada saat ini hanya Google Fonts dan Font Awesome.
- Mengubah line ending (CRLF) atau memformat ulang seluruh file; itu menyulitkan review.
- Menghapus atau mengganti data buku yang ada, atau mengarang data/fakta buku yang menyesatkan. Jika menambah contoh buku, tandai jelas bahwa itu data contoh.
- Menulis ulang UI ke bahasa lain atau mencampur bahasa Inggris ke teks antarmuka.
- Menambahkan fitur backend (login, pembayaran, database) tanpa diskusi arsitektur terlebih dahulu.

## Arah pengembangan (jika diminta)

Karena tujuan utamanya adalah ringan di server, urutan yang masuk akal bila proyek ini dikembangkan:

1. Ekstrak CSS/JS bersama ke file eksternal agar tidak duplikat.
2. Pindahkan data buku dari atribut `data-*` ke satu sumber data (mis. `books.json`) dan render lewat JavaScript vanilla.
3. Baru setelah itu timbang PHP (hosting murah, server-rendered) atau SPA ringan jika memang butuh interaktivitas, dengan keputusan bersama pemilik repo.

## Git

- Remote: `origin` → `https://github.com/qtonnnn/bacaonline.git`, branch `main`.
- Gunakan pesan commit singkat dan jelas, dalam bahasa Indonesia atau Inggris secara konsisten. Jangan commit file hasil olahan/sementara.