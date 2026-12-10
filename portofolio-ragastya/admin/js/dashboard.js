/* =========================================================
   DASHBOARD — statistik pengunjung
   ========================================================= */
(function () {
    const { sb, esc, $, fmtDuration, flag, icons } = Admin;
    const charts = {};

    Chart.defaults.color = '#64748b';
    Chart.defaults.font.family = '"JetBrains Mono", monospace';
    Chart.defaults.font.size = 10;
    Chart.defaults.borderColor = 'rgba(51,65,85,.35)';

    function rangeStart(days) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - (days - 1));
        return d;
    }

    function countBy(items, keyFn) {
        const map = new Map();
        items.forEach(it => {
            const k = keyFn(it);
            if (k == null || k === '') return;
            map.set(k, (map.get(k) || 0) + 1);
        });
        return [...map.entries()].sort((a, b) => b[1] - a[1]);
    }

    function renderRank(el, entries, opts = {}) {
        const box = typeof el === 'string' ? $(el) : el;
        if (!entries.length) {
            box.innerHTML = `<div class="empty">${opts.empty || 'Belum ada data'}</div>`;
            return;
        }
        const max = opts.max || Math.max(...entries.map(e => e[1]));
        box.innerHTML = entries.slice(0, opts.limit || 12).map(([name, count]) => {
            const pct = max ? Math.max(3, (count / max) * 100) : 0;
            const label = opts.format ? opts.format(name, count) : esc(name);
            const right = opts.suffix ? opts.suffix(count) : count;
            return `<div class="rank-row" title="${esc(name)}"><div class="bar" style="width:${pct}%"></div><span class="name">${label}</span><span class="count">${right}</span></div>`;
        }).join('');
    }

    function kpi(label, value, icon, color = 'text-emerald-400') {
        return `<div class="card kpi"><div class="v">${value}</div><div class="l"><i data-lucide="${icon}" class="${color}"></i>${label}</div></div>`;
    }

    function makeChart(id, config) {
        if (charts[id]) charts[id].destroy();
        charts[id] = new Chart(document.getElementById(id), config);
    }

    async function load() {
        const days = parseInt($('#range-select').value, 10);
        const from = rangeStart(days).toISOString();
        $('#kpi-grid').innerHTML = '<div class="empty col-span-full">Memuat statistik...</div>';

        let sessions, events;
        try {
            [sessions, events] = await Promise.all([
                Admin.fetchAll(() => sb.from('sessions').select('id,visitor_id,started_at,duration_sec,max_scroll,is_returning,referrer_domain,utm_source,country,country_code,city,device,browser,os').gte('started_at', from).order('started_at', { ascending: true })),
                Admin.fetchAll(() => sb.from('events').select('session_id,type,label,data,created_at').gte('created_at', from).order('created_at', { ascending: true }))
            ]);
        } catch (err) {
            $('#kpi-grid').innerHTML = `<div class="empty col-span-full text-rose-400">Gagal memuat: ${esc(err.message)}</div>`;
            return;
        }

        // ---------- KPI ----------
        const uniqueVisitors = new Set(sessions.map(s => s.visitor_id)).size;
        const totalSessions = sessions.length;
        const avgDuration = totalSessions ? sessions.reduce((a, s) => a + (s.duration_sec || 0), 0) / totalSessions : 0;
        const returning = sessions.filter(s => s.is_returning).length;
        const projectOpens = events.filter(e => e.type === 'project_open').length;
        const cvDownloads = events.filter(e => e.type === 'cv_download').length;
        const avgScroll = totalSessions ? Math.round(sessions.reduce((a, s) => a + (s.max_scroll || 0), 0) / totalSessions) : 0;

        $('#kpi-grid').innerHTML = [
            kpi('Pengunjung unik', uniqueVisitors, 'users'),
            kpi('Total kunjungan', totalSessions, 'log-in', 'text-cyan-400'),
            kpi('Rata-rata durasi', fmtDuration(avgDuration), 'timer', 'text-amber-400'),
            kpi('Pengunjung kembali', totalSessions ? `${Math.round((returning / totalSessions) * 100)}%` : '0%', 'repeat', 'text-violet-400'),
            kpi('Proyek dibuka', projectOpens, 'layers', 'text-emerald-400'),
            kpi('Download CV', cvDownloads, 'download', 'text-pink-400')
        ].join('');

        // ---------- Grafik harian / per jam ----------
        const labels = [];
        const visitsSeries = [];
        const uniqueSeries = [];
        if (days === 1) {
            for (let h = 0; h < 24; h++) {
                labels.push(`${String(h).padStart(2, '0')}:00`);
                const inHour = sessions.filter(s => new Date(s.started_at).getHours() === h);
                visitsSeries.push(inHour.length);
                uniqueSeries.push(new Set(inHour.map(s => s.visitor_id)).size);
            }
        } else {
            const start = rangeStart(days);
            for (let i = 0; i < days; i++) {
                const d = new Date(start);
                d.setDate(start.getDate() + i);
                const key = d.toDateString();
                labels.push(d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }));
                const inDay = sessions.filter(s => new Date(s.started_at).toDateString() === key);
                visitsSeries.push(inDay.length);
                uniqueSeries.push(new Set(inDay.map(s => s.visitor_id)).size);
            }
        }
        makeChart('chart-daily', {
            type: 'line',
            data: {
                labels,
                datasets: [
                    { label: 'Kunjungan', data: visitsSeries, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,.12)', fill: true, tension: .35, pointRadius: days > 60 ? 0 : 3 },
                    { label: 'Pengunjung unik', data: uniqueSeries, borderColor: '#06b6d4', backgroundColor: 'transparent', tension: .35, borderDash: [5, 4], pointRadius: days > 60 ? 0 : 2 }
                ]
            },
            options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { labels: { boxWidth: 10 } } } }
        });

        const hours = Array(24).fill(0);
        sessions.forEach(s => { hours[new Date(s.started_at).getHours()]++; });
        makeChart('chart-hourly', {
            type: 'bar',
            data: { labels: hours.map((_, h) => String(h).padStart(2, '0')), datasets: [{ label: 'Kunjungan', data: hours, backgroundColor: 'rgba(6,182,212,.55)', borderRadius: 3 }] },
            options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { display: false } } }
        });

        // ---------- Peringkat ----------
        renderRank('#list-projects', countBy(events.filter(e => e.type === 'project_open'), e => e.label), { empty: 'Belum ada proyek yang dibuka' });

        const sectionOrder = ['hero', 'about', 'projects', 'experience', 'contact', 'footer-text'];
        const sectionSessions = {};
        events.filter(e => e.type === 'section_view').forEach(e => {
            (sectionSessions[e.label] = sectionSessions[e.label] || new Set()).add(e.session_id);
        });
        const funnel = sectionOrder.filter(k => sectionSessions[k]).map(k => [Admin.SECTION_NAMES[k] || k, sectionSessions[k].size]);
        renderRank('#list-sections', funnel, {
            max: totalSessions || 1,
            suffix: c => `${totalSessions ? Math.round((c / totalSessions) * 100) : 0}%`,
            empty: 'Belum ada data scroll'
        });
        const funnelBox = $('#list-sections');
        if (totalSessions) funnelBox.insertAdjacentHTML('beforeend', `<div class="text-[11px] text-slate-500 font-mono pt-1">Rata-rata scroll halaman: <span class="text-cyan-400">${avgScroll}%</span></div>`);

        renderRank('#list-sources', countBy(sessions, s => s.utm_source ? `ref: ${s.utm_source}` : (s.referrer_domain || 'Langsung / tidak diketahui')));
        renderRank('#list-geo', countBy(sessions, s => s.country ? `${s.city ? s.city + ', ' : ''}${s.country}|${s.country_code || ''}` : 'Tidak diketahui|'), {
            format: name => { const [n, code] = name.split('|'); return `${flag(code)} ${esc(n)}`; }
        });
        renderRank('#list-links', countBy(events.filter(e => e.type === 'link_click'), e => e.label || (e.data && e.data.url)), { empty: 'Belum ada link yang diklik' });
        renderRank('#list-events', countBy(events.filter(e => e.type !== 'page_view'), e => Admin.eventMeta(e.type).name));
        renderRank('#list-browsers', countBy(sessions, s => s.browser));
        renderRank('#list-os', countBy(sessions, s => s.os));

        const devices = countBy(sessions, s => s.device || 'Lainnya');
        makeChart('chart-device', {
            type: 'doughnut',
            data: { labels: devices.map(d => d[0]), datasets: [{ data: devices.map(d => d[1]), backgroundColor: ['#10b981', '#06b6d4', '#a78bfa', '#f59e0b'], borderWidth: 0 }] },
            options: { maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } } }
        });

        icons();
    }

    Admin.state.views.dashboard = {
        init() {
            $('#range-select').addEventListener('change', load);
            $('#refresh-dashboard').addEventListener('click', load);
        },
        show: load
    };
})();

