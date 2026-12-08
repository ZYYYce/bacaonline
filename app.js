// Skrip bersama Pustaka Purnama (halaman publik)
(function () {
    const COLLECTION_STORAGE_KEY = 'pustakaPurnamaKoleksi';
    const VALID_COLLECTION_STATUSES = ['sedang', 'selesai', 'ingin'];

    function createBookSlug(title) {
        return String(title || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function hasReadableChapters(bookId) {
        return bookId === 'contoh-buku';
    }

    function syncReadButton(button, bookId, actionLabel) {
        if (!button) return false;

        const isReadable = hasReadableChapters(bookId);
        button.disabled = !isReadable;

        const icon = document.createElement('i');
        icon.className = 'fas fa-book-reader';
        icon.setAttribute('aria-hidden', 'true');
        button.replaceChildren(
            icon,
            document.createTextNode(' ' + (isReadable ? actionLabel : 'Isi bab belum tersedia'))
        );
        return isReadable;
    }

    function getBookId(item) {
        return typeof item === 'string' ? item : item && item.id;
    }

    function readStoredCollection() {
        try {
            const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
            const books = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(books)) throw new Error('Format koleksi tidak valid');
            return { books: books, error: null };
        } catch (error) {
            return { books: [], error: error };
        }
    }

    function isBookSaved(bookId) {
        const result = readStoredCollection();
        if (result.error) return null;
        return result.books.some(function (item) {
            return getBookId(item) === bookId;
        });
    }

    function toggleCollection(book) {
        const result = readStoredCollection();
        if (result.error) return null;

        const isSaved = result.books.some(function (item) {
            return getBookId(item) === book.id;
        });
        const status = VALID_COLLECTION_STATUSES.includes(book.collectionStatus)
            ? book.collectionStatus
            : 'ingin';
        const updated = isSaved
            ? result.books.filter(function (item) { return getBookId(item) !== book.id; })
            : result.books.concat(Object.assign({}, book, { collectionStatus: status }));

        try {
            localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(updated));
            return !isSaved;
        } catch (error) {
            return null;
        }
    }

    function mergeCollectionProgress(book, currentProgress) {
        const previousProgress = Number(typeof book === 'string' ? 0 : book.progress);
        const savedProgress = Number.isFinite(previousProgress)
            ? Math.min(100, Math.max(0, previousProgress))
            : 0;
        const progress = Math.max(savedProgress, currentProgress);
        let collectionStatus = typeof book === 'string' || !VALID_COLLECTION_STATUSES.includes(book.collectionStatus)
            ? 'ingin'
            : book.collectionStatus;
        if (progress >= 100) {
            collectionStatus = 'selesai';
        } else if (progress > 0) {
            collectionStatus = 'sedang';
        }
        return { progress: progress, collectionStatus: collectionStatus };
    }

    function readerFontSizeFromPreferences(saved) {
        if (saved && Number.isInteger(saved.sizePx) && saved.sizePx >= 16 && saved.sizePx <= 28) {
            return saved.sizePx;
        }
        if (saved && Number.isInteger(saved.sizeIndex) && saved.sizeIndex >= 0 && saved.sizeIndex <= 4) {
            return 18 + saved.sizeIndex;
        }
        return 20;
    }

    function adjustReaderFontSize(sizePx, direction) {
        const step = direction < 0 ? -2 : direction > 0 ? 2 : 0;
        const currentSize = Number.isInteger(sizePx) ? sizePx : 20;
        return Math.max(16, Math.min(28, currentSize + step));
    }

    function createBookFromCover(cover) {
        const coverClass = Array.from(cover.classList).find(function (name) {
            return /^cover-\d+$/.test(name);
        }) || 'cover-1';
        const book = {
            id: cover.dataset.id || createBookSlug(cover.dataset.title),
            title: cover.dataset.title,
            author: cover.dataset.author,
            year: cover.dataset.year,
            rating: cover.dataset.rating,
            synopsis: cover.dataset.synopsis,
            genre: cover.dataset.genre,
            pages: cover.dataset.pages,
            quote: cover.dataset.quote,
            quoteType: cover.dataset.quoteType || '',
            coverClass: coverClass,
            icon: cover.querySelector('i').className
        };
        if (cover.dataset.collectionStatus) {
            book.collectionStatus = cover.dataset.collectionStatus;
        }
        return book;
    }

    function syncCollectionButton(button, isSaved, addLabel, removeLabel) {
        if (!button) return;
        button.replaceChildren();
        button.classList.toggle('in-collection', isSaved);
        const icon = document.createElement('i');
        icon.className = isSaved ? 'fas fa-check' : 'far fa-bookmark';
        icon.setAttribute('aria-hidden', 'true');
        const label = isSaved
            ? (removeLabel || ' Hapus dari Koleksi')
            : (addLabel || ' Ke Koleksi');
        button.append(icon, document.createTextNode(label));
        button.setAttribute('aria-pressed', String(isSaved));
    }

    window.PustakaPurnama = {
        createBookSlug: createBookSlug,
        hasReadableChapters: hasReadableChapters,
        syncReadButton: syncReadButton,
        readStoredCollection: readStoredCollection,
        isBookSaved: isBookSaved,
        toggleCollection: toggleCollection,
        mergeCollectionProgress: mergeCollectionProgress,
        readerFontSizeFromPreferences: readerFontSizeFromPreferences,
        adjustReaderFontSize: adjustReaderFontSize,
        createBookFromCover: createBookFromCover,
        syncCollectionButton: syncCollectionButton
    };

    // Status masuk hanya simulasi di browser; autentikasi sungguhan nanti dibuat
    // di sisi server dengan PHP (password_hash + sesi PHP).
    function initHeaderSession() {
        var tautan = document.getElementById('profilLink');
        if (!tautan) return;

        var sesi = null;
        try {
            var mentah = localStorage.getItem('pp_session');
            sesi = mentah ? JSON.parse(mentah) : null;
        } catch (err) {
            sesi = null; // penyimpanan gagal: anggap belum masuk
        }
        if (!sesi || typeof sesi.name !== 'string' || !sesi.name.trim()) return;

        var nama = sesi.name.trim();
        var tampil = nama.length > 16 ? nama.slice(0, 15) + '…' : nama;

        tautan.textContent = '';
        var label = document.createElement('span');
        label.className = 'akun-nama';
        label.textContent = tampil;
        tautan.appendChild(label);
        tautan.href = 'koleksi.html';
        tautan.setAttribute('aria-label', 'Akun ' + nama);

        var keluar = document.createElement('button');
        keluar.type = 'button';
        keluar.className = 'btn-keluar';
        keluar.textContent = 'Keluar';
        keluar.addEventListener('click', function () {
            try {
                localStorage.removeItem('pp_session');
            } catch (err) {}
            window.location.href = 'index.html';
        });
        tautan.parentNode.appendChild(keluar);
    }

    function initActiveNav() {
        if (!window.matchMedia('(max-width: 768px)').matches) return;

        var nav = document.querySelector('.nav-links');
        var activeLink = nav && nav.querySelector('a.active');
        if (!activeLink) return;

        var navRect = nav.getBoundingClientRect();
        var activeRect = activeLink.getBoundingClientRect();
        var centeredOffset = nav.scrollLeft + activeRect.left - navRect.left -
            (nav.clientWidth - activeRect.width) / 2;
        nav.scrollLeft = Math.max(0, Math.min(centeredOffset, nav.scrollWidth - nav.clientWidth));
    }

    function init() {
        initHeaderSession();
        initActiveNav();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
