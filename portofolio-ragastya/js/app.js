/* =========================================================
   ADMIN CORE — Supabase client, helper, toast, modal
   ========================================================= */
window.Admin = (function () {
    const cfg = window.PORTO_CONFIG || {};
    const sb = cfg.isConfigured
        ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
            auth: { persistSession: true, autoRefreshToken: true }
        })
        : null;

    const state = { user: null, views: {}, currentView: null };

    // ---------- Helpers ----------
    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function icons() {
        if (window.lucide) window.lucide.createIcons();
    }

    function $(sel, root = document) { return root.querySelector(sel); }

    function fmtDuration(sec) {
        sec = Math.round(sec || 0);
        if (sec < 60) return `${sec}d`;
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        if (m < 60) return `${m}m ${s}d`;
        return `${Math.floor(m / 60)}j ${m % 60}m`;
    }

    function fmtDate(iso, withTime = true) {
        if (!iso) return '-';
        const d = new Date(iso);
        return d.toLocaleString('id-ID', withTime
            ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
            : { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function timeAgo(iso) {
        const diff = (Date.now() - new Date(iso).getTime()) / 1000;
        if (diff < 10) return 'baru saja';
        if (diff < 60) return `${Math.floor(diff)} detik lalu`;
        if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
        return `${Math.floor(diff / 86400)} hari lalu`;
    }

    function flag(code) {
        if (!code || code.length !== 2) return '🌐';
        return String.fromCodePoint(...code.toUpperCase().split('').map(c => 127397 + c.charCodeAt(0)));
    }

    function location(s) {
        if (!s) return '-';
        const parts = [s.city, s.country].filter(Boolean);
        return parts.length ? `${flag(s.country_code)} ${parts.join(', ')}` : `🌐 ${s.timezone || 'Tidak diketahui'}`;
    }

    function source(s) {
        if (!s) return 'Langsung';
        if (s.utm_source) return `ref: ${s.utm_source}`;
        if (s.referrer_domain) return s.referrer_domain;
        return 'Langsung / tidak diketahui';
    }

    function shortId(id) { return id ? String(id).slice(0, 6) : '------'; }

    // ---------- Toast ----------
    function toast(msg, type = 'success') {
        const box = document.getElementById('toast-container');
        const el = document.createElement('div');
        const color = type === 'error' ? 'border-rose-500/50 text-rose-200' : type === 'info' ? 'border-cyan-500/50 text-cyan-200' : 'border-emerald-500/50 text-emerald-200';
        el.className = `pointer-events-auto card px-4 py-3 text-sm font-mono ${color} shadow-xl`;
        el.style.transition = 'all .3s';
        el.textContent = msg;
        box.appendChild(el);
        setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; }, 3200);
        setTimeout(() => el.remove(), 3600);
    }

    // ---------- Modal ----------
    function openModal(title, html) {
        $('#modal-title').textContent = title;
        const body = $('#modal-body');
        if (typeof html === 'string') body.innerHTML = html;
        else { body.innerHTML = ''; body.appendChild(html); }
        const m = $('#modal');
        m.classList.remove('hidden');
        m.classList.add('flex');
        icons();
        return body;
    }
    function closeModal() {
        const m = $('#modal');
        m.classList.add('hidden');
        m.classList.remove('flex');
    }

    // ---------- Data ----------
    // Supabase membatasi 1000 baris per request → ambil bertahap
    async function fetchAll(buildQuery, max = 20000) {
        const page = 1000;
        let from = 0;
        let rows = [];
        while (from < max) {
            const { data, error } = await buildQuery().range(from, from + page - 1);
            if (error) throw error;
            rows = rows.concat(data || []);
            if (!data || data.length < page) break;
            from += page;
        }
        return rows;
    }

    function downloadFile(filename, content, mime = 'text/csv;charset=utf-8') {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function toCSV(rows) {
        if (!rows.length) return '';
        const cols = Object.keys(rows[0]);
        const cell = v => {
            if (v == null) return '';
            const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
            return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        return '\uFEFF' + [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n');
    }

    // ---------- Deskripsi event untuk manusia ----------
    const SECTION_NAMES = { hero: 'Hero / Profil', about: 'About & Skill', projects: 'Proyek', experience: 'Pengalaman', contact: 'Kontak', 'footer-text': 'Footer (paling bawah)' };

    const EVENT_META = {
        session_start:   { icon: 'user-plus',            color: '#34d399', name: 'Pengunjung baru', text: () => 'mulai mengunjungi porto' },
        page_view:       { icon: 'eye',                  color: '#94a3b8', name: 'Membuka halaman', text: e => `membuka halaman ${e.data && e.data.path ? esc(e.data.path) : ''}` },
        section_view:    { icon: 'scroll-text',          color: '#67e8f9', name: 'Melihat section', text: e => `melihat section <b>${esc(SECTION_NAMES[e.label] || e.label)}</b>` },
        project_open:    { icon: 'layers',               color: '#34d399', name: 'Membuka proyek', text: e => `membuka proyek <b>${esc(e.label)}</b>` },
        link_click:      { icon: 'mouse-pointer-click',  color: '#fbbf24', name: 'Klik link', text: e => `klik link <b>${esc(e.label)}</b>${e.data && e.data.project ? ` di proyek ${esc(e.data.project)}` : ''} <span class="text-slate-500">${esc(e.data && e.data.url ? e.data.url : '')}</span>` },
        cv_download:     { icon: 'download',             color: '#f472b6', name: 'Download CV', text: e => `klik <b>Download CV</b>${e.data && e.data.available === false ? ' <span class="text-amber-400">(CV belum diunggah!)</span>' : ''}` },
        email_copy:      { icon: 'copy',                 color: '#a78bfa', name: 'Salin email', text: () => 'menyalin alamat email Anda' },
        contact_submit:  { icon: 'send',                 color: '#f472b6', name: 'Kirim pesan', text: e => `mengirim pesan sebagai <b>${esc(e.label)}</b>` },
        filter_click:    { icon: 'filter',               color: '#94a3b8', name: 'Filter proyek', text: e => `memfilter proyek: <b>${esc(e.label)}</b>` },
        command_palette: { icon: 'command',              color: '#94a3b8', name: 'Buka Ctrl+K', text: () => 'membuka command palette (Ctrl+K)' },
        command_run:     { icon: 'terminal',             color: '#94a3b8', name: 'Jalankan perintah', text: e => `menjalankan perintah <b>${esc(e.label)}</b>` }
    };

    function eventMeta(type) {
        return EVENT_META[type] || { icon: 'activity', color: '#94a3b8', name: type, text: e => `${esc(e.type)} ${esc(e.label || '')}` };
    }

    return {
        sb, cfg, state, esc, icons, $, fmtDuration, fmtDate, timeAgo, flag, location, source, shortId,
        toast, openModal, closeModal, fetchAll, downloadFile, toCSV, eventMeta, SECTION_NAMES, EVENT_META
    };
})();

