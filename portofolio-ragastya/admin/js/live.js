/* =========================================================
   LIVE — pengunjung online & feed aktivitas real-time
   ========================================================= */
(function () {
    const { sb, esc, $, icons, timeAgo, location } = Admin;
    const sessionCache = new Map();
    const SESSION_COLS = 'id,visitor_id,started_at,last_active_at,duration_sec,is_returning,city,country,country_code,timezone,device,browser,os,utm_source,referrer_domain,landing_path';
    let feedLoaded = false;
    let channel = null;

    async function getSession(id) {
        if (!id) return null;
        if (sessionCache.has(id)) return sessionCache.get(id);
        const { data } = await sb.from('sessions').select(SESSION_COLS).eq('id', id).maybeSingle();
        if (data) sessionCache.set(id, data);
        return data;
    }

    function visitorTag(s) {
        if (!s) return '<span class="text-slate-400">Pengunjung</span>';
        return `<button class="text-slate-100 font-semibold hover:text-emerald-300" data-open-session="${esc(s.id)}">Pengunjung #${esc(Admin.shortId(s.visitor_id))}</button>${s.is_returning ? ' <span class="chip cyan">kembali</span>' : ''}`;
    }

    function feedHtml(e, s, isNew) {
        const meta = Admin.eventMeta(e.type);
        const where = s ? `${location(s)} · ${esc(s.device || '')} ${esc(s.browser || '')}` : '';
        return `<div class="feed-item ${isNew ? 'new' : ''}">
            <div class="feed-icon" style="color:${meta.color}"><i data-lucide="${meta.icon}"></i></div>
            <div class="min-w-0 flex-1">
                <div class="text-slate-300 leading-snug break-words">${visitorTag(s)} ${meta.text(e)}</div>
                <div class="text-[11px] text-slate-500 font-mono mt-0.5">${where} · <span data-time="${esc(e.created_at)}">${timeAgo(e.created_at)}</span></div>
            </div>
        </div>`;
    }

    async function loadFeed() {
        const feed = $('#live-feed');
        feed.innerHTML = '<div class="empty">Memuat aktivitas...</div>';
        const { data, error } = await sb.from('events')
            .select(`id,session_id,type,label,data,created_at,sessions(${SESSION_COLS})`)
            .neq('type', 'page_view')
            .order('created_at', { ascending: false })
            .limit(100);
        if (error) { feed.innerHTML = `<div class="empty text-rose-400">${esc(error.message)}</div>`; return; }
        if (!data.length) { feed.innerHTML = '<div class="empty">Belum ada aktivitas. Bagikan link porto Anda!</div>'; return; }
        data.forEach(e => { if (e.sessions) sessionCache.set(e.session_id, e.sessions); });
        feed.innerHTML = data.map(e => feedHtml(e, e.sessions, false)).join('');
        feedLoaded = true;
        icons();
    }

    async function prependFeed(e) {
        if (!feedLoaded) return;
        const s = await getSession(e.session_id);
        const feed = $('#live-feed');
        const empty = feed.querySelector('.empty');
        if (empty) empty.remove();
        feed.insertAdjacentHTML('afterbegin', feedHtml(e, s, true));
        while (feed.children.length > 300) feed.lastElementChild.remove();
        icons();
    }

    async function refreshOnline() {
        const since = new Date(Date.now() - 60 * 1000).toISOString();
        const { data, error } = await sb.from('sessions').select(SESSION_COLS).gte('last_active_at', since).order('last_active_at', { ascending: false });
        if (error) return;
        const badge = $('#online-badge');
        badge.textContent = data.length;
        badge.classList.toggle('hidden', data.length === 0);
        $('#online-count').textContent = data.length;
        const list = $('#online-list');
        if (!data.length) {
            list.innerHTML = '<div class="empty">Tidak ada yang sedang online</div>';
        } else {
            list.innerHTML = data.map(s => `
                <div class="flex items-start gap-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span class="live-dot mt-1.5 shrink-0"></span>
                    <div class="min-w-0">
                        <div>${visitorTag(s)}</div>
                        <div class="text-[11px] text-slate-500 font-mono">${location(s)} · ${esc(s.device || '')} · ${esc(s.browser || '')}</div>
                        <div class="text-[11px] text-slate-500 font-mono">${esc(Admin.source(s))} · aktif ${Admin.fmtDuration(s.duration_sec)}</div>
                    </div>
                </div>`).join('');
        }
        document.querySelectorAll('#live-feed [data-time]').forEach(el => { el.textContent = timeAgo(el.dataset.time); });
    }

    function notify(title, body) {
        if (!$('#notify-toggle').checked || !('Notification' in window) || Notification.permission !== 'granted') return;
        try { new Notification(title, { body, tag: 'porto-visitor' }); } catch { /* abaikan */ }
    }

    function subscribe() {
        if (channel) return;
        channel = sb.channel('porto-live')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sessions' }, payload => {
                const s = payload.new;
                sessionCache.set(s.id, s);
                prependFeed({ type: 'session_start', session_id: s.id, created_at: s.started_at, data: {} });
                refreshOnline();
                const where = [s.city, s.country].filter(Boolean).join(', ') || 'lokasi tidak diketahui';
                notify('👀 Ada pengunjung baru di porto Anda!', `${where} · ${s.device || ''} · via ${Admin.source(s)}`);
                Admin.toast(`Pengunjung baru: ${where}`, 'info');
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'events' }, payload => {
                const e = payload.new;
                if (e.type === 'page_view') return;
                prependFeed(e);
                if (e.type === 'cv_download') notify('📄 CV Anda diunduh!', 'Seseorang menekan tombol Download CV.');
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
                Admin.toast(`Pesan baru dari ${payload.new.name}`, 'success');
                notify('✉️ Pesan baru di porto', `${payload.new.name}: ${String(payload.new.message).slice(0, 80)}`);
                if (Admin.refreshUnread) Admin.refreshUnread();
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'sessions' }, payload => {
                sessionCache.set(payload.new.id, payload.new);
            })
            .subscribe();
    }

    // Klik "Pengunjung #xxxx" di mana pun → buka detail sesi
    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-open-session]');
        if (btn && Admin.openSession) Admin.openSession(btn.dataset.openSession);
    });

    Admin.startLive = function () {
        subscribe();
        refreshOnline();
        setInterval(refreshOnline, 10000);
    };

    Admin.state.views.live = {
        init() {
            const toggle = $('#notify-toggle');
            toggle.checked = localStorage.getItem('porto_admin_notify') === '1';
            toggle.addEventListener('change', async () => {
                if (toggle.checked && 'Notification' in window && Notification.permission !== 'granted') {
                    const perm = await Notification.requestPermission();
                    if (perm !== 'granted') { toggle.checked = false; Admin.toast('Izin notifikasi ditolak browser', 'error'); }
                }
                localStorage.setItem('porto_admin_notify', toggle.checked ? '1' : '0');
            });
        },
        show() {
            if (!feedLoaded) loadFeed();
            refreshOnline();
        }
    };
})();

