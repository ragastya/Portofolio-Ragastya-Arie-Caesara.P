/* =========================================================
   ⚙️ KONFIGURASI KONEKSI SUPABASE (dipakai web publik & panel admin)
   =========================================================
   1. Buka https://supabase.com → project Anda → Project Settings → API
   2. Salin "Project URL" dan "anon public key" (atau "Publishable key") ke bawah.
   3. Kunci anon/publishable AMAN ditaruh di sini (memang untuk publik).
      Data dilindungi oleh Row Level Security di supabase/schema.sql.
      ⚠️ JANGAN PERNAH menaruh "service_role" / "secret key" di sini!
   ========================================================= */

window.PORTO_CONFIG = {
    supabaseUrl: '',      // contoh: 'https://xjawzrmjbphzyivisfxh.supabase.co/rest/v1/'
    supabaseAnonKey: '',  // contoh: 'sb_publishable_iBsa9F5k0dRVoirEeGvL8g_7xCq7hiB'

    // Catat kunjungan saat web dibuka di localhost / 127.0.0.1 / file:// ?
    // true = berguna untuk uji coba. Ubah ke false jika tidak ingin kunjungan
    // dari laptop sendiri ikut terhitung.
    trackLocalhost: true,

    // Sesi dianggap berakhir jika pengunjung tidak aktif selama (menit):
    sessionTimeoutMinutes: 30
};

window.PORTO_CONFIG.isConfigured = Boolean(
    window.PORTO_CONFIG.supabaseUrl && window.PORTO_CONFIG.supabaseAnonKey
);

