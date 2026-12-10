/* =========================================================
   REGISTRI SIMULASI INTERAKTIF PROYEK (MINI-WINDOW SANDBOX)
   =========================================================
   CARA MENAMBAH / MENGHAPUS SIMULASI:
   - Setiap key di `PROJECT_SIMULATIONS` terhubung ke `simulationId`
     pada item proyek di `data/portfolio-data.js`.
   - Jika Anda menambah proyek baru di `portfolio-data.js` TANPA membuat
     simulasi di sini, sistem OTOMATIS menampilkan preview gambar/iframe/ringkasan
     yang rapi — tidak akan error atau kosong!
   ========================================================= */

const PROJECT_SIMULATIONS = {
    // 1. YOUTUBE CLICKBAIT REPORTING SYSTEM
    'yt-clickbait': {
        addressBar: 'youtube.com/watch?v=hci-clickbait-demo',
        render(viewport, { showToast }) {
            const stats = { thumb: 54, irrelevant: 31, title: 15, total: 1240 };

            viewport.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    <div class="md:col-span-7 space-y-3">
                        <div class="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                            <div class="relative h-36 bg-gradient-to-br from-rose-600/30 via-slate-900 to-amber-500/20 flex flex-col items-center justify-center p-4 text-center border-b border-slate-800">
                                <span class="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-mono font-bold mb-2">VIRAL!!</span>
                                <p class="text-lg font-extrabold text-amber-300 tracking-tight">CARA CEPAT KAYA 1 DETIK!!</p>
                                <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">12:04</span>
                            </div>
                            <div class="p-3 flex items-center justify-between gap-2">
                                <div>
                                    <p class="text-xs font-bold text-slate-100">Rahasia Sukses Tanpa Kerja Keras (100% Work)</p>
                                    <p class="text-[11px] text-slate-400">Clickbait Channel &bull; 420K views</p>
                                </div>
                                <button id="yt-toggle-report" type="button" class="shrink-0 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono font-semibold transition-colors">
                                    Laporkan Clickbait
                                </button>
                            </div>
                        </div>

                        <div id="yt-report-form" class="hidden p-3.5 rounded-xl bg-slate-900 border border-slate-700 space-y-3 animate-card">
                            <p class="text-xs font-mono text-slate-200 font-semibold">Pilih alasan pelaporan:</p>
                            <div class="space-y-2 text-xs text-slate-300">
                                <label class="flex items-center gap-2 cursor-pointer"><input type="radio" name="yt-reason" value="thumb" checked class="accent-emerald-500"> Thumbnail palsu / manipulatif</label>
                                <label class="flex items-center gap-2 cursor-pointer"><input type="radio" name="yt-reason" value="irrelevant" class="accent-emerald-500"> Isi video tidak relevan</label>
                                <label class="flex items-center gap-2 cursor-pointer"><input type="radio" name="yt-reason" value="title" class="accent-emerald-500"> Judul menyesatkan</label>
                            </div>
                            <button id="yt-submit-report" type="button" class="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors">
                                Kirim Laporan
                            </button>
                        </div>
                    </div>

                    <div class="md:col-span-5 p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-mono text-emerald-400 font-semibold">Community Meter</span>
                            <span id="yt-total-count" class="text-xs font-mono text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">1,240 Pelapor</span>
                        </div>
                        <div class="space-y-3 text-xs font-mono">
                            <div class="space-y-1">
                                <div class="flex justify-between"><span class="text-slate-300">Thumbnail palsu</span><span id="yt-pct-thumb" class="text-rose-400">54%</span></div>
                                <div class="h-2 rounded-full bg-slate-800 overflow-hidden"><div id="yt-bar-thumb" class="h-full bg-rose-500 transition-all duration-500" style="width: 54%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between"><span class="text-slate-300">Isi tidak relevan</span><span id="yt-pct-irrel" class="text-amber-400">31%</span></div>
                                <div class="h-2 rounded-full bg-slate-800 overflow-hidden"><div id="yt-bar-irrel" class="h-full bg-amber-400 transition-all duration-500" style="width: 31%"></div></div>
                            </div>
                            <div class="space-y-1">
                                <div class="flex justify-between"><span class="text-slate-300">Judul menyesatkan</span><span id="yt-pct-title" class="text-cyan-400">15%</span></div>
                                <div class="h-2 rounded-full bg-slate-800 overflow-hidden"><div id="yt-bar-title" class="h-full bg-cyan-400 transition-all duration-500" style="width: 15%"></div></div>
                            </div>
                        </div>
                        <p class="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2.5">
                            Coba klik <strong class="text-slate-200">Laporkan Clickbait</strong> dan kirim laporan untuk melihat persentase berubah secara real-time.
                        </p>
                    </div>
                </div>
            `;

            const toggleBtn = document.getElementById('yt-toggle-report');
            const formEl = document.getElementById('yt-report-form');
            toggleBtn.addEventListener('click', () => formEl.classList.toggle('hidden'));

            document.getElementById('yt-submit-report').addEventListener('click', () => {
                const selected = document.querySelector('input[name="yt-reason"]:checked').value;
                stats.total += 1;
                if (selected === 'thumb') stats.thumb += 3;
                if (selected === 'irrelevant') stats.irrelevant += 3;
                if (selected === 'title') stats.title += 3;
                const sum = stats.thumb + stats.irrelevant + stats.title;
                const pThumb = Math.round((stats.thumb / sum) * 100);
                const pIrrel = Math.round((stats.irrelevant / sum) * 100);
                const pTitle = 100 - pThumb - pIrrel;

                document.getElementById('yt-total-count').textContent = `${stats.total.toLocaleString()} Pelapor`;
                document.getElementById('yt-pct-thumb').textContent = `${pThumb}%`;
                document.getElementById('yt-bar-thumb').style.width = `${pThumb}%`;
                document.getElementById('yt-pct-irrel').textContent = `${pIrrel}%`;
                document.getElementById('yt-bar-irrel').style.width = `${pIrrel}%`;
                document.getElementById('yt-pct-title').textContent = `${pTitle}%`;
                document.getElementById('yt-bar-title').style.width = `${pTitle}%`;

                showToast('Laporan clickbait tercatat! Persentase diperbarui.', 'success');
            });
        }
    },

    // 2. ULTRA-COMPACT INDUCTANCE TESTER & CUSTOM PCB
    'pcb-inductance': {
        addressBar: 'easyeda-pro://inductance-tester-lm358dr.epro',
        render(viewport) {
            viewport.innerHTML = `
                <div class="space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="inline-flex rounded-lg bg-slate-900 p-1 border border-slate-800 text-xs font-mono">
                            <button id="pcb-view-2d" type="button" class="px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold">PCB Layout (2D)</button>
                            <button id="pcb-view-sch" type="button" class="px-3 py-1 rounded-md text-slate-400 hover:text-white">Skematik (LM358DR)</button>
                        </div>
                        <span id="pcb-part-spec" class="text-[11px] font-mono text-cyan-400 bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
                            Klik pad/komponen untuk inspeksi
                        </span>
                    </div>

                    <div class="rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col sm:flex-row items-center gap-5">
                        <div id="pcb-svg-stage" class="w-full sm:w-3/5 h-40 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center relative overflow-hidden"></div>

                        <div class="w-full sm:w-2/5 space-y-3 font-mono">
                            <div class="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                                <div class="flex justify-between text-[11px] text-slate-400"><span>Induktansi (Lx):</span><span id="pcb-val-uh" class="text-emerald-400 font-bold">220 µH</span></div>
                                <div class="flex justify-between text-[11px] text-slate-400"><span>Frekuensi Osilasi:</span><span id="pcb-val-freq" class="text-cyan-400 font-bold">339.3 kHz</span></div>
                                <div class="flex items-center justify-between pt-1 text-[11px]">
                                    <span class="text-slate-400">Status LED:</span>
                                    <span class="inline-flex items-center gap-1.5">
                                        <span id="pcb-led-dot" class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]"></span>
                                        <span id="pcb-led-label" class="text-emerald-300">OK (Normal)</span>
                                    </span>
                                </div>
                            </div>
                            <div class="space-y-1">
                                <label for="pcb-slider" class="text-[11px] text-slate-300 flex justify-between">
                                    <span>Uji Induktor (µH)</span><span>10 - 1000 µH</span>
                                </label>
                                <input id="pcb-slider" name="pcb-slider" type="range" min="10" max="1000" value="220" class="w-full accent-emerald-500 cursor-pointer">
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const stage = document.getElementById('pcb-svg-stage');
            const specEl = document.getElementById('pcb-part-spec');
            const btn2d = document.getElementById('pcb-view-2d');
            const btnSch = document.getElementById('pcb-view-sch');

            function drawBoard(mode) {
                if (mode === '2d') {
                    stage.innerHTML = `
                        <svg viewBox="0 0 280 120" class="w-full h-full">
                            <rect x="20" y="18" width="240" height="84" rx="10" fill="#064E3B" fill-opacity="0.45" stroke="#10B981" stroke-width="1.5"/>
                            <path d="M40 45 H105 L120 60 H180 L195 45 H235" stroke="#10B981" stroke-width="2" fill="none"/>
                            <path d="M40 75 H115 L128 60" stroke="#06B6D4" stroke-width="1.5" fill="none"/>
                            <g class="cursor-pointer" data-spec="U1: LM358DR Dual Op-Amp (SOIC-8)">
                                <rect x="118" y="38" width="44" height="44" rx="4" fill="#0F172A" stroke="#34D399" stroke-width="1.8"/>
                                <text x="140" y="63" fill="#34D399" font-family="monospace" font-size="9" text-anchor="middle">LM358</text>
                            </g>
                            <circle class="cursor-pointer" data-spec="TP1: Probe Induktor (+Lx)" cx="40" cy="45" r="6" fill="#F59E0B" stroke="#FEF3C7" stroke-width="1.5"/>
                            <circle class="cursor-pointer" data-spec="TP2: Probe Ground (GND)" cx="40" cy="75" r="6" fill="#F59E0B" stroke="#FEF3C7" stroke-width="1.5"/>
                            <rect class="cursor-pointer" data-spec="C1: 100nF Tank Capacitor (0805)" x="195" y="37" width="14" height="16" rx="2" fill="#06B6D4"/>
                            <circle class="cursor-pointer" data-spec="D1: Indicator LED (Emerald)" cx="235" cy="45" r="5" fill="#10B981"/>
                        </svg>
                    `;
                } else {
                    stage.innerHTML = `
                        <svg viewBox="0 0 280 120" class="w-full h-full">
                            <line x1="25" y1="60" x2="80" y2="60" stroke="#06B6D4" stroke-width="1.5"/>
                            <polygon class="cursor-pointer" data-spec="U1A: Comparator Stage (LM358DR)" points="80,35 80,85 130,60" fill="#0F172A" stroke="#10B981" stroke-width="1.8"/>
                            <line x1="130" y1="60" x2="190" y2="60" stroke="#10B981" stroke-width="1.5"/>
                            <path class="cursor-pointer" data-spec="Lx: Tested Inductor Coil" d="M190 60 Q198 42 206 60 Q214 42 222 60 Q230 42 238 60" stroke="#F59E0B" stroke-width="2" fill="none"/>
                            <line x1="238" y1="60" x2="260" y2="60" stroke="#94A3B8" stroke-width="1.5"/>
                            <text x="100" y="63" fill="#34D399" font-family="monospace" font-size="8" text-anchor="middle">OP-AMP</text>
                            <text x="214" y="82" fill="#F59E0B" font-family="monospace" font-size="9" text-anchor="middle">Lx (Test)</text>
                        </svg>
                    `;
                }
                stage.querySelectorAll('[data-spec]').forEach(el => {
                    el.addEventListener('click', () => { specEl.textContent = el.dataset.spec; });
                    el.addEventListener('mouseenter', () => { specEl.textContent = el.dataset.spec; });
                });
            }

            drawBoard('2d');
            btn2d.addEventListener('click', () => {
                drawBoard('2d');
                btn2d.className = 'px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold';
                btnSch.className = 'px-3 py-1 rounded-md text-slate-400 hover:text-white';
            });
            btnSch.addEventListener('click', () => {
                drawBoard('sch');
                btnSch.className = 'px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold';
                btn2d.className = 'px-3 py-1 rounded-md text-slate-400 hover:text-white';
            });

            document.getElementById('pcb-slider').addEventListener('input', (e) => {
                const uh = parseInt(e.target.value, 10);
                const freqKHz = (1 / (2 * Math.PI * Math.sqrt((uh * 1e-6) * 1e-9)) / 1000).toFixed(1);
                document.getElementById('pcb-val-uh').textContent = `${uh} µH`;
                document.getElementById('pcb-val-freq').textContent = `${freqKHz} kHz`;
                const ledDot = document.getElementById('pcb-led-dot');
                const ledLabel = document.getElementById('pcb-led-label');
                if (uh > 750) {
                    ledDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_#F59E0B]';
                    ledLabel.textContent = 'High Inductance';
                    ledLabel.className = 'text-amber-300';
                } else {
                    ledDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]';
                    ledLabel.textContent = 'OK (Normal)';
                    ledLabel.className = 'text-emerald-300';
                }
            });
        }
    },

    // 3. HANDHELD FINGERPRINT ATTENDANCE SYSTEM
    'handheld-fingerprint': {
        addressBar: 'iot-device://esp32-biometric-scanner.local',
        render(viewport, { showToast, registerTimeout }) {
            const students = [
                { nim: '50423101', name: 'Ragastya Arie C.P.' },
                { nim: '50423118', name: 'Nadia Kusuma' },
                { nim: '50423142', name: 'Bima Pratama' },
                { nim: '50423175', name: 'Siti Rahmawati' }
            ];
            let scanIdx = 0;
            let isScanning = false;

            viewport.innerHTML = `
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    <div class="sm:col-span-5 mx-auto w-52 rounded-2xl bg-slate-900 border-2 border-slate-700 p-4 space-y-3 shadow-xl">
                        <div class="flex justify-between items-center text-[10px] font-mono text-slate-400">
                            <span>ESP32-BIO</span><span class="text-emerald-400">WiFi OK</span>
                        </div>
                        <div id="fp-oled" class="h-16 rounded-lg bg-slate-950 border border-cyan-500/40 p-2 font-mono text-[11px] flex flex-col justify-center items-center text-center text-cyan-300">
                            <span>READY TO SCAN</span>
                            <span class="text-[9px] text-slate-500">Tempelkan jari...</span>
                        </div>
                        <button id="fp-scan-btn" type="button" class="relative w-24 h-24 mx-auto rounded-full bg-slate-950 border-2 border-emerald-500/50 hover:border-emerald-400 flex flex-col items-center justify-center gap-1 text-emerald-400 transition-all overflow-hidden group">
                            <div id="fp-beam" class="hidden scan-beam"></div>
                            <i data-lucide="fingerprint" class="w-10 h-10 group-hover:scale-105 transition-transform"></i>
                            <span class="text-[9px] font-mono">SCAN</span>
                        </button>
                    </div>

                    <div class="sm:col-span-7 space-y-2.5">
                        <div class="flex items-center justify-between">
                            <h4 class="text-xs font-mono font-bold text-slate-200">Sistem Informasi Akademik (Live Sync)</h4>
                            <span class="text-[10px] font-mono text-emerald-400">Status: Connected</span>
                        </div>
                        <div class="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
                            <table class="w-full text-left text-xs font-mono">
                                <thead class="bg-slate-950 text-slate-400 text-[10px]">
                                    <tr><th class="p-2.5">NIM</th><th class="p-2.5">Nama</th><th class="p-2.5">Waktu</th></tr>
                                </thead>
                                <tbody id="fp-log-body" class="divide-y divide-slate-800/80 text-slate-300">
                                    <tr><td class="p-2.5 text-cyan-400">50423099</td><td class="p-2.5">Andi Wijaya</td><td class="p-2.5 text-emerald-400">08:01:12</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <p class="text-[11px] text-slate-400">Klik tombol sensor <strong class="text-emerald-400">SCAN</strong> di perangkat untuk menyimulasikan verifikasi biometrik &amp; sinkronisasi presensi.</p>
                    </div>
                </div>
            `;
            refreshIcons();

            document.getElementById('fp-scan-btn').addEventListener('click', () => {
                if (isScanning) return;
                isScanning = true;

                const oled = document.getElementById('fp-oled');
                const beam = document.getElementById('fp-beam');
                beam.classList.remove('hidden');
                oled.innerHTML = `<span class="text-amber-300 animate-pulse">SCANNING...</span><span class="text-[9px] text-slate-400">Verifying template</span>`;

                registerTimeout(() => {
                    isScanning = false;
                    beam.classList.add('hidden');
                    const student = students[scanIdx % students.length];
                    scanIdx++;
                    const now = new Date().toLocaleTimeString('id-ID', { hour12: false });
                    oled.innerHTML = `<span class="text-emerald-400 font-bold">MATCHED!</span><span class="text-[10px] text-slate-200">${student.nim}</span>`;

                    const row = document.createElement('tr');
                    row.className = 'bg-emerald-500/10 animate-card';
                    row.innerHTML = `<td class="p-2.5 text-cyan-400">${student.nim}</td><td class="p-2.5">${student.name}</td><td class="p-2.5 text-emerald-400">${now}</td>`;
                    document.getElementById('fp-log-body').prepend(row);
                    showToast(`Presensi ${student.name} tersinkronisasi!`, 'success');
                }, 900);
            });
        }
    },

    // 4. AUTOMATED TIKTOK STREAK & ENGAGEMENT BOT
    'tiktok-bot': {
        addressBar: 'python://tiktok_streak_bot_gui.py (Playwright)',
        render(viewport, { showToast, registerInterval }) {
            viewport.innerHTML = `
                <div class="space-y-4 font-mono">
                    <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div class="flex items-center gap-2">
                            <button id="bot-run-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors">
                                &blacktriangleright; Jalankan Bot Streak
                            </button>
                            <button id="bot-captcha-btn" type="button" class="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs transition-colors">
                                Simulasi CAPTCHA
                            </button>
                        </div>
                        <div class="text-xs text-slate-300">
                            CSV Logged: <span id="bot-csv-count" class="text-emerald-400 font-bold">0/5</span>
                        </div>
                    </div>

                    <div class="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div id="bot-progress" class="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300" style="width: 0%"></div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
                        <div id="bot-console" class="md:col-span-8 h-40 overflow-y-auto p-3 rounded-xl bg-black/80 border border-slate-800 text-[11px] space-y-1 text-slate-300">
                            <div class="text-slate-500">[SYSTEM] Playwright Headless Engine Ready.</div>
                            <div class="text-slate-500">[CSV] Loaded 5 target followers from targets.csv</div>
                        </div>
                        <div id="bot-tg-alert" class="md:col-span-4 p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-center items-center text-center space-y-2">
                            <i data-lucide="send" class="w-6 h-6 text-slate-600"></i>
                            <p class="text-[11px] text-slate-500">Telegram Guard standby. Tidak ada alert CAPTCHA.</p>
                        </div>
                    </div>
                </div>
            `;
            refreshIcons();

            const consoleEl = document.getElementById('bot-console');
            const progEl = document.getElementById('bot-progress');
            const csvEl = document.getElementById('bot-csv-count');
            const tgEl = document.getElementById('bot-tg-alert');
            let step = 0;
            let botInterval = null;
            const targets = ['@dina.dev', '@rizky_ui', '@fajar.iot', '@citra_k', '@arif.py'];

            function logLine(text, color = 'text-slate-300') {
                const div = document.createElement('div');
                div.className = color;
                div.textContent = text;
                consoleEl.appendChild(div);
                consoleEl.scrollTop = consoleEl.scrollHeight;
            }

            document.getElementById('bot-run-btn').addEventListener('click', () => {
                if (botInterval) clearInterval(botInterval);
                step = 0;
                csvEl.textContent = '0/5';
                progEl.style.width = '0%';
                logLine('> Launching Chromium via Playwright...', 'text-cyan-400');

                botInterval = registerInterval(() => {
                    if (step < targets.length) {
                        logLine(`[OK] Sent daily streak to ${targets[step]} -> saved to log.csv`, 'text-emerald-400');
                        step++;
                        csvEl.textContent = `${step}/5`;
                        progEl.style.width = `${(step / 5) * 100}%`;
                    } else {
                        logLine('[DONE] All 5 streaks completed cleanly!', 'text-emerald-300 font-bold');
                        clearInterval(botInterval);
                    }
                }, 650);
            });

            document.getElementById('bot-captcha-btn').addEventListener('click', () => {
                if (botInterval) clearInterval(botInterval);
                logLine('[WARN] Verification prompt detected! Pausing automation...', 'text-amber-400');
                logLine('[TG] Sending alert to @ragastya_bot...', 'text-cyan-400');
                tgEl.className = 'md:col-span-4 p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/50 flex flex-col justify-center space-y-1.5 animate-card';
                tgEl.innerHTML = `
                    <div class="flex items-center gap-1.5 text-cyan-400 text-xs font-bold"><i data-lucide="bell-ring" class="w-4 h-4"></i> Telegram Alert</div>
                    <p class="text-[11px] text-slate-200 text-left">Bot dijeda: Verifikasi manual dibutuhkan pada sesi aktif.</p>
                `;
                refreshIcons();
                showToast('Notifikasi Telegram berhasil disimulasikan!', 'info');
            });
        }
    },

    // 5. FIXHUB SERVICE PLATFORM
    'fixhub-platform': {
        addressBar: 'https://fixhub.app/estimate-prototype',
        render(viewport) {
            viewport.innerHTML = `
                <div class="space-y-4">
                    <div class="inline-flex rounded-lg bg-slate-900 p-1 border border-slate-800 text-xs font-mono">
                        <button id="fh-tab-app" type="button" class="px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold">Prototipe Aplikasi</button>
                        <button id="fh-tab-bmc" type="button" class="px-3 py-1 rounded-md text-slate-400 hover:text-white">Business Model Canvas</button>
                    </div>

                    <div id="fh-view-app" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="space-y-3">
                            <div class="space-y-1">
                                <label for="fh-device" class="text-xs font-mono text-slate-400">1. Pilih Perangkat</label>
                                <select id="fh-device" name="fh-device" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100">
                                    <option value="Laptop">Laptop / Notebook</option>
                                    <option value="HP">Smartphone</option>
                                    <option value="PCB">Modul Elektronik / PCB</option>
                                </select>
                            </div>
                            <div class="space-y-1">
                                <label for="fh-issue" class="text-xs font-mono text-slate-400">2. Jenis Kerusakan</label>
                                <select id="fh-issue" name="fh-issue" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100">
                                    <option value="150000">Ganti Baterai / Power</option>
                                    <option value="350000">Layar / Display Bermasalah</option>
                                    <option value="250000">Troubleshooting Motherboard / Solder</option>
                                </select>
                            </div>
                            <button id="fh-calc-btn" type="button" class="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors">
                                Cek Estimasi &amp; Teknisi
                            </button>
                        </div>
                        <div id="fh-result" class="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-center space-y-2 font-mono text-xs">
                            <span class="text-slate-500">Pilih perangkat &amp; kerusakan untuk melihat estimasi biaya transparan.</span>
                        </div>
                    </div>

                    <div id="fh-view-bmc" class="hidden space-y-3">
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                            <button type="button" data-bmc="Bermitra dengan teknisi lokal terverifikasi & toko sparepart resmi." class="fh-bmc-card p-3 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 text-left">Key Partners</button>
                            <button type="button" data-bmc="Estimasi harga transparan di awal, garansi servis 30 hari, & pelacakan real-time." class="fh-bmc-card p-3 rounded-lg bg-slate-900 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 text-left">Value Prop.</button>
                            <button type="button" data-bmc="Mahasiswa, pekerja remote, dan pengguna perangkat elektronik harian." class="fh-bmc-card p-3 rounded-lg bg-slate-900 border border-purple-500/40 text-purple-300 hover:bg-purple-500/10 text-left">Customer Seg.</button>
                            <button type="button" data-bmc="Komisi per transaksi servis (10%) & paket langganan maintenance." class="fh-bmc-card p-3 rounded-lg bg-slate-900 border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-left">Revenue Stream</button>
                        </div>
                        <div id="fh-bmc-detail" class="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                            Klik salah satu blok Business Model Canvas di atas untuk melihat detail strateginya.
                        </div>
                    </div>
                </div>
            `;

            const appBtn = document.getElementById('fh-tab-app');
            const bmcBtn = document.getElementById('fh-tab-bmc');
            const appView = document.getElementById('fh-view-app');
            const bmcView = document.getElementById('fh-view-bmc');

            appBtn.addEventListener('click', () => {
                appView.classList.remove('hidden');
                bmcView.classList.add('hidden');
                appBtn.className = 'px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold';
                bmcBtn.className = 'px-3 py-1 rounded-md text-slate-400 hover:text-white';
            });
            bmcBtn.addEventListener('click', () => {
                bmcView.classList.remove('hidden');
                appView.classList.add('hidden');
                bmcBtn.className = 'px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-semibold';
                appBtn.className = 'px-3 py-1 rounded-md text-slate-400 hover:text-white';
            });

            document.getElementById('fh-calc-btn').addEventListener('click', () => {
                const dev = document.getElementById('fh-device').value;
                const price = parseInt(document.getElementById('fh-issue').value, 10);
                document.getElementById('fh-result').innerHTML = `
                    <span class="text-emerald-400 font-bold">Estimasi Siap (${dev})</span>
                    <div class="text-lg font-extrabold text-slate-50">Rp ${price.toLocaleString('id-ID')}</div>
                    <div class="text-cyan-400 text-[11px]">3 Teknisi Terverifikasi tersedia di Depok (&plusmn;25 mnt)</div>
                `;
            });

            document.querySelectorAll('.fh-bmc-card').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.getElementById('fh-bmc-detail').textContent = btn.dataset.bmc;
                });
            });
        }
    }
};

