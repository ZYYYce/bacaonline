// Skrip bersama Pustaka Purnama (halaman publik)
(function () {
    function createBookSlug(title) {
        return String(title || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    window.PustakaPurnama = {
        createBookSlug: createBookSlug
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

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeaderSession);
    } else {
        initHeaderSession();
    }
})();
