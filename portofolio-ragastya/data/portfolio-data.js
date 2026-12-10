/* =========================================================
   ⭐ PUSAT KONFIGURASI DATA PORTOFOLIO — ragastya.dev
   =========================================================
   CARA PAKAI:
   - Cukup edit file ini untuk mengubah teks profil, foto, CV, sosial media,
     skill, proyek, pengalaman/sertifikasi, hingga kontak.
   - TIDAK PERLU mengedit index.html atau file JS lain saat menambah/menghapus item!
   - Tombol filter kategori proyek & daftar Command Palette (Ctrl+K) akan
     ter-update OTOMATIS mengikuti isi array `projects` di bawah.
   ========================================================= */

const PORTFOLIO_DATA = {
    // ---------------------------------------------------------
    // 1. SEO & BRANDING NAVBAR
    // ---------------------------------------------------------
    meta: {
        siteTitle: 'ragastya.dev — Software Engineer & Hardware Enthusiast',
        description: 'Portofolio interaktif Ragastya Arie Caesara Pramudya — UI/UX Designer, IoT & Hardware Enthusiast, dan Full-Stack Web Developer.',
        brandPrefix: 'ragastya',
        brandAccent: '.dev',
        copyrightYear: '2026',
        footerTagline: 'Built with Engineering Precision'
    },

    // ---------------------------------------------------------
    // 2. PROFIL UTAMA & HERO SECTION
    // ---------------------------------------------------------
    profile: {
        firstName: 'Ragastya Arie Caesara',
        highlightLastName: 'Pramudya',
        initials: 'RA',
        badgeId: 'ID: INF-2026',
        location: 'Depok, ID',
        availabilityText: 'Available for Internships & Creative Tech Projects',

        // Daftar teks yang berganti otomatis pada efek mesin ketik (Typewriter)
        roles: [
            'UI/UX Designer & IoT Enthusiast',
            'Full-Stack Web Developer',
            'Hardware-Software Hybrid Maker',
            'Informatics Engineering Student'
        ],

        heroSummaryHtml: `
            Mahasiswa Teknik Informatika yang berfokus merancang pengalaman antarmuka
            <strong class="text-slate-100">UI/UX yang intuitif</strong> serta membangun perangkat
            <strong class="text-slate-100">IoT &amp; hardware kustom</strong>. Saya juga mengembangkan aplikasi
            <strong class="text-slate-100">Full-Stack Web</strong> dan otomasi dengan memanfaatkan alur kerja
            modern berbantuan AI untuk menjaga kualitas, presisi, dan kecepatan eksekusi.
        `,

        email: 'ragastya@dev.id',

        // Isi path file PDF CV asli Anda (misal: 'assets/CV_Ragastya_2026.pdf' atau link Google Drive).
        // Kosongkan ('') jika CV belum siap diunduh publik.
        cvUrl: '',
        cvFileName: 'CV_Ragastya_2026.pdf',

        // Isi path foto profil asli Anda (misal: 'assets/profile.jpg').
        // Jika dikosongkan (''), avatar vektor inisial (RA) akan ditampilkan.
        avatarUrl: 'assets/profile/profile.JPG',

        // Set ke `false` saat website sudah di-deploy ke publik agar pengunjung
        // tidak melihat tombol "Ganti Foto". Set `true` jika ingin tes preview foto di browser.
        enablePhotoUploadPreview: false,

        floatingBadges: {
            topRight: 'UI/UX & HCI',
            bottomLeft: 'IoT & PCB'
        },

        // Statistik singkat di bawah foto profil (bisa ditambah/dikurangi, idealnya 3 item)
        stats: [
            { target: 12, suffix: '+', label: 'Projects', colorClass: 'text-slate-100' },
            { target: 4, suffix: '', label: 'Disciplines', colorClass: 'text-emerald-400' },
            { target: 100, suffix: '%', label: 'Hands-On', colorClass: 'text-cyan-400' }
        ]
    },

    // ---------------------------------------------------------
    // 3. INFINITE TECH STACK MARQUEE
    // Cukup tulis 1 kali saja; sistem otomatis menggandakannya agar loop mulus!
    // Pilihan accent: 'emerald' | 'cyan' | 'slate'
    // ---------------------------------------------------------
    marquee: [
        { label: 'Figma & UI/UX', accent: 'emerald' },
        { label: 'EasyEDA Pro & PCB', accent: 'cyan' },
        { label: 'ESP32 & IoT', accent: 'emerald' },
        { label: 'React & Next.js', accent: 'slate' },
        { label: 'Tailwind CSS', accent: 'cyan' },
        { label: 'Python & Playwright', accent: 'emerald' },
        { label: 'Node.js & REST API', accent: 'slate' },
        { label: 'HCI Research', accent: 'cyan' }
    ],

    // ---------------------------------------------------------
    // 4. ABOUT, SOSIAL MEDIA, SKILL BARS & GITHUB ACTIVITY
    // ---------------------------------------------------------
    about: {
        sectionLabel: '// 01. About & Capabilities',
        heading: 'Menjembatani Desain, Perangkat Fisik & Web',
        paragraphsHtml: [
            `Ketertarikan utama saya berada di persimpangan antara <strong class="text-slate-100">UI/UX Design</strong> dan <strong class="text-slate-100">Internet of Things (IoT)</strong>. Mulai dari riset wawancara pengguna (HCI) dan prototipe interaktif di Figma, hingga merancang skematik serta routing PCB kustom di EasyEDA Pro.`,
            `Di sisi perangkat lunak, saya membangun aplikasi <strong class="text-slate-200">Full-Stack Web</strong> dan skrip otomasi berbasis Python &amp; JavaScript, dilengkapi alur pengembangan berbantuan AI untuk mempercepat eksplorasi ide, <em>debugging</em>, dan validasi teknis.`
        ],
        // Ganti URL dengan profil asli Anda. Tambah/hapus item bebas!
        // Icon mendukung: 'github', 'linkedin', 'instagram', 'figma', atau nama icon Lucide apa pun ('globe', 'mail', dll.)
        socials: [
            { label: 'GitHub', url: 'https://github.com/username-anda', icon: 'github', hoverBorder: 'hover:border-emerald-500/50' },
            { label: 'LinkedIn', url: 'https://linkedin.com/in/username-anda', icon: 'linkedin', iconColor: 'text-cyan-400', hoverBorder: 'hover:border-cyan-500/50' }
        ],
        skillsNote: 'Didukung AI-assisted workflow untuk dokumentasi, riset arsitektur, dan iterasi cepat.',
        skills: [
            { name: 'UI/UX Design & HCI Research', percent: 92, accent: 'emerald' },
            { name: 'IoT & Hardware Prototyping', percent: 88, accent: 'cyan' },
            { name: 'Full-Stack Web & Automation', percent: 86, accent: 'teal' }
        ],
        githubHeatmap: {
            // Jika diisi username GitHub asli (misal: 'ragastya'), tombol link ke profil GitHub akan muncul di kartu heatmap
            username: '',
            weeksToShow: 24,
            isSimulatedNote: 'Ilustrasi konsistensi kontribusi mingguan'
        }
    },

    // ---------------------------------------------------------
    // 5. DAFTAR PROYEK UNGGULAN (FEATURED PROJECTS)
    // ---------------------------------------------------------
    // PANDUAN MENAMBAH PROYEK BARU:
    // Copy-paste salah satu objek `{ ... }` di dalam array `projects`:
    // - `id`: teks unik tanpa spasi (misal: 'smart-home-esp32')
    // - `category`: bebas! Tombol filter di atas grid otomatis menyesuaikan kategori yang ada.
    // - `image`: (Opsional) path gambar screenshot asli, misal 'assets/proyek1.png'.
    // - `svg`: (Opsional) kode SVG custom jika tidak pakai `image`. Jika `image` & `svg` kosong,
    //          sistem otomatis membuatkan thumbnail blueprint keren!
    // - `simulationId`: (Opsional) isi jika punya simulasi interaktif di `js/simulations.js`.
    // - `embedUrl`: (Opsional) isi link embed Figma / YouTube / Web live jika ingin tampil di jendela simulasi!
    // - `links`: isi URL `repo`, `demo`, atau `figma` (kosongkan '' jika tidak ada, tombol otomatis disembunyikan).
    // ---------------------------------------------------------
    projectsSection: {
        sectionLabel: '// 02. Featured Projects',
        heading: 'Proyek Unggulan',
        subtitleHtml: 'Arahkan kursor untuk <span class="text-emerald-400 font-mono">Live Peek</span>, atau klik kartu untuk melihat simulasi &amp; studi kasusnya.'
    },

    projects: [
        {
            id: 'yt-clickbait',
            title: 'YouTube Clickbait Reporting System',
            category: 'UI/UX & Product',
            year: '2025',
            role: 'UI/UX & HCI Researcher',
            shortDesc: 'Prototipe interaktif Figma berbasis riset wawancara pengguna HCI dengan fitur persentase pelapor dan total reporter count.',
            tags: ['Figma', 'HCI Research', 'Prototyping', 'UX'],
            problem: 'Penonton sering terjebak video YouTube dengan judul/thumbnail clickbait karena tidak ada indikator transparansi berbasis komunitas sebelum menonton.',
            solution: 'Melakukan riset wawancara pengguna (HCI) dan merancang prototipe fitur pelaporan clickbait di Figma yang menampilkan persentase pelapor serta total reporter count.',
            highlights: [
                'Berangkat dari validasi riset wawancara pengguna nyata.',
                'Visualisasi metrik persentase pelapor yang jelas & non-intrusif.',
                'Alur prototipe interaktif end-to-end di Figma.'
            ],
            simulationId: 'yt-clickbait',
            embedUrl: '',
            image: '',
            links: {
                repo: '',
                figma: 'https://figma.com',
                demo: ''
            },
            svg: `
                <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#080E1D"/>
                    <rect x="30" y="20" width="165" height="98" rx="8" fill="#1E293B" stroke="#475569" stroke-width="1.2"/>
                    <polygon points="105,58 105,80 124,69" fill="#06B6D4"/>
                    <rect x="206" y="20" width="84" height="98" rx="8" fill="#0F172A" stroke="#10B981" stroke-width="1.2"/>
                    <text x="248" y="48" fill="#10B981" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle">78%</text>
                    <text x="248" y="65" fill="#94A3B8" font-family="monospace" font-size="8" text-anchor="middle">Clickbait Alert</text>
                    <rect x="218" y="80" width="60" height="6" rx="3" fill="#1E293B"/>
                    <rect x="218" y="80" width="46" height="6" rx="3" fill="#F43F5E"/>
                    <text x="248" y="102" fill="#CBD5E1" font-family="monospace" font-size="8" text-anchor="middle">1.2k Reports</text>
                </svg>
            `
        },
        {
            id: 'pcb-inductance',
            title: 'Ultra-Compact Inductance Tester & Custom PCB',
            category: 'IoT & Hardware',
            year: '2026',
            role: 'Hardware & PCB Designer',
            shortDesc: 'Desain skematik, netlist verification, DRC, dan routing PCB kustom seukuran obeng kecil menggunakan LM358DR di EasyEDA Pro.',
            tags: ['EasyEDA Pro', 'LM358DR', 'PCB Routing', 'DRC'],
            problem: 'Alat ukur induktansi konvensional umumnya berukuran besar dan mahal, sehingga kurang praktis untuk pengecekan cepat komponen elektronik di meja kerja.',
            solution: 'Merancang rangkaian osilator & komparator berbasis LM358DR dengan layout PCB ultra-kompak seukuran obeng kecil menggunakan EasyEDA Pro, lengkap dengan verifikasi netlist dan DRC ketat.',
            highlights: [
                'Form factor ultra-kompak seukuran obeng kecil yang ergonomis.',
                'Verifikasi Netlist & Zero DRC errors siap produksi manufaktur.',
                'Manajemen jalur ground & routing trace yang efisien.'
            ],
            simulationId: 'pcb-inductance',
            embedUrl: '',
            image: '',
            links: {
                repo: 'https://github.com',
                figma: '',
                demo: ''
            },
            svg: `
                <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#080E1D"/>
                    <rect x="35" y="25" width="250" height="90" rx="12" fill="#064E3B" fill-opacity="0.35" stroke="#10B981" stroke-width="1.5"/>
                    <path d="M55 55 H110 L125 70 H190 L205 55 H260" stroke="#10B981" stroke-width="2"/>
                    <path d="M55 85 H130 L145 70" stroke="#06B6D4" stroke-width="1.5"/>
                    <rect x="135" y="48" width="44" height="44" rx="4" fill="#0F172A" stroke="#34D399" stroke-width="1.5"/>
                    <text x="157" y="73" fill="#34D399" font-family="monospace" font-size="9" text-anchor="middle">LM358</text>
                    <circle cx="55" cy="55" r="4" fill="#F59E0B"/>
                    <circle cx="55" cy="85" r="4" fill="#F59E0B"/>
                    <circle cx="260" cy="55" r="4" fill="#10B981"/>
                </svg>
            `
        },
        {
            id: 'handheld-fingerprint',
            title: 'Handheld Fingerprint Attendance System',
            category: 'IoT & Hardware',
            year: '2025',
            role: 'IoT & System Architect',
            shortDesc: 'Konsep perangkat presensi sidik jari genggam berbasis IoT yang terintegrasi ke Sistem Informasi Akademik untuk mencegah titip absen.',
            tags: ['ESP32', 'IoT', 'Biometric', 'Academic API'],
            problem: 'Sistem presensi mahasiswa berbasis tanda tangan atau QR code rentan disalahgunakan (titip absen), menurunkan validitas data kehadiran.',
            solution: 'Merancang perangkat genggam portabel dengan sensor sidik jari & ESP32 yang menyinkronkan kehadiran secara nirkabel ke Sistem Informasi Akademik Dosen.',
            highlights: [
                'Verifikasi biometrik real-time yang menghilangkan titip absen.',
                'Desain genggam portabel tanpa perlu instalasi permanen di tiap kelas.',
                'Integrasi langsung dengan portal akademik dosen.'
            ],
            simulationId: 'handheld-fingerprint',
            embedUrl: '',
            image: '',
            links: {
                repo: 'https://github.com',
                figma: '',
                demo: ''
            },
            svg: `
                <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#080E1D"/>
                    <rect x="115" y="16" width="90" height="108" rx="16" fill="#0F172A" stroke="#06B6D4" stroke-width="1.5"/>
                    <rect x="130" y="30" width="60" height="28" rx="4" fill="#1E293B" stroke="#334155"/>
                    <text x="160" y="47" fill="#10B981" font-family="monospace" font-size="8" text-anchor="middle">MATCHED</text>
                    <circle cx="160" cy="88" r="20" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 3"/>
                    <circle cx="160" cy="88" r="12" stroke="#06B6D4" stroke-width="1.5"/>
                    <circle cx="160" cy="88" r="4" fill="#10B981"/>
                </svg>
            `
        },
        {
            id: 'tiktok-bot',
            title: 'Automated TikTok Streak & Engagement Bot',
            category: 'Web & Automation',
            year: '2026',
            role: 'Python Automation Engineer',
            shortDesc: 'Bot otomasi berbasis Python & Playwright dengan Tkinter GUI, logging CSV, deteksi CAPTCHA + notifikasi Telegram, dan Windows Task Scheduler.',
            tags: ['Python', 'Playwright', 'Tkinter', 'Telegram API'],
            problem: 'Menjaga streak pesan harian ke banyak akun target secara manual memakan waktu dan rentan terlewat, sementara skrip biasa gagal saat muncul CAPTCHA.',
            solution: 'Membangun aplikasi desktop Python (Tkinter GUI) yang mengendalikan browser via Playwright, mencatat log ke CSV, dan mengirim alert real-time ke Telegram saat CAPTCHA terdeteksi.',
            highlights: [
                'Penjadwalan otomatis harian via Windows Task Scheduler.',
                'Logging CSV terstruktur untuk memantau status pengiriman tiap target.',
                'Integrasi Telegram Bot untuk penanganan CAPTCHA instan.'
            ],
            simulationId: 'tiktok-bot',
            embedUrl: '',
            image: '',
            links: {
                repo: 'https://github.com',
                figma: '',
                demo: ''
            },
            svg: `
                <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#080E1D"/>
                    <rect x="28" y="18" width="264" height="104" rx="10" fill="#0F172A" stroke="#334155" stroke-width="1.5"/>
                    <circle cx="44" cy="31" r="3.5" fill="#F43F5E"/>
                    <circle cx="56" cy="31" r="3.5" fill="#F59E0B"/>
                    <circle cx="68" cy="31" r="3.5" fill="#10B981"/>
                    <text x="44" y="58" fill="#10B981" font-family="monospace" font-size="10">&gt; playwright.run(streak_bot)</text>
                    <text x="44" y="76" fill="#94A3B8" font-family="monospace" font-size="9">[OK] Sent to 12/12 targets (CSV)</text>
                    <text x="44" y="94" fill="#06B6D4" font-family="monospace" font-size="9">[TG] Captcha Guard: Active</text>
                    <rect x="44" y="103" width="85" height="6" rx="3" fill="#10B981" fill-opacity="0.4"/>
                </svg>
            `
        },
        {
            id: 'fixhub-platform',
            title: 'FixHub Service Platform',
            category: 'UI/UX & Product',
            year: '2025',
            role: 'Product Concept & Designer',
            shortDesc: 'Konsep platform layanan perbaikan terintegrasi lengkap dengan Business Model Canvas, arsitektur layanan, dan pemetaan alur pengguna.',
            tags: ['Product Design', 'BMC', 'Figma', 'Architecture'],
            problem: 'Pencarian jasa teknisi perbaikan perangkat yang terpercaya dan transparan secara harga masih terfragmentasi.',
            solution: 'Merumuskan konsep platform FixHub dari nol mencakup Business Model Canvas (BMC), arsitektur layanan, hingga rancangan antarmuka pemesanan.',
            highlights: [
                'Dokumen Business Model Canvas yang komprehensif.',
                'Pemetaan user journey untuk pelanggan dan mitra teknisi.',
                'Siap dikembangkan ke tahap MVP aplikasi web.'
            ],
            simulationId: 'fixhub-platform',
            embedUrl: '',
            image: '',
            links: {
                repo: '',
                figma: 'https://figma.com',
                demo: ''
            },
            svg: `
                <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#080E1D"/>
                    <rect x="30" y="22" width="80" height="96" rx="8" fill="#1E293B" stroke="#06B6D4" stroke-width="1.2"/>
                    <rect x="120" y="22" width="80" height="44" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.2"/>
                    <rect x="120" y="74" width="80" height="44" rx="8" fill="#1E293B" stroke="#475569" stroke-width="1.2"/>
                    <rect x="210" y="22" width="80" height="96" rx="8" fill="#1E293B" stroke="#A855F7" stroke-width="1.2"/>
                    <text x="70" y="73" fill="#06B6D4" font-family="monospace" font-size="9" text-anchor="middle">PARTNERS</text>
                    <text x="160" y="48" fill="#10B981" font-family="monospace" font-size="9" text-anchor="middle">VALUE</text>
                    <text x="160" y="99" fill="#94A3B8" font-family="monospace" font-size="9" text-anchor="middle">CHANNELS</text>
                    <text x="250" y="73" fill="#C084FC" font-family="monospace" font-size="9" text-anchor="middle">USERS</text>
                </svg>
            `
        }
    ],

    // ---------------------------------------------------------
    // 6. PENGALAMAN, PENDIDIKAN & SERTIFIKASI
    // Tambah / kurangi objek di dalam array `items` sesuka hati!
    // Pilihan accent: 'emerald' | 'cyan'
    // ---------------------------------------------------------
    experience: {
        sectionLabel: '// 03. Experience & Certifications',
        heading: 'Pembelajaran & Kolaborasi',
        items: [
            {
                period: '2026',
                accent: 'emerald',
                title: 'Coding Camp 2026 — DBS Foundation',
                org: 'Cohort Participant',
                description: 'Program pelatihan intensif pengembangan perangkat lunak modern, praktik kolaborasi tim, dan proyek akhir berstandar industri.',
                credentialUrl: ''
            },
            {
                period: '2025 – 2026',
                accent: 'cyan',
                title: 'Sertifikasi Dicoding Indonesia',
                org: 'Web & JavaScript Track',
                description: 'Menyelesaikan kelas pemrograman web, JavaScript, dan dasar pengembangan aplikasi dengan studi kasus praktis.',
                credentialUrl: ''
            },
            {
                period: '2024 – Sekarang',
                accent: 'emerald',
                title: 'Mahasiswa Teknik Informatika',
                org: 'Undergraduate Student',
                description: 'Aktif mengeksplorasi riset Interaksi Manusia & Komputer (HCI), sistem tertanam (IoT), serta pengembangan aplikasi web.',
                credentialUrl: ''
            }
        ]
    },

    // ---------------------------------------------------------
    // 7. KONTAK & PENGIRIMAN FORM
    // ---------------------------------------------------------
    contact: {
        sectionLabel: '// 04. Contact',
        heading: 'Mari Berkolaborasi',
        description: 'Terbuka untuk kesempatan magang, proyek desain UI/UX, prototipe IoT, maupun pengembangan web. Kirim pesan langsung atau salin alamat email saya.',
        // Pilihan mode form:
        // - 'supabase'  : Pesan langsung masuk ke tab "Pesan" di panel admin (/admin). (Disarankan)
        // - 'mailto'    : Membuka aplikasi email pengirim dengan subjek & isi otomatis terisi (tanpa backend).
        // - 'formspree' : Mengirim langsung via AJAX ke endpoint Formspree Anda (isi formspreeEndpoint).
        // - 'demo'      : Hanya menampilkan notifikasi sukses (mode preview).
        formMode: 'supabase',
        formspreeEndpoint: '' // Contoh: 'https://formspree.io/f/xxxxxxx'
    }
};

