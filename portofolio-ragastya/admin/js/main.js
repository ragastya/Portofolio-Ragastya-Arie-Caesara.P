/* =========================================================
   MAIN — autentikasi & navigasi antar halaman admin
   ========================================================= */
(function () {
    const { sb, $, icons, esc } = Admin;
    let initialized = false;

    function showScreen(id) {
        ['setup-screen', 'login-screen', 'app'].forEach(s => {
            const el = document.getElementById(s);
            el.classList.toggle('hidden', s !== id);
        });
        icons();
    }

    function go(view) {
        if (!Admin.state.views[view]) view = 'dashboard';
        Admin.state.currentView = view;
        document.querySelectorAll('.view').forEach(v => v.classList.toggle('hidden', v.id !== `view-${view}`));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
        if (location.hash !== `#${view}`) history.replaceState(null, '', `#${view}`);
        Admin.state.views[view].show();
        icons();
        window.scrollTo(0, 0);
    }

    async function enterApp(user) {
        // Pastikan user ini terdaftar sebagai admin
        const { data: isAdmin, error } = await sb.rpc('is_admin');
        if (error || !isAdmin) {
            await sb.auth.signOut();
            showScreen('login-screen');
            const err = $('#login-error');
            err.innerHTML = error
                ? `Database belum siap: ${esc(error.message)}. Sudah menjalankan supabase/schema.sql?`
                : 'Akun ini belum terdaftar sebagai admin. Jalankan perintah <code>insert into public.admins ...</code> di SQL Editor (lihat PANDUAN-ADMIN.md).';
            err.classList.remove('hidden');
            return;
        }

        Admin.state.user = user;
        $('#user-email').textContent = user.email;
        $('#settings-email').textContent = user.email;
        showScreen('app');

        if (!initialized) {
            initialized = true;
            Object.values(Admin.state.views).forEach(v => v.init && v.init());
            document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));
            window.addEventListener('hashchange', () => go(location.hash.slice(1)));
            Admin.startLive();
            Admin.refreshUnread();
        }
        go(location.hash.slice(1) || 'dashboard');
    }

    async function logout() {
        await sb.auth.signOut();
        location.hash = '';
        location.reload();
    }

    async function start() {
        if (!sb) { showScreen('setup-screen'); return; }

        $('#login-form').addEventListener('submit', async e => {
            e.preventDefault();
            const err = $('#login-error');
            err.classList.add('hidden');
            const btn = e.target.querySelector('button[type="submit"]');
            btn.disabled = true;
            const { data, error } = await sb.auth.signInWithPassword({
                email: $('#login-email').value.trim(),
                password: $('#login-password').value
            });
            btn.disabled = false;
            if (error) {
                err.textContent = error.message === 'Invalid login credentials' ? 'Email atau password salah.' : error.message;
                err.classList.remove('hidden');
                return;
            }
            enterApp(data.user);
        });

        $('#logout-btn').addEventListener('click', logout);
        $('#logout-btn-2').addEventListener('click', logout);
        $('#modal-close').addEventListener('click', Admin.closeModal);
        $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') Admin.closeModal(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') Admin.closeModal(); });

        const { data: { session } } = await sb.auth.getSession();
        if (session && session.user) enterApp(session.user);
        else showScreen('login-screen');
    }

    start();
})();

