/* =========================================================
   SESSIONS — daftar kunjungan & detail jejak pengunjung
   ========================================================= */
(function () {
    const { sb, esc, $, icons, fmtDate, fmtDuration, location } = Admin;
    const PAGE = 50;
    let page = 0;
    let search = '';
    let searchTimer = null;

    function applySearch(q) {
        if (!search) return q;
        const s = search.replace(/[,()%*]/g, ' ').trim();
        if (!s) return q;
        return q.or(['city', 'country', 'browser', 'os', 'device', 'utm_source', 'referrer_domain', 'region'].map(c => `${c}.ilike.*${s}*`).join(','));
    }

    async function load() {
        const body = $('#sessions-body');
        body.innerHTML = '<tr><td colspan="8" class="empty">Memuat...</td></tr>';
        let q = sb.from('sessions').select('*, events(count)', { count: 'exact' }).order('started_at', { ascending: false });
        q = applySearch(q);
        const { data, error, count } = await q.range(page * PAGE, page * PAGE + PAGE - 1);
        if (error) { body.innerHTML = `<tr><td colspan="8" class="empty text-rose-400">${esc(error.message)}</td></tr>`; return; }
        if (!data.length) { body.innerHTML = '<tr><td colspan="8" class="empty">Belum ada kunjungan.</td></tr>'; }
        else {
            body.innerHTML = data.map(s => {
                const evCount = s.events && s.events[0] ? s.events[0].count : 0;
                return `<tr data-open-session="${esc(s.id)}">
                    <td class="font-mono text-xs">${fmtDate(s.started_at)}</td>
                    <td><span class="font-mono text-slate-100">#${esc(Admin.shortId(s.visitor_id))}</span> ${s.is_returning ? '<span class="chip cyan">kembali</span>' : '<span class="chip green">baru</span>'}</td>
                    <td>${location(s)}</td>
                    <td>${esc(s.device || '-')} · ${esc(s.browser || '-')} · ${esc(s.os || '-')}</td>
                    <td>${esc(Admin.source(s))}</td>
                    <td class="font-mono">${fmtDuration(s.duration_sec)}</td>
                    <td class="font-mono">${s.max_scroll || 0}%</td>
                    <td class="font-mono text-emerald-400">${evCount}</td>
                </tr>`;
            }).join('');
        }
        const total = count || 0;
        $('#sessions-info').textContent = total ? `Menampilkan ${page * PAGE + 1}–${Math.min(total, (page + 1) * PAGE)} dari ${total} kunjungan` : '';
        $('#sessions-prev').disabled = page === 0;
        $('#sessions-next').disabled = (page + 1) * PAGE >= total;
    }

    async function openSession(id) {
        const body = Admin.openModal('Detail Kunjungan', '<div class="empty">Memuat...</div>');
        const { data: s, error } = await sb.from('sessions').select('*').eq('id', id).maybeSingle();
        if (error || !s) { body.innerHTML = `<div class="empty text-rose-400">${esc(error ? error.message : 'Sesi tidak ditemukan')}</div>`; return; }

        const [{ data: events }, { data: others }, { data: msgs }] = await Promise.all([
            sb.from('events').select('*').eq('session_id', id).order('created_at', { ascending: true }).limit(1000),
            sb.from('sessions').select('id,started_at,duration_sec,utm_source,referrer_domain').eq('visitor_id', s.visitor_id).order('started_at', { ascending: false }).limit(50),
            sb.from('messages').select('*').eq('visitor_id', s.visitor_id).order('created_at', { ascending: false })
        ]);

        const info = [
            ['Pengunjung', `#${Admin.shortId(s.visitor_id)} ${s.is_returning ? '(pernah datang sebelumnya)' : '(kunjungan pertama)'}`],
            ['Mulai', fmtDate(s.started_at)],
            ['Terakhir aktif', fmtDate(s.last_active_at)],
            ['Durasi aktif', fmtDuration(s.duration_sec)],
            ['Scroll terdalam', `${s.max_scroll || 0}%`],
            ['Lokasi', `${location(s)}${s.region ? ' (' + s.region + ')' : ''}`],
            ['Zona waktu', s.timezone || '-'],
            ['Bahasa', s.language || '-'],
            ['Perangkat', `${s.device || '-'} · ${s.os || '-'} · ${s.browser || '-'}`],
            ['Layar', s.screen || '-'],
            ['Sumber', Admin.source(s)],
            ['Referrer lengkap', s.referrer || '-'],
            ['Halaman masuk', s.landing_path || '-'],
            ['UTM', [s.utm_medium, s.utm_campaign].filter(Boolean).join(' / ') || '-']
        ];

        const startTs = new Date(s.started_at).getTime();
        const timeline = (events || []).map(e => {
            const meta = Admin.eventMeta(e.type);
            const offset = Math.max(0, Math.round((new Date(e.created_at).getTime() - startTs) / 1000));
            return `<div class="feed-item">
                <div class="feed-icon" style="color:${meta.color}"><i data-lucide="${meta.icon}"></i></div>
                <div class="min-w-0 flex-1"><div class="text-slate-300 break-words">${meta.text(e)}</div>
                <div class="text-[11px] text-slate-500 font-mono">${new Date(e.created_at).toLocaleTimeString('id-ID')} · +${fmtDuration(offset)}</div></div>
            </div>`;
        }).join('') || '<div class="empty">Tidak ada aktivitas tercatat</div>';

        const history = (others || []).map(o => `
            <button data-open-session="${esc(o.id)}" class="w-full flex justify-between gap-3 text-xs font-mono px-3 py-2 rounded-lg ${o.id === s.id ? 'bg-emerald-500/10 text-emerald-300' : 'hover:bg-slate-800 text-slate-400'}">
                <span>${fmtDate(o.started_at)}</span><span>${esc(Admin.source(o))} · ${fmtDuration(o.duration_sec)}</span>
            </button>`).join('');

        const msgHtml = (msgs || []).map(m => `
            <div class="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-sm">
                <div class="font-semibold text-slate-100">${esc(m.name)} <span class="text-xs font-mono text-cyan-400">&lt;${esc(m.email)}&gt;</span></div>
                <p class="text-slate-400 whitespace-pre-wrap mt-1">${esc(m.message)}</p>
            </div>`).join('');

        body.innerHTML = `
            <div class="space-y-6">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    ${info.map(([k, v]) => `<div class="flex justify-between gap-3 border-b border-slate-800/60 py-1.5"><span class="text-slate-500 text-xs font-mono uppercase">${esc(k)}</span><span class="text-slate-200 text-right break-all">${esc(v)}</span></div>`).join('')}
                </div>
                ${msgHtml ? `<div><div class="card-title"><i data-lucide="inbox"></i> Pesan dari pengunjung ini</div><div class="space-y-2">${msgHtml}</div></div>` : ''}
                <div><div class="card-title"><i data-lucide="footprints"></i> Jejak Aktivitas (${(events || []).length})</div><div class="space-y-1 max-h-96 overflow-y-auto">${timeline}</div></div>
                <div><div class="card-title"><i data-lucide="history"></i> Semua kunjungan orang ini (${(others || []).length})</div><div class="space-y-1">${history}</div></div>
                <details class="text-xs"><summary class="cursor-pointer text-slate-500 font-mono">User agent</summary><p class="font-mono text-slate-500 break-all mt-2">${esc(s.user_agent || '-')}</p></details>
                <div class="flex justify-end"><button id="delete-session" class="btn-danger text-xs"><i data-lucide="trash-2" class="w-4 h-4"></i> Hapus kunjungan ini</button></div>
            </div>`;
        icons();

        $('#delete-session').addEventListener('click', async () => {
            if (!confirm('Hapus kunjungan ini beserta seluruh aktivitasnya?')) return;
            const { error: delErr } = await sb.from('sessions').delete().eq('id', s.id);
            if (delErr) return Admin.toast(delErr.message, 'error');
            Admin.toast('Kunjungan dihapus');
            Admin.closeModal();
            load();
        });
    }

    async function exportSessions() {
        Admin.toast('Menyiapkan CSV...', 'info');
        const rows = await Admin.fetchAll(() => sb.from('sessions').select('*').order('started_at', { ascending: false }));
        Admin.downloadFile(`kunjungan-${new Date().toISOString().slice(0, 10)}.csv`, Admin.toCSV(rows));
    }

    Admin.openSession = openSession;

    Admin.state.views.sessions = {
        init() {
            $('#sessions-prev').addEventListener('click', () => { if (page > 0) { page--; load(); } });
            $('#sessions-next').addEventListener('click', () => { page++; load(); });
            $('#session-search').addEventListener('input', e => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => { search = e.target.value; page = 0; load(); }, 350);
            });
            $('#export-sessions').addEventListener('click', exportSessions);
        },
        show: load
    };
})();

