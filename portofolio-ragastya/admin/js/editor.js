/* =========================================================
   EDITOR — edit seluruh isi porto tanpa menyentuh kode
   ========================================================= */
(function () {
    const { sb, esc, $, icons, fmtDate } = Admin;
    const BUCKET = 'portfolio-assets';
    const LOCAL_DATA = typeof PORTFOLIO_DATA !== 'undefined' ? PORTFOLIO_DATA : {};

    let draft = null;
    let published = null;
    let publishedAt = null;
    let dirty = false;
    let currentTab = 'profile';
    let loaded = false;

    const clone = obj => JSON.parse(JSON.stringify(obj || {}));

    // ---------------------------------------------------------
    // SKEMA FORM (label ramah, bukan nama variabel)
    // ---------------------------------------------------------
    const ACCENT2 = ['emerald', 'cyan'];
    const ACCENT3 = ['emerald', 'cyan', 'slate'];
    const ACCENT_SKILL = ['emerald', 'cyan', 'teal'];
    const ICONS = ['github', 'linkedin', 'instagram', 'figma', 'globe', 'mail', 'youtube', 'twitter', 'dribbble', 'book-open', 'link'];

    const SECTIONS = [
        {
            id: 'profile', title: 'Profil & Hero', icon: 'user', path: 'profile', fields: [
                { k: 'firstName', label: 'Nama depan / tengah', type: 'text' },
                { k: 'highlightLastName', label: 'Nama belakang (warna gradien)', type: 'text' },
                { k: 'initials', label: 'Inisial (jika tanpa foto)', type: 'text' },
                { k: 'badgeId', label: 'Badge ID', type: 'text' },
                { k: 'location', label: 'Lokasi', type: 'text' },
                { k: 'email', label: 'Email', type: 'text' },
                { k: 'availabilityText', label: 'Status ketersediaan', type: 'text', full: true },
                { k: 'roles', label: 'Teks berganti (typewriter)', type: 'lines', hint: '1 baris = 1 peran', full: true },
                { k: 'heroSummaryHtml', label: 'Ringkasan hero (boleh HTML)', type: 'html', full: true, hint: 'Tebalkan kata dengan <strong class="text-slate-100">kata</strong>' },
                { k: 'avatarUrl', label: 'Foto profil', type: 'image', folder: 'profile', full: true },
                { k: 'cvUrl', label: 'File CV (PDF)', type: 'file', folder: 'cv', accept: '.pdf,application/pdf', full: true },
                { k: 'cvFileName', label: 'Nama file CV saat diunduh', type: 'text' },
                { k: 'enablePhotoUploadPreview', label: 'Tampilkan tombol "Ganti Foto" untuk pengunjung', type: 'bool', hint: 'Sebaiknya OFF saat web sudah dibagikan' },
                { k: 'floatingBadges', label: 'Badge melayang di foto', type: 'group', full: true, fields: [
                    { k: 'topRight', label: 'Kanan atas', type: 'text' },
                    { k: 'bottomLeft', label: 'Kiri bawah', type: 'text' }
                ] },
                { k: 'stats', label: 'Statistik singkat', type: 'array', full: true, itemTitle: it => `${it.target || 0}${it.suffix || ''} ${it.label || ''}`,
                    newItem: () => ({ target: 0, suffix: '+', label: 'Baru', colorClass: 'text-slate-100' }), fields: [
                        { k: 'target', label: 'Angka', type: 'number' },
                        { k: 'suffix', label: 'Akhiran (+, %, dll)', type: 'text' },
                        { k: 'label', label: 'Label', type: 'text' },
                        { k: 'colorClass', label: 'Warna', type: 'select', options: ['text-slate-100', 'text-emerald-400', 'text-cyan-400', 'text-amber-400'] }
                    ] }
            ]
        },
        {
            id: 'about', title: 'About & Skill', icon: 'sparkles', path: 'about', fields: [
                { k: 'sectionLabel', label: 'Label section', type: 'text' },
                { k: 'heading', label: 'Judul', type: 'text' },
                { k: 'paragraphsHtml', label: 'Paragraf (boleh HTML)', type: 'stringArray', full: true },
                { k: 'socials', label: 'Sosial media', type: 'array', full: true, itemTitle: it => `${it.label || 'Link'} — ${it.url || ''}`,
                    newItem: () => ({ label: 'Instagram', url: 'https://instagram.com/', icon: 'instagram', hoverBorder: 'hover:border-emerald-500/50' }), fields: [
                        { k: 'label', label: 'Nama', type: 'text' },
                        { k: 'url', label: 'URL', type: 'text' },
                        { k: 'icon', label: 'Ikon', type: 'select', options: ICONS, allowCustom: true },
                        { k: 'iconColor', label: 'Warna ikon (class, opsional)', type: 'text', placeholder: 'text-cyan-400' }
                    ] },
                { k: 'skillsNote', label: 'Catatan skill', type: 'text', full: true },
                { k: 'skills', label: 'Skill bar', type: 'array', full: true, itemTitle: it => `${it.name || 'Skill'} — ${it.percent || 0}%`,
                    newItem: () => ({ name: 'Skill baru', percent: 80, accent: 'emerald' }), fields: [
                        { k: 'name', label: 'Nama skill', type: 'text' },
                        { k: 'percent', label: 'Persentase (0-100)', type: 'number' },
                        { k: 'accent', label: 'Warna', type: 'select', options: ACCENT_SKILL }
                    ] },
                { k: 'githubHeatmap', label: 'Kartu aktivitas GitHub', type: 'group', full: true, fields: [
                    { k: 'username', label: 'Username GitHub', type: 'text' },
                    { k: 'weeksToShow', label: 'Jumlah minggu', type: 'number' },
                    { k: 'isSimulatedNote', label: 'Catatan', type: 'text' }
                ] }
            ]
        },
        {
            id: 'projects', title: 'Proyek', icon: 'layers', path: null, fields: [
                { k: 'projects', label: 'Daftar proyek', type: 'array', full: true, itemTitle: it => `${it.title || 'Proyek tanpa judul'} · ${it.category || ''} · ${it.year || ''}`,
                    newItem: () => ({ id: `proyek-${Date.now().toString(36)}`, title: 'Proyek Baru', category: 'Web & Automation', year: String(new Date().getFullYear()), role: '', shortDesc: '', tags: [], problem: '', solution: '', highlights: [], simulationId: '', embedUrl: '', image: '', links: { repo: '', figma: '', demo: '' }, svg: '' }),
                    fields: [
                        { k: 'title', label: 'Judul proyek', type: 'text' },
                        { k: 'category', label: 'Kategori (tombol filter otomatis)', type: 'text' },
                        { k: 'year', label: 'Tahun', type: 'text' },
                        { k: 'role', label: 'Peran Anda', type: 'text' },
                        { k: 'shortDesc', label: 'Deskripsi singkat (di kartu)', type: 'textarea', full: true },
                        { k: 'tags', label: 'Tag / teknologi', type: 'tags', full: true, hint: 'Pisahkan dengan koma' },
                        { k: 'problem', label: 'Masalah', type: 'textarea', full: true },
                        { k: 'solution', label: 'Solusi', type: 'textarea', full: true },
                        { k: 'highlights', label: 'Poin pencapaian', type: 'lines', full: true, hint: '1 baris = 1 poin' },
                        { k: 'image', label: 'Gambar thumbnail', type: 'image', folder: 'projects', full: true, hint: 'Kosongkan untuk memakai SVG / thumbnail otomatis' },
                        { k: 'links', label: 'Tautan', type: 'group', full: true, fields: [
                            { k: 'repo', label: 'Repository (GitHub)', type: 'text' },
                            { k: 'demo', label: 'Live demo', type: 'text' },
                            { k: 'figma', label: 'Figma', type: 'text' }
                        ] },
                        { k: 'embedUrl', label: 'URL embed (Figma / YouTube / web)', type: 'text', full: true },
                        { k: 'id', label: 'ID unik (tanpa spasi)', type: 'text' },
                        { k: 'simulationId', label: 'ID simulasi (js/simulations.js)', type: 'text' },
                        { k: 'svg', label: 'Kode SVG thumbnail (lanjutan)', type: 'code', full: true }
                    ] }
            ]
        },
        {
            id: 'projectsSection', title: 'Judul Section Proyek', icon: 'heading', path: 'projectsSection', fields: [
                { k: 'sectionLabel', label: 'Label section', type: 'text' },
                { k: 'heading', label: 'Judul', type: 'text' },
                { k: 'subtitleHtml', label: 'Subjudul (boleh HTML)', type: 'html', full: true }
            ]
        },
        {
            id: 'experience', title: 'Pengalaman & Sertifikat', icon: 'award', path: 'experience', fields: [
                { k: 'sectionLabel', label: 'Label section', type: 'text' },
                { k: 'heading', label: 'Judul', type: 'text' },
                { k: 'items', label: 'Daftar pengalaman', type: 'array', full: true, itemTitle: it => `${it.period || ''} — ${it.title || 'Pengalaman'}`,
                    newItem: () => ({ period: String(new Date().getFullYear()), accent: 'emerald', title: 'Pengalaman baru', org: '', description: '', credentialUrl: '' }), fields: [
                        { k: 'title', label: 'Judul', type: 'text' },
                        { k: 'org', label: 'Organisasi / peran', type: 'text' },
                        { k: 'period', label: 'Periode', type: 'text' },
                        { k: 'accent', label: 'Warna', type: 'select', options: ACCENT2 },
                        { k: 'description', label: 'Deskripsi', type: 'textarea', full: true },
                        { k: 'credentialUrl', label: 'Link sertifikat / kredensial', type: 'text', full: true }
                    ] }
            ]
        },
        {
            id: 'marquee', title: 'Tech Stack Berjalan', icon: 'move-horizontal', path: null, fields: [
                { k: 'marquee', label: 'Item marquee', type: 'array', full: true, itemTitle: it => it.label || 'Item', newItem: () => ({ label: 'Teknologi baru', accent: 'emerald' }), fields: [
                    { k: 'label', label: 'Teks', type: 'text' },
                    { k: 'accent', label: 'Warna', type: 'select', options: ACCENT3 }
                ] }
            ]
        },
        {
            id: 'contact', title: 'Kontak', icon: 'mail', path: 'contact', fields: [
                { k: 'sectionLabel', label: 'Label section', type: 'text' },
                { k: 'heading', label: 'Judul', type: 'text' },
                { k: 'description', label: 'Deskripsi', type: 'textarea', full: true },
                { k: 'formMode', label: 'Cara kirim pesan', type: 'select', options: ['supabase', 'mailto', 'formspree', 'demo'], hint: 'supabase = pesan masuk ke tab "Pesan" di panel ini' },
                { k: 'formspreeEndpoint', label: 'Endpoint Formspree (opsional)', type: 'text' }
            ]
        },
        {
            id: 'meta', title: 'SEO & Branding', icon: 'search', path: 'meta', fields: [
                { k: 'siteTitle', label: 'Judul tab browser / Google', type: 'text', full: true },
                { k: 'description', label: 'Deskripsi SEO', type: 'textarea', full: true },
                { k: 'brandPrefix', label: 'Logo teks (awal)', type: 'text' },
                { k: 'brandAccent', label: 'Logo teks (warna)', type: 'text' },
                { k: 'copyrightYear', label: 'Tahun copyright', type: 'text' },
                { k: 'footerTagline', label: 'Tagline footer', type: 'text' }
            ]
        },
        { id: 'json', title: 'JSON (Lanjutan)', icon: 'braces', custom: true }
    ];

    // ---------------------------------------------------------
    // STATUS DIRTY
    // ---------------------------------------------------------
    function setDirty(value) {
        dirty = value;
        $('#dirty-badge').classList.toggle('hidden', !dirty);
        const status = $('#editor-status');
        if (dirty) status.innerHTML = '<span class="text-amber-400">● Ada perubahan yang belum dipublikasikan</span>';
        else status.textContent = publishedAt ? `Terakhir dipublikasikan: ${fmtDate(publishedAt)}` : 'Belum pernah dipublikasikan ke cloud';
    }
    const changed = () => setDirty(true);

    // ---------------------------------------------------------
    // FIELD RENDERER
    // ---------------------------------------------------------
    function el(tag, cls, html) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }

    function labelEl(f) {
        return el('span', 'lbl', esc(f.label));
    }

    function hintEl(f) {
        return f.hint ? el('span', 'hint', esc(f.hint)) : null;
    }

    async function uploadFile(file, folder) {
        const safe = file.name.replace(/[^a-z0-9.\-_]/gi, '_').toLowerCase();
        const path = `${folder}/${Date.now()}-${safe}`;
        const { error } = await sb.storage.from(BUCKET).upload(path, file, { upsert: false, cacheControl: '3600', contentType: file.type || undefined });
        if (error) throw error;
        return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }

    function renderFields(fields, obj) {
        const grid = el('div', 'field-grid');
        fields.forEach(f => grid.appendChild(renderField(f, obj)));
        return grid;
    }

    function renderField(f, obj) {
        const wrap = el('label', `field ${f.full ? 'field-full' : ''}`);
        const value = obj[f.k];

        switch (f.type) {
            case 'text':
            case 'number': {
                wrap.appendChild(labelEl(f));
                const input = el('input', 'inp');
                input.type = f.type === 'number' ? 'number' : 'text';
                input.value = value == null ? '' : value;
                if (f.placeholder) input.placeholder = f.placeholder;
                input.addEventListener('input', () => {
                    obj[f.k] = f.type === 'number' ? (input.value === '' ? 0 : Number(input.value)) : input.value;
                    changed();
                    if (f.onInput) f.onInput();
                });
                wrap.appendChild(input);
                break;
            }
            case 'textarea':
            case 'html':
            case 'code': {
                wrap.appendChild(labelEl(f));
                const ta = el('textarea', `inp ${f.type !== 'textarea' ? 'mono' : ''}`);
                ta.value = value == null ? '' : String(value).replace(/^\n+|\s+$/g, '');
                if (f.type === 'code') ta.rows = 6;
                ta.addEventListener('input', () => { obj[f.k] = ta.value; changed(); });
                wrap.appendChild(ta);
                break;
            }
            case 'lines': {
                wrap.appendChild(labelEl(f));
                const ta = el('textarea', 'inp');
                ta.value = (value || []).join('\n');
                ta.addEventListener('input', () => { obj[f.k] = ta.value.split('\n').map(s => s.trim()).filter(Boolean); changed(); });
                wrap.appendChild(ta);
                break;
            }
            case 'tags': {
                wrap.appendChild(labelEl(f));
                const input = el('input', 'inp');
                input.value = (value || []).join(', ');
                input.addEventListener('input', () => { obj[f.k] = input.value.split(',').map(s => s.trim()).filter(Boolean); changed(); });
                wrap.appendChild(input);
                break;
            }
            case 'select': {
                wrap.appendChild(labelEl(f));
                const opts = [...f.options];
                if (value && !opts.includes(value)) opts.unshift(value);
                const sel = el('select', 'inp');
                sel.innerHTML = opts.map(o => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(o)}</option>`).join('');
                sel.addEventListener('change', () => { obj[f.k] = sel.value; changed(); });
                wrap.appendChild(sel);
                break;
            }
            case 'bool': {
                const row = el('div', 'flex items-center gap-3 py-2');
                const sw = el('div', `switch ${value ? 'on' : ''}`);
                sw.addEventListener('click', e => {
                    e.preventDefault();
                    obj[f.k] = !obj[f.k];
                    sw.classList.toggle('on', obj[f.k]);
                    changed();
                });
                row.appendChild(sw);
                row.appendChild(el('span', 'text-sm text-slate-300', esc(f.label)));
                const w = el('div', `field ${f.full ? 'field-full' : ''}`);
                w.appendChild(row);
                const h = hintEl(f);
                if (h) w.appendChild(h);
                return w;
            }
            case 'image':
            case 'file': {
                const w = el('div', `field ${f.full ? 'field-full' : ''}`);
                w.appendChild(labelEl(f));
                const row = el('div', 'flex flex-col sm:flex-row gap-2');
                const input = el('input', 'inp');
                input.placeholder = 'URL atau unggah file →';
                input.value = value || '';
                const fileInput = el('input');
                fileInput.type = 'file';
                fileInput.accept = f.type === 'image' ? 'image/*' : (f.accept || '*');
                fileInput.className = 'hidden';
                const btn = el('button', 'btn-ghost text-xs shrink-0', '<i data-lucide="upload" class="w-4 h-4"></i> Unggah');
                btn.type = 'button';
                const clearBtn = el('button', 'btn-ghost text-xs shrink-0', '<i data-lucide="x" class="w-4 h-4"></i>');
                clearBtn.type = 'button';
                clearBtn.title = 'Kosongkan';
                const preview = el('div');

                function refreshPreview() {
                    const v = obj[f.k];
                    if (!v) { preview.innerHTML = ''; return; }
                    preview.innerHTML = f.type === 'image'
                        ? `<img src="${esc(v)}" class="img-preview mt-1" onerror="this.style.display='none'">`
                        : `<a href="${esc(v)}" target="_blank" class="text-xs font-mono text-cyan-400 hover:underline inline-flex items-center gap-1 mt-1"><i data-lucide="file-text" class="w-3.5 h-3.5"></i> Buka file</a>`;
                    icons();
                }

                input.addEventListener('change', () => { obj[f.k] = input.value.trim(); changed(); refreshPreview(); });
                btn.addEventListener('click', () => fileInput.click());
                clearBtn.addEventListener('click', () => { obj[f.k] = ''; input.value = ''; changed(); refreshPreview(); });
                fileInput.addEventListener('change', async () => {
                    const file = fileInput.files[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) return Admin.toast('Ukuran file maksimal 10 MB', 'error');
                    btn.disabled = true;
                    btn.innerHTML = 'Mengunggah...';
                    try {
                        const url = await uploadFile(file, f.folder || 'misc');
                        obj[f.k] = url;
                        input.value = url;
                        if (f.k === 'cvUrl' && obj.cvFileName !== undefined && !obj.cvFileName) obj.cvFileName = file.name;
                        changed();
                        refreshPreview();
                        Admin.toast('File berhasil diunggah. Jangan lupa Publikasikan!');
                    } catch (err) {
                        Admin.toast(`Gagal unggah: ${err.message}`, 'error');
                    }
                    btn.disabled = false;
                    btn.innerHTML = '<i data-lucide="upload" class="w-4 h-4"></i> Unggah';
                    icons();
                    fileInput.value = '';
                });

                row.append(input, btn, clearBtn, fileInput);
                w.appendChild(row);
                w.appendChild(preview);
                const h = hintEl(f);
                if (h) w.appendChild(h);
                refreshPreview();
                return w;
            }
            case 'group': {
                const w = el('div', `field ${f.full ? 'field-full' : ''}`);
                w.appendChild(labelEl(f));
                if (!obj[f.k] || typeof obj[f.k] !== 'object') obj[f.k] = {};
                const box = el('div', 'group-box');
                box.appendChild(renderFields(f.fields, obj[f.k]));
                w.appendChild(box);
                return w;
            }
            case 'stringArray': {
                const w = el('div', `field ${f.full ? 'field-full' : ''}`);
                w.appendChild(labelEl(f));
                if (!Array.isArray(obj[f.k])) obj[f.k] = [];
                const list = el('div', 'space-y-2');
                const draw = () => {
                    list.innerHTML = '';
                    obj[f.k].forEach((txt, i) => {
                        const row = el('div', 'flex gap-2 items-start');
                        const ta = el('textarea', 'inp mono');
                        ta.value = String(txt).trim();
                        ta.addEventListener('input', () => { obj[f.k][i] = ta.value; changed(); });
                        const del = el('button', 'icon-btn danger shrink-0', '<i data-lucide="trash-2"></i>');
                        del.type = 'button';
                        del.addEventListener('click', () => { obj[f.k].splice(i, 1); changed(); draw(); });
                        row.append(ta, del);
                        list.appendChild(row);
                    });
                    const add = el('button', 'btn-ghost text-xs', '<i data-lucide="plus" class="w-4 h-4"></i> Tambah paragraf');
                    add.type = 'button';
                    add.addEventListener('click', () => { obj[f.k].push(''); changed(); draw(); });
                    list.appendChild(add);
                    icons();
                };
                draw();
                w.appendChild(list);
                return w;
            }
            case 'array':
                return renderArray(f, obj);
            default:
                wrap.appendChild(el('span', 'text-rose-400 text-xs', `Tipe tidak dikenal: ${esc(f.type)}`));
        }
        const h = hintEl(f);
        if (h) wrap.appendChild(h);
        return wrap;
    }

    function renderArray(f, obj) {
        const w = el('div', 'field field-full');
        if (!Array.isArray(obj[f.k])) obj[f.k] = [];
        const arr = obj[f.k];
        const openSet = new Set();

        const head = el('div', 'flex items-center justify-between gap-2');
        head.appendChild(el('span', 'lbl', `${esc(f.label)} <span class="text-slate-600">(${arr.length})</span>`));
        const addTop = el('button', 'btn-primary text-xs !py-1.5', '<i data-lucide="plus" class="w-4 h-4"></i> Tambah');
        addTop.type = 'button';
        head.appendChild(addTop);
        w.appendChild(head);

        const list = el('div', 'space-y-2');
        w.appendChild(list);

        function draw() {
            head.querySelector('.lbl').innerHTML = `${esc(f.label)} <span class="text-slate-600">(${arr.length})</span>`;
            list.innerHTML = '';
            if (!arr.length) list.appendChild(el('div', 'empty', 'Belum ada item. Klik "Tambah".'));
            arr.forEach((item, i) => {
                const box = el('div', 'arr-item');
                const h = el('div', 'arr-head');
                const title = el('span', 't', esc(f.itemTitle ? f.itemTitle(item, i) : `Item ${i + 1}`));
                const chev = el('i');
                chev.setAttribute('data-lucide', openSet.has(i) ? 'chevron-down' : 'chevron-right');
                chev.className = 'w-4 h-4 text-slate-500 shrink-0';
                h.append(chev, el('span', 'text-[10px] font-mono text-slate-600 shrink-0', `#${i + 1}`), title);

                const actions = [
                    ['arrow-up', 'Naikkan', () => { if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; moveOpen(i, i - 1); } }],
                    ['arrow-down', 'Turunkan', () => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; moveOpen(i, i + 1); } }],
                    ['copy', 'Duplikat', () => {
                        const copy = clone(item);
                        if (copy.id) copy.id = `${copy.id}-copy`;
                        if (copy.title) copy.title = `${copy.title} (salinan)`;
                        arr.splice(i + 1, 0, copy);
                        shiftOpen(i + 1, 1);
                        openSet.add(i + 1);
                    }],
                    ['trash-2', 'Hapus', () => {
                        if (!confirm(`Hapus "${f.itemTitle ? f.itemTitle(item, i) : 'item ini'}"?`)) return false;
                        arr.splice(i, 1);
                        openSet.delete(i);
                        shiftOpen(i + 1, -1);
                    }, 'danger']
                ];
                actions.forEach(([icon, tip, fn, cls]) => {
                    const b = el('button', `icon-btn ${cls || ''}`, `<i data-lucide="${icon}"></i>`);
                    b.type = 'button';
                    b.title = tip;
                    b.addEventListener('click', ev => {
                        ev.stopPropagation();
                        if (fn() === false) return;
                        changed();
                        draw();
                    });
                    h.appendChild(b);
                });
                h.addEventListener('click', () => {
                    if (openSet.has(i)) openSet.delete(i); else openSet.add(i);
                    draw();
                });
                box.appendChild(h);

                if (openSet.has(i)) {
                    const body = el('div', 'arr-body');
                    const fields = f.fields.map(ff => (ff.type === 'text' || ff.type === 'number')
                        ? Object.assign({}, ff, { onInput: () => { title.textContent = f.itemTitle ? f.itemTitle(item, i) : `Item ${i + 1}`; } })
                        : ff);
                    body.appendChild(renderFields(fields, item));
                    box.appendChild(body);
                }
                list.appendChild(box);
            });
            icons();
        }

        function moveOpen(a, b) {
            const ha = openSet.has(a);
            const hb = openSet.has(b);
            openSet.delete(a); openSet.delete(b);
            if (ha) openSet.add(b);
            if (hb) openSet.add(a);
        }
        function shiftOpen(fromIdx, delta) {
            const items = [...openSet].sort((x, y) => (delta > 0 ? y - x : x - y));
            items.forEach(idx => {
                if (idx >= fromIdx) { openSet.delete(idx); openSet.add(idx + delta); }
            });
        }

        addTop.addEventListener('click', () => {
            arr.push(f.newItem ? f.newItem() : {});
            openSet.add(arr.length - 1);
            changed();
            draw();
            setTimeout(() => list.lastElementChild && list.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
        });

        draw();
        return w;
    }

    // ---------------------------------------------------------
    // TAB & RENDER EDITOR
    // ---------------------------------------------------------
    function renderTabs() {
        $('#editor-tabs').innerHTML = SECTIONS.map(s => `<button class="ed-tab ${s.id === currentTab ? 'active' : ''}" data-tab="${s.id}"><i data-lucide="${s.icon}"></i>${esc(s.title)}</button>`).join('');
        $('#editor-tabs').querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
            currentTab = b.dataset.tab;
            renderTabs();
            renderBody();
        }));
    }

    function renderBody() {
        const body = $('#editor-body');
        body.innerHTML = '';
        const section = SECTIONS.find(s => s.id === currentTab);
        const card = el('div', 'card p-5 sm:p-6 space-y-4');
        card.appendChild(el('div', 'card-title', `<i data-lucide="${section.icon}"></i> ${esc(section.title)}`));

        if (section.custom) {
            card.appendChild(renderJsonTab());
        } else {
            let target = draft;
            if (section.path) {
                if (!draft[section.path] || typeof draft[section.path] !== 'object') draft[section.path] = {};
                target = draft[section.path];
            }
            card.appendChild(renderFields(section.fields, target));
        }
        body.appendChild(card);
        icons();
    }

    function renderJsonTab() {
        const wrap = el('div', 'space-y-3');
        wrap.appendChild(el('p', 'text-sm text-slate-400', 'Edit seluruh konten dalam format JSON. Hati-hati: format harus valid.'));
        const ta = el('textarea', 'inp mono');
        ta.style.minHeight = '480px';
        ta.value = JSON.stringify(draft, null, 2);
        wrap.appendChild(ta);
        const row = el('div', 'flex flex-wrap gap-2');
        const apply = el('button', 'btn-primary text-xs', '<i data-lucide="check" class="w-4 h-4"></i> Terapkan JSON ke editor');
        const reset = el('button', 'btn-ghost text-xs', '<i data-lucide="file-code" class="w-4 h-4"></i> Muat ulang dari data/portfolio-data.js');
        apply.type = reset.type = 'button';
        apply.addEventListener('click', () => {
            try {
                const parsed = JSON.parse(ta.value);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Harus berupa object { ... }');
                draft = parsed;
                changed();
                Admin.toast('JSON diterapkan. Klik Publikasikan untuk menyimpan.');
            } catch (err) {
                Admin.toast(`JSON tidak valid: ${err.message}`, 'error');
            }
        });
        reset.addEventListener('click', () => {
            if (!confirm('Ganti seluruh isi editor dengan data dari file data/portfolio-data.js?')) return;
            draft = clone(LOCAL_DATA);
            ta.value = JSON.stringify(draft, null, 2);
            changed();
        });
        row.append(apply, reset);
        wrap.appendChild(row);
        return wrap;
    }

    // ---------------------------------------------------------
    // LOAD / PUBLISH / HISTORY
    // ---------------------------------------------------------
    function fillMissing(data) {
        // Pastikan semua bagian tetap ada walau data cloud lebih lama
        Object.keys(LOCAL_DATA).forEach(k => {
            if (data[k] === undefined) data[k] = clone(LOCAL_DATA[k]);
        });
        return data;
    }

    async function load() {
        $('#editor-status').textContent = 'Memuat konten...';
        const { data, error } = await sb.from('site_content').select('*').eq('id', 1).maybeSingle();
        if (error) {
            $('#editor-banner').innerHTML = `<div class="card p-4 border-rose-500/40 text-sm text-rose-300">Gagal memuat konten: ${esc(error.message)}</div>`;
            return;
        }
        if (data && data.data && Object.keys(data.data).length) {
            published = data.data;
            publishedAt = data.updated_at;
            draft = fillMissing(clone(published));
            $('#editor-banner').innerHTML = '';
        } else {
            published = null;
            draft = clone(LOCAL_DATA);
            $('#editor-banner').innerHTML = `<div class="card p-4 border-amber-500/40 text-sm text-amber-200 flex items-start gap-3"><i data-lucide="info" class="w-5 h-5 shrink-0"></i><div><b>Konten belum pernah dipublikasikan.</b> Data di bawah diambil dari file <code class="code">data/portfolio-data.js</code>. Klik <b>Simpan &amp; Publikasikan</b> sekali untuk memindahkannya ke cloud — setelah itu semua edit cukup dari panel ini.</div></div>`;
        }
        loaded = true;
        setDirty(!published);
        renderTabs();
        renderBody();
    }

    async function publish() {
        const btn = $('#editor-publish');
        btn.disabled = true;
        const original = btn.innerHTML;
        btn.innerHTML = 'Menyimpan...';
        const now = new Date().toISOString();
        const { error } = await sb.from('site_content').upsert({ id: 1, data: draft, updated_at: now, updated_by: Admin.state.user.id });
        btn.disabled = false;
        btn.innerHTML = original;
        icons();
        if (error) return Admin.toast(`Gagal publikasi: ${error.message}`, 'error');
        published = clone(draft);
        publishedAt = now;
        $('#editor-banner').innerHTML = '';
        setDirty(false);
        localStorage.removeItem('porto_content_cache_v1');
        Admin.toast('✅ Berhasil! Web publik sudah ter-update.');
    }

    function preview() {
        localStorage.setItem('porto_preview_draft', JSON.stringify(draft));
        window.open('../index.html?preview=1', '_blank');
    }

    function discard() {
        if (!dirty) return Admin.toast('Tidak ada perubahan', 'info');
        if (!confirm('Batalkan semua perubahan yang belum dipublikasikan?')) return;
        draft = published ? fillMissing(clone(published)) : clone(LOCAL_DATA);
        setDirty(!published);
        renderBody();
    }

    async function showHistory() {
        const body = Admin.openModal('Riwayat Versi Konten', '<div class="empty">Memuat...</div>');
        const { data, error } = await sb.from('content_history').select('id,saved_at,data').order('saved_at', { ascending: false }).limit(30);
        if (error) { body.innerHTML = `<div class="empty text-rose-400">${esc(error.message)}</div>`; return; }
        if (!data.length) { body.innerHTML = '<div class="empty">Belum ada riwayat. Riwayat tersimpan otomatis setiap kali Anda mempublikasikan perubahan.</div>'; return; }
        body.innerHTML = `<p class="text-sm text-slate-400 mb-4">Versi lama tersimpan otomatis setiap publikasi. Pulihkan ke editor, cek, lalu Publikasikan.</p>
            <div class="space-y-2">${data.map(h => `
                <div class="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div class="text-sm"><div class="text-slate-200 font-mono">${fmtDate(h.saved_at)}</div>
                    <div class="text-xs text-slate-500">${(h.data.projects || []).length} proyek · ${((h.data.experience || {}).items || []).length} pengalaman</div></div>
                    <button class="btn-ghost text-xs" data-restore="${h.id}"><i data-lucide="rotate-ccw" class="w-4 h-4"></i> Pulihkan</button>
                </div>`).join('')}</div>`;
        icons();
        body.querySelectorAll('[data-restore]').forEach(b => b.addEventListener('click', () => {
            const h = data.find(x => String(x.id) === b.dataset.restore);
            draft = fillMissing(clone(h.data));
            setDirty(true);
            Admin.closeModal();
            renderBody();
            Admin.toast('Versi lama dimuat ke editor. Klik Publikasikan untuk menerapkan.', 'info');
        }));
    }

    window.addEventListener('beforeunload', e => {
        if (dirty && published) { e.preventDefault(); e.returnValue = ''; }
    });

    Admin.getDraft = () => draft;

    Admin.state.views.editor = {
        init() {
            $('#editor-publish').addEventListener('click', publish);
            $('#editor-preview').addEventListener('click', preview);
            $('#editor-discard').addEventListener('click', discard);
            $('#editor-history').addEventListener('click', showHistory);
        },
        show() { if (!loaded) load(); }
    };
})();

