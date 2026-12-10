/* =========================================================
   VISITOR TRACKER — mencatat aktivitas pengunjung ke Supabase
   =========================================================
   Yang dicatat (tanpa menyimpan alamat IP):
   - Sesi kunjungan: waktu, durasi aktif, kedalaman scroll, halaman masuk
   - Sumber kunjungan: referrer, UTM, atau parameter ?ref=linkedin
   - Perkiraan lokasi (negara/kota), perangkat, OS, browser, bahasa, layar
   - Event: section yang dilihat, proyek dibuka, klik link, download CV,
     salin email, filter, command palette, pesan kontak, dll.

   API global:
     PortoTracker.track(type, label, data)
     PortoTracker.submitMessage(name, email, message) → Promise<boolean>
   ========================================================= */

(function () {
    const cfg = window.PORTO_CONFIG || {};
    const noop = { track() {}, submitMessage: async () => false, enabled: false };

    const isLocal = ['localhost', '127.0.0.1', ''].includes(window.location.hostname) || window.location.protocol === 'file:';
    const isBot = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|quora|pinterest/i.test(navigator.userAgent) || navigator.webdriver;
    const optedOut = localStorage.getItem('porto_no_track') === '1';

    if (!cfg.isConfigured || window.PORTO_IS_PREVIEW || optedOut || isBot || (isLocal && !cfg.trackLocalhost)) {
        window.PortoTracker = noop;
        return;
    }

    const API = `${cfg.supabaseUrl}/rest/v1/rpc`;
    const HEADERS = {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`
    };
    const TIMEOUT_MS = (cfg.sessionTimeoutMinutes || 30) * 60 * 1000;

    function uuid() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
            const r = (Math.random() * 16) | 0;
            return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
        });
    }

    function rpc(fn, body, keepalive = false) {
        return fetch(`${API}/${fn}`, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify(body),
            keepalive
        }).then(res => {
            if (!res.ok) throw new Error(`${fn} HTTP ${res.status}`);
            return res.status === 204 ? null : res.json().catch(() => null);
        });
    }

    // ---------------------------------------------------------
    // IDENTITAS PENGUNJUNG & SESI
    // ---------------------------------------------------------
    let visitorId = localStorage.getItem('porto_vid');
    if (!visitorId) {
        visitorId = uuid();
        localStorage.setItem('porto_vid', visitorId);
    }

    let sessionId = null;
    let isNewSession = true;
    try {
        const saved = JSON.parse(localStorage.getItem('porto_session') || 'null');
        if (saved && saved.id && Date.now() - saved.last < TIMEOUT_MS) {
            sessionId = saved.id;
            isNewSession = false;
        }
    } catch { /* abaikan */ }
    if (!sessionId) sessionId = uuid();

    function touchSession() {
        localStorage.setItem('porto_session', JSON.stringify({ id: sessionId, last: Date.now() }));
    }
    touchSession();

    // ---------------------------------------------------------
    // INFO PERANGKAT & SUMBER KUNJUNGAN
    // ---------------------------------------------------------
    function parseUA(ua) {
        let device = 'Desktop';
        if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) device = 'Tablet';
        else if (/Mobi|iPhone|iPod|Android.*Mobile|Opera Mini|IEMobile/i.test(ua)) device = 'Mobile';

        let os = 'Lainnya';
        if (/Windows/i.test(ua)) os = 'Windows';
        else if (/Android/i.test(ua)) os = 'Android';
        else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
        else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
        else if (/CrOS/i.test(ua)) os = 'ChromeOS';
        else if (/Linux/i.test(ua)) os = 'Linux';

        let browser = 'Lainnya';
        if (/Edg\//i.test(ua)) browser = 'Edge';
        else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
        else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';
        else if (/Instagram/i.test(ua)) browser = 'Instagram In-App';
        else if (/FBAN|FBAV/i.test(ua)) browser = 'Facebook In-App';
        else if (/LinkedInApp/i.test(ua)) browser = 'LinkedIn In-App';
        else if (/Line\//i.test(ua)) browser = 'LINE In-App';
        else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
        else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
        else if (/Safari/i.test(ua)) browser = 'Safari';

        return { device, os, browser };
    }

    function getSource() {
        const params = new URLSearchParams(window.location.search);
        let referrer = document.referrer || '';
        let referrerDomain = '';
        try {
            if (referrer) {
                const host = new URL(referrer).hostname.replace(/^www\./, '');
                if (host !== window.location.hostname.replace(/^www\./, '')) referrerDomain = host;
                else referrer = '';
            }
        } catch { /* abaikan */ }
        return {
            referrer,
            referrer_domain: referrerDomain,
            utm_source: params.get('ref') || params.get('utm_source') || '',
            utm_medium: params.get('utm_medium') || '',
            utm_campaign: params.get('utm_campaign') || ''
        };
    }

    async function getGeo() {
        try {
            const cached = JSON.parse(sessionStorage.getItem('porto_geo') || 'null');
            if (cached) return cached;
        } catch { /* abaikan */ }
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 2500);
            const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: controller.signal });
            clearTimeout(timer);
            const g = await res.json();
            const geo = {
                country: g.country || '',
                country_code: g.country_code || '',
                region: g.region || '',
                city: g.city || ''
            };
            sessionStorage.setItem('porto_geo', JSON.stringify(geo));
            return geo;
        } catch {
            return {};
        }
    }

    // ---------------------------------------------------------
    // MULAI SESI (event lain menunggu sesi siap)
    // ---------------------------------------------------------
    const sessionReady = (async () => {
        if (!isNewSession) return true;
        const ua = navigator.userAgent;
        const geo = await getGeo();
        const payload = Object.assign({
            session_id: sessionId,
            visitor_id: visitorId,
            landing_path: window.location.pathname + window.location.search + window.location.hash,
            timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone) || '',
            language: navigator.language || '',
            screen: `${window.screen.width}x${window.screen.height}`,
            user_agent: ua
        }, parseUA(ua), getSource(), geo);
        try {
            await rpc('track_session_start', { p: payload });
            return true;
        } catch (err) {
            console.warn('[porto] Tracker gagal memulai sesi:', err);
            return false;
        }
    })();

    function track(type, label = '', data = {}) {
        touchSession();
        sessionReady.then(ok => {
            if (!ok) return;
            rpc('track_event', {
                p_session: sessionId,
                p_visitor: visitorId,
                p_type: String(type).slice(0, 50),
                p_label: label ? String(label).slice(0, 300) : null,
                p_data: data || {}
            }).catch(() => {});
        });
    }

    async function submitMessage(name, email, message) {
        await sessionReady;
        try {
            const ok = await rpc('submit_message', {
                p_session: sessionId,
                p_visitor: visitorId,
                p_name: name,
                p_email: email,
                p_message: message
            });
            if (ok) track('contact_submit', name, { email });
            return ok === true;
        } catch {
            return false;
        }
    }

    // ---------------------------------------------------------
    // DURASI AKTIF & KEDALAMAN SCROLL (heartbeat)
    // ---------------------------------------------------------
    let activeMs = 0;
    let lastTick = Date.now();
    let maxScroll = 0;

    function tick() {
        const now = Date.now();
        if (document.visibilityState === 'visible') activeMs += now - lastTick;
        lastTick = now;
    }

    function updateScroll() {
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 100;
        if (pct > maxScroll) maxScroll = Math.min(100, pct);
    }
    window.addEventListener('scroll', updateScroll, { passive: true });

    function heartbeat(keepalive = false) {
        tick();
        touchSession();
        sessionReady.then(ok => {
            if (!ok) return;
            rpc('track_heartbeat', {
                p_session: sessionId,
                p_duration: Math.round(activeMs / 1000),
                p_scroll: maxScroll
            }, keepalive).catch(() => {});
        });
    }

    setInterval(() => {
        if (document.visibilityState === 'visible') heartbeat();
    }, 15000);

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') heartbeat(true);
        else lastTick = Date.now();
    });
    window.addEventListener('pagehide', () => heartbeat(true));

    // ---------------------------------------------------------
    // EVENT OTOMATIS
    // ---------------------------------------------------------
    track('page_view', document.title, { path: window.location.pathname, new_session: isNewSession });

    // Section yang dilihat (sekali per halaman)
    function observeSections() {
        if (!('IntersectionObserver' in window)) return;
        const seen = new Set();
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const id = entry.target.id;
                if (entry.isIntersecting && !seen.has(id)) {
                    seen.add(id);
                    track('section_view', id);
                }
            });
        }, { threshold: 0.35 });
        document.querySelectorAll('section[id], footer[id]').forEach(el => io.observe(el));
    }

    // Klik link keluar (GitHub, LinkedIn, demo, Figma, mailto, dll.)
    document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (href.startsWith('#') || href.startsWith('javascript:')) return;
        let isExternal = href.startsWith('mailto:') || href.startsWith('tel:');
        try {
            const url = new URL(href, window.location.href);
            if (url.hostname && url.hostname !== window.location.hostname) isExternal = true;
        } catch { /* abaikan */ }
        if (!isExternal) return;

        const modal = document.getElementById('case-study-modal');
        const inProject = modal && !modal.classList.contains('hidden');
        track('link_click', (a.textContent || a.getAttribute('aria-label') || href).trim().slice(0, 120), {
            url: href.slice(0, 500),
            project: inProject ? (document.getElementById('modal-title') || {}).textContent : undefined
        });
    }, true);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(observeSections, 800));
    } else {
        setTimeout(observeSections, 800);
    }

    window.PortoTracker = { track, submitMessage, enabled: true, visitorId, sessionId };
})();

