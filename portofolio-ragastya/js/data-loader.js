/* =========================================================
   DATA LOADER — mengambil konten porto terbaru dari Supabase
   =========================================================
   Urutan prioritas data:
   1. Mode pratinjau dari panel admin  (index.html?preview=1)
   2. Konten yang dipublikasikan di Supabase (tabel site_content)
   3. Fallback: data/portfolio-data.js (jika Supabase belum diatur / offline)

   Menghasilkan `window.PORTFOLIO_READY` (Promise) yang ditunggu oleh js/app.js
   sebelum merender halaman.
   ========================================================= */

(function () {
    const CACHE_KEY = 'porto_content_cache_v1';
    const PREVIEW_KEY = 'porto_preview_draft';
    const cfg = window.PORTO_CONFIG || {};

    function applyContent(content) {
        if (!content || typeof content !== 'object' || Object.keys(content).length === 0) return false;
        Object.keys(content).forEach(key => {
            PORTFOLIO_DATA[key] = content[key];
        });
        return true;
    }

    function withTimeout(promise, ms) {
        return Promise.race([
            promise,
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
        ]);
    }

    const params = new URLSearchParams(window.location.search);
    window.PORTO_IS_PREVIEW = params.get('preview') === '1';

    window.PORTFOLIO_READY = (async () => {
        // 1. Mode pratinjau draft dari panel admin
        if (window.PORTO_IS_PREVIEW) {
            try {
                const draft = JSON.parse(localStorage.getItem(PREVIEW_KEY) || 'null');
                if (applyContent(draft)) return 'preview';
            } catch { /* abaikan */ }
        }

        if (!cfg.isConfigured) return 'local';

        // Terapkan cache terakhir dulu (menghindari "kedip" konten lama)
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
            if (cached) applyContent(cached);
        } catch { /* abaikan */ }

        // 2. Ambil konten terbaru dari Supabase
        const request = fetch(`${cfg.supabaseUrl}/rest/v1/site_content?id=eq.1&select=data`, {
            headers: {
                apikey: cfg.supabaseAnonKey,
                Authorization: `Bearer ${cfg.supabaseAnonKey}`
            }
        }).then(res => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))));

        try {
            const rows = await withTimeout(request, 3500);
            const content = rows && rows[0] && rows[0].data;
            if (applyContent(content)) {
                localStorage.setItem(CACHE_KEY, JSON.stringify(content));
                return 'cloud';
            }
            return 'local';
        } catch (err) {
            console.warn('[porto] Gagal memuat konten dari Supabase, memakai data lokal/cache.', err);
            // Tetap perbarui cache jika request selesai belakangan
            request.then(rows => {
                const content = rows && rows[0] && rows[0].data;
                if (content) localStorage.setItem(CACHE_KEY, JSON.stringify(content));
            }).catch(() => {});
            return 'cache';
        }
    })();
})();

