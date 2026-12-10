/* =========================================================
   SHARE (link pelacak per platform) & SETTINGS
   ========================================================= */
(function () {
    const { sb, esc, $, icons } = Admin;

    // ---------------- SHARE ----------------
    const PRESETS = [
        ['linkedin', 'LinkedIn (profil / post)', 'linkedin'],
        ['instagram', 'Bio Instagram', 'instagram'],
        ['whatsapp', 'WhatsApp / status', 'message-circle'],
        ['cv', 'Link di dalam CV (PDF)', 'file-text'],
        ['github', 'Profil GitHub', 'github'],
        ['lamaran', 'Email lamaran kerja', 'briefcase'],
        ['tiktok', 'Bio TikTok', 'music'],
        ['qr', 'QR code (kartu nama / cetak)', 'qr-code']
    ];

    function defaultBase() {
        const saved = localStorage.getItem('porto_share_base');
        if (saved) return saved;
        return new URL('../', window.location.href).href;
    }

    function buildLink(ref) {
        const base = ($('#share-base').value || defaultBase()).trim();
        try {
            const url = new URL(base);
            if (ref) url.searchParams.set('ref', ref);
            return url.toString();
        } catch {
            return `${base}${base.includes('?') ? '&' : '?'}ref=${encodeURIComponent(ref)}`;
        }
    }

    async function copyLink(ref) {
        const link = buildLink(ref);
        try { await navigator.clipboard.writeText(link); Admin.toast(`Link disalin: ${link}`); }
        catch { prompt('Salin link ini:', link); }
        $('#share-qr').src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data=${encodeURIComponent(link)}`;
        $('#share-qr-url').textContent = link;
        $('#share-qr-wrap').classList.remove('hidden');
    }

    function initShare() {
        const base = $('#share-base');
        base.value = defaultBase();
        base.addEventListener('change', () => localStorage.setItem('porto_share_base', base.value.trim()));
        $('#share-presets').innerHTML = PRESETS.map(([ref, label, icon]) => `
            <button class="btn-ghost text-xs justify-between w-full" data-ref="${ref}">
                <span class="inline-flex items-center gap-2"><i data-lucide="${icon}" class="w-4 h-4"></i>${esc(label)}</span>
                <span class="font-mono text-slate-500">?ref=${ref}</span>
            </button>`).join('');
        $('#share-presets').querySelectorAll('[data-ref]').forEach(b => b.addEventListener('click', () => copyLink(b.dataset.ref)));
        $('#share-custom-btn').addEventListener('click', () => {
            const ref = $('#share-custom').value.trim().toLowerCase().replace(/[^a-z0-9\-_]+/g, '-');
            if (!ref) return Admin.toast('Isi nama sumber dulu', 'error');
            copyLink(ref);
        });
        icons();
    }

    // ---------------- SETTINGS ----------------
    async function exportTable(table, filename, order) {
        Admin.toast('Menyiapkan file...', 'info');
        try {
            const rows = await Admin.fetchAll(() => sb.from(table).select('*').order(order, { ascending: false }));
            if (!rows.length) return Admin.toast('Tidak ada data', 'info');
            Admin.downloadFile(`${filename}-${new Date().toISOString().slice(0, 10)}.csv`, Admin.toCSV(rows));
        } catch (err) { Admin.toast(err.message, 'error'); }
    }

    function initSettings() {
        const optout = $('#optout-toggle');
        optout.checked = localStorage.getItem('porto_no_track') === '1';
        optout.addEventListener('change', () => {
            if (optout.checked) localStorage.setItem('porto_no_track', '1');
            else localStorage.removeItem('porto_no_track');
            Admin.toast(optout.checked ? 'Kunjungan dari browser ini tidak akan dihitung' : 'Kunjungan dari browser ini akan dihitung lagi', 'info');
        });

        $('#export-events').addEventListener('click', () => exportTable('events', 'aktivitas', 'created_at'));
        $('#export-messages').addEventListener('click', () => exportTable('messages', 'pesan', 'created_at'));
        $('#export-content').addEventListener('click', () => {
            const draft = Admin.getDraft && Admin.getDraft();
            if (!draft) return Admin.toast('Buka tab "Edit Porto" dulu agar konten termuat', 'info');
            Admin.downloadFile(`portfolio-content-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(draft, null, 2), 'application/json');
        });

        $('#cleanup-btn').addEventListener('click', async () => {
            const days = parseInt($('#cleanup-days').value, 10);
            const label = days ? `lebih lama dari ${days} hari` : 'SELURUHNYA';
            if (!confirm(`Hapus data kunjungan & aktivitas ${label}? Tindakan ini tidak bisa dibatalkan.`)) return;
            const cutoff = days ? new Date(Date.now() - days * 86400000) : new Date(Date.now() + 86400000);
            const { error } = await sb.from('sessions').delete().lt('started_at', cutoff.toISOString());
            if (error) return Admin.toast(error.message, 'error');
            Admin.toast('Data lama berhasil dihapus');
        });

        $('#change-pass-btn').addEventListener('click', async () => {
            const pass = prompt('Password baru (minimal 8 karakter):');
            if (!pass) return;
            if (pass.length < 8) return Admin.toast('Password minimal 8 karakter', 'error');
            const { error } = await sb.auth.updateUser({ password: pass });
            if (error) return Admin.toast(error.message, 'error');
            Admin.toast('Password berhasil diganti');
        });
    }

    Admin.state.views.share = { init: initShare, show() {} };
    Admin.state.views.settings = { init: initSettings, show() {} };
})();

