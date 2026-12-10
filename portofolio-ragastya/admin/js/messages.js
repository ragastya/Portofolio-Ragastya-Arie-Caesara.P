/* =========================================================
   MESSAGES — pesan dari form kontak
   ========================================================= */
(function () {
    const { sb, esc, $, icons, fmtDate } = Admin;

    async function refreshUnread() {
        const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false);
        const badge = $('#unread-badge');
        badge.textContent = count || 0;
        badge.classList.toggle('hidden', !count);
    }

    async function load() {
        const list = $('#messages-list');
        list.innerHTML = '<div class="empty">Memuat...</div>';
        const { data, error } = await sb.from('messages').select('*').order('created_at', { ascending: false }).limit(500);
        if (error) { list.innerHTML = `<div class="empty text-rose-400">${esc(error.message)}</div>`; return; }
        if (!data.length) { list.innerHTML = '<div class="card p-8 empty">Belum ada pesan masuk.</div>'; return; }

        list.innerHTML = data.map(m => {
            const subject = encodeURIComponent('Re: Pesan dari portofolio');
            const bodyTxt = encodeURIComponent(`Halo ${m.name},\n\nTerima kasih sudah menghubungi saya.\n\n\n---\n> ${m.message.split('\n').join('\n> ')}`);
            return `<div class="card p-5 ${m.is_read ? 'opacity-70' : 'border-emerald-500/40'}" data-id="${m.id}">
                <div class="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div class="font-bold text-slate-100 flex items-center gap-2">${m.is_read ? '' : '<span class="chip green">baru</span>'} ${esc(m.name)}</div>
                        <a href="mailto:${esc(m.email)}" class="text-xs font-mono text-cyan-400 hover:underline">${esc(m.email)}</a>
                        <span class="text-xs font-mono text-slate-500"> · ${fmtDate(m.created_at)}</span>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <a class="icon-btn" title="Balas via email" href="mailto:${esc(m.email)}?subject=${subject}&body=${bodyTxt}"><i data-lucide="reply"></i></a>
                        ${m.session_id ? `<button class="icon-btn" title="Lihat jejak pengunjung" data-open-session="${esc(m.session_id)}"><i data-lucide="footprints"></i></button>` : ''}
                        <button class="icon-btn" title="${m.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}" data-act="toggle"><i data-lucide="${m.is_read ? 'mail' : 'mail-open'}"></i></button>
                        <button class="icon-btn danger" title="Hapus" data-act="delete"><i data-lucide="trash-2"></i></button>
                    </div>
                </div>
                <p class="mt-3 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">${esc(m.message)}</p>
            </div>`;
        }).join('');
        icons();

        list.querySelectorAll('[data-act]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const card = btn.closest('[data-id]');
                const id = card.dataset.id;
                const msg = data.find(x => String(x.id) === id);
                if (btn.dataset.act === 'delete') {
                    if (!confirm('Hapus pesan ini?')) return;
                    const { error: e } = await sb.from('messages').delete().eq('id', id);
                    if (e) return Admin.toast(e.message, 'error');
                } else {
                    const { error: e } = await sb.from('messages').update({ is_read: !msg.is_read }).eq('id', id);
                    if (e) return Admin.toast(e.message, 'error');
                }
                load();
                refreshUnread();
            });
        });
    }

    Admin.refreshUnread = refreshUnread;
    Admin.state.views.messages = { init() {}, show: load };
})();

