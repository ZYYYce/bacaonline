# Pustaka Purnama

Situs baca buku online berbahasa Indonesia dengan tampilan bernuansa kertas dan tipografi serif.

## Status

Prototipe front-end statis dengan HTML, CSS, dan JavaScript vanilla. Target pengembangan berikutnya adalah PHP native di InfinityFree. Belum ada backend atau database.

## Menjalankan

Jalankan server statis dari folder proyek:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000`.

## Struktur ringkas

- Halaman publik dan `404.html` berada di root.
- `style.css` dan `app.js` dipakai bersama oleh halaman publik.
- `reader.html` memiliki gaya inline; `admin/` berisi halaman admin simulasi dengan CSS dan JavaScript inline.
- `tests/` berisi uji regresi berbasis Node.js.

## Panduan kerja

Baca [AGENTS.md](./AGENTS.md) sebelum mengubah proyek. Dokumen itu memuat struktur, alur simulasi, konvensi, dan arahan deploy.
