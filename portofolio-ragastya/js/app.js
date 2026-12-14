/* =========================================================
   CORE PORTFOLIO RENDERER & INTERACTION ENGINE — ragastya.dev
   Membaca seluruh konfigurasi dari `PORTFOLIO_DATA` (data/portfolio-data.js)
   ========================================================= */

(function () {
    // ---------------------------------------------------------
    // 0. ANALYTICS HELPER (js/tracker.js → panel admin)
    // ---------------------------------------------------------
    function track(type, label, data) {
        try {
            if (window.PortoTracker) window.PortoTracker.track(type, label, data);
        } catch { /* tracking tidak boleh mengganggu website */ }
    }

    // ---------------------------------------------------------
    // 1. TOAST NOTIFICATION SYSTEM
    // ---------------------------------------------------------
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        const colors = {
            success: 'border-emerald-500/50 bg-slate-900/95 text-emerald-300',
            info: 'border-cyan-500/50 bg-slate-900/95 text-cyan-300'
        };
        const iconName = type === 'success' ? 'check-circle-2' : 'info';

        toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md text-xs sm:text-sm font-mono animate-card ${colors[type] || colors.success}`;
        toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span class="text-slate-100"></span>`;
        toast.querySelector('span').textContent = String(message ?? '');
        container.appendChild(toast);
        refreshIcons();

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ---------------------------------------------------------
    // 2. CLIPBOARD & CV DOWNLOAD HANDLERS
    // ---------------------------------------------------------
    async function copyEmailToClipboard() {
        const email = PORTFOLIO_DATA.profile.email;
        track('email_copy', email);
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(email);
            } else {
                const tempInput = document.createElement('input');
                tempInput.value = email;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
            }
            showToast(`Email ${email} berhasil disalin!`, 'success');
        } catch {
            showToast(`Email: ${email}`, 'info');
        }
    }

    function handleCvDownload() {
        const { cvUrl, cvFileName } = PORTFOLIO_DATA.profile;
        track('cv_download', cvFileName || 'CV', { available: Boolean(cvUrl && cvUrl.trim()) });
        if (cvUrl && cvUrl.trim() !== '') {
            const link = document.createElement('a');
            link.href = cvUrl;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            if (cvFileName) link.download = cvFileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(`Mengunduh ${cvFileName || 'CV'}...`, 'success');
        } else {
            showToast('File CV belum tersedia untuk diunduh saat ini.', 'info');
        }
    }

    // ---------------------------------------------------------
    // 3. HELPER VISUAL THUMBNAIL PROYEK (IMAGE / SVG / AUTO-BLUEPRINT)
    // ---------------------------------------------------------
    function getProjectVisualHtml(project) {
        if (project.image && project.image.trim() !== '') {
            return `<img src="${project.image}" alt="${project.title}" class="w-full h-full object-cover">`;
        }
        if (project.svg && project.svg.trim() !== '') {
            return project.svg;
        }
        // Fallback otomatis jika user menambah proyek baru tanpa menyiapkan gambar/SVG
        const shortTag = (project.tags && project.tags[0]) || project.category || 'PROJECT';
        return `
            <svg viewBox="0 0 320 140" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="320" height="140" fill="#080E1D"/>
                <rect x="24" y="20" width="272" height="100" rx="10" fill="#0F172A" stroke="#10B981" stroke-opacity="0.5" stroke-dasharray="5 4"/>
                <circle cx="42" cy="36" r="3.5" fill="#10B981"/>
                <circle cx="54" cy="36" r="3.5" fill="#06B6D4"/>
                <text x="160" y="72" fill="#34D399" font-family="monospace" font-size="12" font-weight="bold" text-anchor="middle">${shortTag.toUpperCase()}</text>
                <text x="160" y="92" fill="#94A3B8" font-family="monospace" font-size="9" text-anchor="middle">${project.year || ''}</text>
            </svg>
        `;
    }

    // ---------------------------------------------------------
    // 4. RENDER HEADER, HERO, MARQUEE, ABOUT, EXPERIENCE, CONTACT
    // ---------------------------------------------------------
    function renderStaticSections() {
        const { meta, profile, marquee, about, projectsSection, experience, contact } = PORTFOLIO_DATA;

        // Meta & Branding
        document.title = meta.siteTitle;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', meta.description);

        document.getElementById('brand-text').innerHTML = `${meta.brandPrefix}<span class="text-emerald-400">${meta.brandAccent}</span>`;
        document.getElementById('footer-text').innerHTML = `&copy; ${meta.copyrightYear} ${profile.firstName} ${profile.highlightLastName} &bull; ${meta.footerTagline}`;

        // Hero Section
        document.getElementById('hero-availability').textContent = profile.availabilityText;
        document.getElementById('hero-name').innerHTML = `${profile.firstName} <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">${profile.highlightLastName}</span>`;
        document.getElementById('typewriter-text').textContent = profile.roles[0] || '';
        document.getElementById('hero-summary').innerHTML = profile.heroSummaryHtml;
        document.getElementById('hero-email-label').textContent = profile.email;
        document.getElementById('profile-badge-id').textContent = profile.badgeId;
        document.getElementById('profile-location').textContent = profile.location;
        document.getElementById('avatar-initials').textContent = profile.initials || 'RA';
        document.getElementById('badge-top-right').textContent = profile.floatingBadges.topRight;
        document.getElementById('badge-bottom-left').textContent = profile.floatingBadges.bottomLeft;

        // Static Avatar Config or Upload Preview Toggle
        const photoPreview = document.getElementById('profile-photo-preview');
        const defaultAvatar = document.getElementById('default-avatar-svg');
        const uploadControls = document.getElementById('photo-upload-controls');

        if (profile.avatarUrl && profile.avatarUrl.trim() !== '') {
            photoPreview.onerror = () => {
                photoPreview.classList.add('hidden');
                defaultAvatar.classList.remove('hidden');
            };
            photoPreview.src = profile.avatarUrl;
            photoPreview.classList.remove('hidden');
            defaultAvatar.classList.add('hidden');
        }
        if (!profile.enablePhotoUploadPreview && uploadControls) {
            uploadControls.classList.add('hidden');
        }

        // Hero Stats
        const statsContainer = document.getElementById('hero-stats');
        statsContainer.innerHTML = profile.stats.map(st => `
            <div>
                <div class="text-base font-bold ${st.colorClass || 'text-slate-100'}">
                    <span class="counter" data-target="${st.target}">0</span>${st.suffix || ''}
                </div>
                <div class="text-[10px] text-slate-400">${st.label}</div>
            </div>
        `).join('');

        // Infinite Marquee (otomatis gandakan 2x agar animasi loop seamless)
        const accentMap = {
            emerald: 'text-emerald-300',
            cyan: 'text-cyan-300',
            slate: 'text-slate-200'
        };
        const marqueeHtml = marquee.map(item => `
            <span class="px-3.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 ${accentMap[item.accent] || 'text-slate-200'}">
                ${item.label}
            </span>
        `).join('');
        document.getElementById('marquee-track').innerHTML = marqueeHtml + marqueeHtml;

        // About & Socials
        document.getElementById('about-label').textContent = about.sectionLabel;
        document.getElementById('about-heading').textContent = about.heading;
        document.getElementById('about-paragraphs').innerHTML = about.paragraphsHtml.map((p, idx) => `
            <p class="text-sm ${idx === 0 ? 'text-slate-300' : 'text-slate-400'} leading-relaxed">${p}</p>
        `).join('');

        document.getElementById('about-socials').innerHTML = about.socials.map(soc => `
            <a href="${soc.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 ${soc.hoverBorder || 'hover:border-emerald-500/50'} transition-colors">
                ${renderIcon(soc.icon, `w-3.5 h-3.5 ${soc.iconColor || ''}`)}
                <span>${soc.label}</span>
            </a>
        `).join('');

        // Skill Bars
        const barColors = {
            emerald: { text: 'text-emerald-400', bar: 'from-emerald-500 to-cyan-400' },
            cyan: { text: 'text-cyan-400', bar: 'from-cyan-500 to-emerald-400' },
            teal: { text: 'text-emerald-400', bar: 'from-emerald-500 to-teal-400' }
        };
        document.getElementById('skills-list').innerHTML = about.skills.map(sk => {
            const c = barColors[sk.accent] || barColors.emerald;
            return `
                <div class="space-y-1.5">
                    <div class="flex justify-between">
                        <span class="text-slate-200">${sk.name}</span>
                        <span class="${c.text}">${sk.percent}%</span>
                    </div>
                    <div class="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div class="skill-bar-fill h-full bg-gradient-to-r ${c.bar} rounded-full" data-width="${sk.percent}%"></div>
                    </div>
                </div>
            `;
        }).join('') + `<p class="text-[11px] text-slate-400 pt-1">${about.skillsNote}</p>`;

        // Projects Section Heading
        document.getElementById('projects-label').textContent = projectsSection.sectionLabel;
        document.getElementById('projects-heading').textContent = projectsSection.heading;
        document.getElementById('projects-subtitle').innerHTML = projectsSection.subtitleHtml;

        // Experience & Certifications
        document.getElementById('exp-label').textContent = experience.sectionLabel;
        document.getElementById('exp-heading').textContent = experience.heading;
        document.getElementById('experience-grid').innerHTML = experience.items.map(item => `
            <div class="spotlight-card rounded-2xl p-5 space-y-2 flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <span class="text-[11px] font-mono whitespace-nowrap shrink-0 ${item.accent === 'cyan' ? 'text-cyan-400' : 'text-emerald-400'}">${item.period}</span>
                        ${item.org ? `<span class="text-[10px] font-mono text-slate-500">${item.org}</span>` : ''}
                    </div>
                    <h3 class="text-sm font-bold text-slate-100">${item.title}</h3>
                    <p class="text-xs text-slate-400 leading-relaxed">${item.description}</p>
                </div>
                ${item.credentialUrl ? `
                    <a href="${item.credentialUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 pt-2 text-[11px] font-mono text-cyan-400 hover:text-emerald-400 transition-colors">
                        Lihat Kredensial &nearr;
                    </a>
                ` : ''}
            </div>
        `).join('');

        // Contact Section
        document.getElementById('contact-label').textContent = contact.sectionLabel;
        document.getElementById('contact-heading').textContent = contact.heading;
        document.getElementById('contact-desc').textContent = contact.description;
        document.getElementById('contact-email-label').textContent = profile.email;
    }

    // ---------------------------------------------------------
    // 5. GITHUB CONTRIBUTION HEATMAP
    // ---------------------------------------------------------
    function renderGithubHeatmap() {
        const container = document.getElementById('github-heatmap');
        const tooltip = document.getElementById('heatmap-tooltip-display');
        const cfg = PORTFOLIO_DATA.about.githubHeatmap;
        const noteEl = document.getElementById('heatmap-note');

        if (noteEl && cfg.isSimulatedNote) {
            noteEl.textContent = cfg.username
                ? `@${cfg.username} • ${cfg.isSimulatedNote}`
                : cfg.isSimulatedNote;
        }

        const levels = [
            'bg-slate-800/90 border border-slate-700/60',
            'bg-emerald-900/80 border border-emerald-800/50',
            'bg-emerald-700/90 border border-emerald-600/40',
            'bg-emerald-500 border border-emerald-400/40',
            'bg-emerald-400 border border-emerald-300/60'
        ];
        const totalDays = (cfg.weeksToShow || 24) * 7;
        const today = new Date();
        container.innerHTML = '';

        for (let i = totalDays - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const seed = (i * 19 + 11) % 23;
            const commits = seed < 6 ? 0 : seed < 12 ? 2 : seed < 17 ? 5 : seed < 21 ? 9 : 15;
            const levelIdx = commits === 0 ? 0 : commits <= 2 ? 1 : commits <= 5 ? 2 : commits <= 9 ? 3 : 4;

            const cell = document.createElement('div');
            cell.className = `w-3.5 h-3.5 rounded-[3px] cursor-pointer transition-transform hover:scale-125 ${levels[levelIdx]}`;

            const formattedDate = date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });

            cell.addEventListener('mouseenter', () => {
                tooltip.textContent = `${commits} aktivitas pada ${formattedDate}`;
                tooltip.classList.add('text-emerald-300');
            });
            cell.addEventListener('mouseleave', () => {
                tooltip.textContent = 'Arahkan kursor ke kotak untuk melihat detail aktivitas';
                tooltip.classList.remove('text-emerald-300');
            });

            container.appendChild(cell);
        }
    }

    // ---------------------------------------------------------
    // 6. CURSOR SPOTLIGHT & 3D TILT MICRO-INTERACTIONS
    // ---------------------------------------------------------
    function attachSpotlightAndTilt() {
        document.querySelectorAll('.spotlight-card').forEach(card => {
            if (card.dataset.spotlightBound) return;
            card.dataset.spotlightBound = 'true';

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);

                if (card.classList.contains('tilt-card') && PcbBackground.isRunning()) {
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const rotateX = ((y - centerY) / centerY) * -6;
                    const rotateY = ((x - centerX) / centerX) * 6;
                    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
                }
            });

            card.addEventListener('mouseleave', () => {
                if (card.classList.contains('tilt-card')) {
                    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
                }
            });
        });
    }

    // ---------------------------------------------------------
    // 7. DYNAMIC CATEGORY FILTERS, PROJECT CARDS & HOVER PEEK
    // ---------------------------------------------------------
    const hoverPeekEl = document.getElementById('hover-peek-window');
    const peekTitleEl = document.getElementById('peek-window-title');
    const peekVisualEl = document.getElementById('peek-window-visual');
    const peekSummaryEl = document.getElementById('peek-window-summary');

    function showHoverPeek(project, e) {
        if (window.innerWidth < 768) return;
        peekTitleEl.textContent = `${project.id}.sandbox`;
        peekVisualEl.innerHTML = getProjectVisualHtml(project);
        peekSummaryEl.textContent = project.shortDesc;
        positionHoverPeek(e);
        hoverPeekEl.classList.add('peek-visible');
    }

    function positionHoverPeek(e) {
        if (window.innerWidth < 768) return;
        const peekW = 310;
        const peekH = 235;
        const offset = 18;
        let left = e.clientX + offset;
        let top = e.clientY + offset;

        if (left + peekW > window.innerWidth - 12) left = e.clientX - peekW - offset;
        if (top + peekH > window.innerHeight - 12) top = e.clientY - peekH - offset;
        hoverPeekEl.style.left = `${Math.max(12, left)}px`;
        hoverPeekEl.style.top = `${Math.max(12, top)}px`;
    }

    function hideHoverPeek() {
        hoverPeekEl.classList.remove('peek-visible');
    }

    function renderFilterButtons(activeFilter = 'All') {
        const filterContainer = document.getElementById('project-filters');
        const categories = ['All', ...new Set(PORTFOLIO_DATA.projects.map(p => p.category))];

        filterContainer.innerHTML = categories.map(cat => {
            const isActive = cat === activeFilter;
            const cls = isActive
                ? 'filter-btn px-3.5 py-2 rounded-xl text-xs font-mono font-semibold transition-all bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'filter-btn px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all bg-slate-800/80 text-slate-300 border border-slate-700/70 hover:border-emerald-500/50 hover:text-white';
            return `<button type="button" data-filter="${cat}" class="${cls}">${cat}</button>`;
        }).join('');

        filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                track('filter_click', btn.dataset.filter);
                renderProjects(btn.dataset.filter);
            });
        });
    }

    function renderProjects(filter = 'All') {
        renderFilterButtons(filter);
        const grid = document.getElementById('projects-grid');
        grid.innerHTML = '';

        const filtered = filter === 'All'
            ? PORTFOLIO_DATA.projects
            : PORTFOLIO_DATA.projects.filter(p => p.category === filter);

        filtered.forEach(project => {
            const hasCustomSim = Boolean(
                (project.simulationId && PROJECT_SIMULATIONS[project.simulationId]) ||
                (project.embedUrl && project.embedUrl.trim() !== '')
            );
            const ctaLabel = hasCustomSim ? 'Buka Simulasi & Studi Kasus' : 'Lihat Detail & Studi Kasus';

            const card = document.createElement('article');
            card.className = 'tilt-card spotlight-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group animate-card';
            card.innerHTML = `
                <div>
                    <div class="h-36 w-full border-b border-slate-800 overflow-hidden bg-slate-950 relative">
                        ${getProjectVisualHtml(project)}
                        <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-slate-900/90 text-emerald-400 border border-emerald-500/30 backdrop-blur-sm">
                            ${project.category}
                        </span>
                    </div>
                    <div class="p-5 space-y-2.5">
                        <h3 class="text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors leading-snug">
                            ${project.title}
                        </h3>
                        <p class="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-3">
                            ${project.shortDesc}
                        </p>
                    </div>
                </div>
                <div class="px-5 pb-5 pt-2 space-y-4">
                    <div class="flex flex-wrap gap-1.5">
                        ${(project.tags || []).map(tag => `<span class="px-2 py-0.5 rounded bg-slate-950/80 border border-slate-700/80 text-slate-300 text-[11px] font-mono">${tag}</span>`).join('')}
                    </div>
                    <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-cyan-400 group-hover:text-emerald-400 transition-colors">
                        <span class="inline-flex items-center gap-1.5">
                            <i data-lucide="eye" class="w-3.5 h-3.5"></i> ${ctaLabel}
                        </span>
                        <span class="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
                    </div>
                </div>
            `;

            card.addEventListener('click', () => {
                hideHoverPeek();
                openCaseStudyModal(project, hasCustomSim ? 'sim' : 'case');
            });
            card.addEventListener('mouseenter', (e) => showHoverPeek(project, e));
            card.addEventListener('mousemove', (e) => positionHoverPeek(e));
            card.addEventListener('mouseleave', hideHoverPeek);

            grid.appendChild(card);
        });

        refreshIcons();
        attachSpotlightAndTilt();
    }

    // ---------------------------------------------------------
    // 8. CASE STUDY & MINI-WINDOW SANDBOX MODAL
    // ---------------------------------------------------------
    const caseModal = document.getElementById('case-study-modal');
    const tabSimBtn = document.getElementById('tab-sim-btn');
    const tabCaseBtn = document.getElementById('tab-case-btn');
    const simPanel = document.getElementById('modal-sim-panel');
    const casePanel = document.getElementById('modal-case-panel');
    const simViewport = document.getElementById('sim-viewport');
    const simAddressBar = document.getElementById('sim-address-bar');
    const simResetBtn = document.getElementById('sim-reset-btn');

    let activeProject = null;
    let activeIntervals = [];
    let activeTimeouts = [];

    function registerInterval(fn, ms) {
        const id = setInterval(fn, ms);
        activeIntervals.push(id);
        return id;
    }

    function registerTimeout(fn, ms) {
        const id = setTimeout(fn, ms);
        activeTimeouts.push(id);
        return id;
    }

    function clearSimTimers() {
        activeIntervals.forEach(id => clearInterval(id));
        activeTimeouts.forEach(id => clearTimeout(id));
        activeIntervals = [];
        activeTimeouts = [];
    }

    function switchModalTab(mode) {
        if (mode === 'sim') {
            simPanel.classList.remove('hidden');
            casePanel.classList.add('hidden');
            tabSimBtn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-emerald-500 text-slate-950 transition-all';
            tabCaseBtn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700 hover:text-white transition-all';
        } else {
            simPanel.classList.add('hidden');
            casePanel.classList.remove('hidden');
            tabCaseBtn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-emerald-500 text-slate-950 transition-all';
            tabSimBtn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700 hover:text-white transition-all';
        }
    }

    function mountProjectPreviewOrSimulation(project) {
        clearSimTimers();
        const simEntry = project.simulationId ? PROJECT_SIMULATIONS[project.simulationId] : null;

        if (simEntry) {
            simAddressBar.textContent = simEntry.addressBar || `sandbox://${project.id}`;
            simResetBtn.classList.remove('hidden');
            simEntry.render(simViewport, { showToast, registerInterval, registerTimeout });
            return;
        }

        if (project.embedUrl && project.embedUrl.trim() !== '') {
            simAddressBar.textContent = project.embedUrl;
            simResetBtn.classList.add('hidden');
            simViewport.innerHTML = `
                <iframe src="${project.embedUrl}" title="${project.title}" class="w-full h-80 rounded-lg border border-slate-800 bg-slate-950" loading="lazy" allowfullscreen></iframe>
            `;
            return;
        }

        // Fallback otomatis untuk proyek baru yang belum punya simulasi khusus
        simAddressBar.textContent = `preview://${project.id}`;
        simResetBtn.classList.add('hidden');
        simViewport.innerHTML = `
            <div class="space-y-4">
                <div class="h-52 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                    ${getProjectVisualHtml(project)}
                </div>
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${project.shortDesc || ''}</p>
            </div>
        `;
    }

    function renderProjectActionLinks(project) {
        const linksContainer = document.getElementById('modal-action-links');
        const links = project.links || {};
        const buttons = [];

        if (links.repo) {
            buttons.push(`
                <a href="${links.repo}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-all">
                    ${renderIcon('github', 'w-4 h-4')} Lihat Repository
                </a>
            `);
        }
        if (links.figma) {
            buttons.push(`
                <a href="${links.figma}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-semibold transition-all">
                    ${renderIcon('figma', 'w-4 h-4')} Buka Desain / Figma
                </a>
            `);
        }
        if (links.demo) {
            buttons.push(`
                <a href="${links.demo}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold transition-all">
                    <i data-lucide="external-link" class="w-4 h-4"></i> Live Demo
                </a>
            `);
        }

        buttons.push(`
            <button id="modal-back-sim-btn" type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all">
                <i data-lucide="play" class="w-4 h-4"></i> Buka Jendela Preview
            </button>
        `);

        linksContainer.innerHTML = buttons.join('');
        const backBtn = document.getElementById('modal-back-sim-btn');
        if (backBtn) backBtn.addEventListener('click', () => switchModalTab('sim'));
    }

    function openCaseStudyModal(project, initialTab = 'sim') {
        activeProject = project;
        track('project_open', project.title, { id: project.id, category: project.category });
        document.getElementById('modal-category').textContent = project.category;
        document.getElementById('modal-year').textContent = project.year || '';
        document.getElementById('modal-title').textContent = project.title;
        document.getElementById('modal-role').textContent = project.role ? `Role: ${project.role}` : '';
        document.getElementById('modal-problem').textContent = project.problem || '-';
        document.getElementById('modal-solution').textContent = project.solution || '-';
        document.getElementById('modal-highlights').innerHTML = (project.highlights || []).map(item => `<li>${item}</li>`).join('');
        document.getElementById('modal-tags').innerHTML = (project.tags || []).map(tag => `
            <span class="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">${tag}</span>
        `).join('');

        renderProjectActionLinks(project);
        mountProjectPreviewOrSimulation(project);
        switchModalTab(initialTab);

        caseModal.classList.remove('hidden');
        caseModal.classList.add('flex');
        document.body.style.overflow = 'hidden';
        refreshIcons();
    }

    function closeCaseStudyModal() {
        clearSimTimers();
        caseModal.classList.add('hidden');
        caseModal.classList.remove('flex');
        document.body.style.overflow = '';
    }

    // ---------------------------------------------------------
    // 9. TYPEWRITER, OBSERVERS, PHOTO UPLOAD, MOBILE NAV & CMD PALETTE
    // ---------------------------------------------------------
    function initTypewriter() {
        const roles = PORTFOLIO_DATA.profile.roles || [];
        if (roles.length === 0) return;
        const typewriterEl = document.getElementById('typewriter-text');
        let roleIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        function step() {
            if (!PcbBackground.isRunning()) {
                setTimeout(step, 400);
                return;
            }
            const current = roles[roleIdx];
            charIdx += isDeleting ? -1 : 1;
            typewriterEl.textContent = current.substring(0, charIdx);

            let delay = isDeleting ? 40 : 75;
            if (!isDeleting && charIdx === current.length) {
                delay = 1800;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                delay = 350;
            }
            setTimeout(step, delay);
        }
        step();
    }

    function initObservers() {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

        const runCounter = (el) => {
            if (el.dataset.counted === '1') return;
            el.dataset.counted = '1';
            const target = parseInt(el.dataset.target, 10) || 0;
            let current = 0;
            const inc = Math.max(1, Math.ceil(target / 40));
            const timer = setInterval(() => {
                current += inc;
                if (current >= target) {
                    el.textContent = target;
                    clearInterval(timer);
                } else {
                    el.textContent = current;
                }
            }, 28);
        };

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.counter').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                runCounter(el);
            } else {
                counterObserver.observe(el);
            }
        });

        const skillObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
                        bar.style.width = bar.dataset.width;
                    });
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });
        const skillsCard = document.getElementById('skills-card');
        if (skillsCard) skillObserver.observe(skillsCard);
    }

    function initPhotoUpload() {
        const photoInput = document.getElementById('profile-photo-input');
        const photoPreview = document.getElementById('profile-photo-preview');
        const defaultAvatar = document.getElementById('default-avatar-svg');
        const resetPhotoBtn = document.getElementById('reset-photo-btn');
        if (!photoInput) return;

        photoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (!file.type.startsWith('image/')) {
                showToast('Harap pilih file gambar (JPG/PNG/WebP).', 'info');
                return;
            }
            const reader = new FileReader();
            reader.onload = (event) => {
                photoPreview.src = event.target.result;
                photoPreview.classList.remove('hidden');
                defaultAvatar.classList.add('hidden');
                resetPhotoBtn.classList.remove('hidden');
                showToast('Preview foto profil diperbarui!', 'success');
            };
            reader.readAsDataURL(file);
        });

        resetPhotoBtn.addEventListener('click', () => {
            const fallbackUrl = PORTFOLIO_DATA.profile.avatarUrl;
            if (fallbackUrl) {
                photoPreview.src = fallbackUrl;
            } else {
                photoPreview.src = '';
                photoPreview.classList.add('hidden');
                defaultAvatar.classList.remove('hidden');
            }
            resetPhotoBtn.classList.add('hidden');
            photoInput.value = '';
            showToast('Foto profil dikembalikan ke default.', 'info');
        });
    }

    function initMobileMenu() {
        const btn = document.getElementById('mobile-menu-btn');
        const drawer = document.getElementById('mobile-nav-drawer');
        if (!btn || !drawer) return;

        btn.addEventListener('click', () => {
            drawer.classList.toggle('hidden');
        });
        drawer.querySelectorAll('a, button').forEach(el => {
            el.addEventListener('click', () => drawer.classList.add('hidden'));
        });
    }

    function initCommandPalette() {
        const cmdModal = document.getElementById('cmd-modal');
        const cmdInput = document.getElementById('cmd-input');
        const cmdList = document.getElementById('cmd-list');
        const photoInput = document.getElementById('profile-photo-input');

        // Otomatis membaca semua proyek dari PORTFOLIO_DATA.projects!
        function getCommands() {
            const list = [];
            if (PORTFOLIO_DATA.profile.enablePhotoUploadPreview && photoInput) {
                list.push({ label: 'Ganti Foto Profil (Preview Image)', icon: 'camera', action: () => photoInput.click() });
            }
            PORTFOLIO_DATA.projects.forEach(proj => {
                list.push({
                    label: `Proyek: ${proj.title}`,
                    icon: 'layers',
                    action: () => openCaseStudyModal(proj, proj.simulationId ? 'sim' : 'case')
                });
            });
            list.push(
                { label: `Copy Email (${PORTFOLIO_DATA.profile.email})`, icon: 'copy', action: copyEmailToClipboard },
                { label: 'Unduh CV', icon: 'download', action: handleCvDownload },
                { label: 'Pause / Resume Background & UX Animations', icon: 'sparkles', action: handleToggleAnimations }
            );
            return list;
        }

        function closeCommandPalette() {
            cmdModal.classList.add('hidden');
            cmdModal.classList.remove('flex');
        }

        function renderCommands(query = '') {
            cmdList.innerHTML = '';
            const filtered = getCommands().filter(cmd => cmd.label.toLowerCase().includes(query.toLowerCase()));
            if (filtered.length === 0) {
                cmdList.innerHTML = `<div class="p-4 text-center text-xs font-mono text-slate-500">Perintah tidak ditemukan.</div>`;
                return;
            }
            filtered.forEach(cmd => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-300 transition-colors font-mono';
                btn.innerHTML = `<i data-lucide="${cmd.icon}" class="w-4 h-4 text-slate-400 shrink-0"></i><span class="truncate">${cmd.label}</span>`;
                btn.addEventListener('click', () => {
                    closeCommandPalette();
                    track('command_run', cmd.label);
                    cmd.action();
                });
                cmdList.appendChild(btn);
            });
            refreshIcons();
        }

        function openCommandPalette() {
            track('command_palette', 'open');
            cmdModal.classList.remove('hidden');
            cmdModal.classList.add('flex');
            cmdInput.value = '';
            renderCommands('');
            setTimeout(() => cmdInput.focus(), 50);
        }

        document.getElementById('open-cmd-btn').addEventListener('click', openCommandPalette);
        cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
        cmdModal.addEventListener('click', (e) => {
            if (e.target === cmdModal) closeCommandPalette();
        });

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                cmdModal.classList.contains('hidden') ? openCommandPalette() : closeCommandPalette();
            }
            if (e.key === 'Escape') {
                closeCommandPalette();
                closeCaseStudyModal();
            }
        });
    }

    function initContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('sender-name').value.trim();
            const email = document.getElementById('sender-email').value.trim();
            const message = document.getElementById('sender-message').value.trim();
            const { formMode, formspreeEndpoint } = PORTFOLIO_DATA.contact;
            const targetEmail = PORTFOLIO_DATA.profile.email;
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            // Semua pesan otomatis masuk ke tab "Pesan" di panel admin (jika Supabase aktif)
            let savedToCloud = false;
            try {
                if (window.PortoTracker) savedToCloud = await window.PortoTracker.submitMessage(name, email, message);
            } catch { savedToCloud = false; }
            if (submitBtn) submitBtn.disabled = false;

            if (formMode === 'supabase') {
                if (savedToCloud) {
                    showToast(`Terima kasih ${name}! Pesan berhasil dikirim.`, 'success');
                    form.reset();
                    return;
                }
                showToast('Server pesan sedang tidak tersedia, membuka aplikasi email...', 'info');
            }

            if (formMode === 'formspree' && formspreeEndpoint) {
                try {
                    const res = await fetch(formspreeEndpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                        body: JSON.stringify({ name, email, message })
                    });
                    if (res.ok) {
                        showToast(`Terima kasih ${name}! Pesan berhasil dikirim.`, 'success');
                        form.reset();
                        return;
                    }
                } catch {
                    showToast('Gagal mengirim via endpoint, membuka aplikasi email...', 'info');
                }
            }

            if (formMode === 'mailto' || formMode === 'supabase' || (formMode === 'formspree' && !formspreeEndpoint)) {
                const subject = encodeURIComponent(`Kolaborasi Portofolio — dari ${name}`);
                const body = encodeURIComponent(`Halo Ragastya,\n\nNama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`);
                window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
                showToast(`Membuka aplikasi email untuk mengirim pesan ke ${targetEmail}...`, 'success');
                form.reset();
                return;
            }

            showToast(`Terima kasih ${name}! Pesan simulasi berhasil tercatat.`, 'success');
            form.reset();
        });
    }

    function handleToggleAnimations() {
        const running = PcbBackground.toggle();
        const btn = document.getElementById('toggle-anim-btn');
        btn.classList.toggle('text-emerald-400', running);
        btn.classList.toggle('text-slate-500', !running);
        showToast(`Animasi latar & UX: ${running ? 'Aktif' : 'Dijeda'}`, 'info');
    }

    // ---------------------------------------------------------
    // 10. BOOTSTRAP APPLICATION
    // ---------------------------------------------------------
    function boot() {
        renderStaticSections();
        renderGithubHeatmap();
        renderProjects('All');
        refreshIcons();

        // Bind global buttons
        document.getElementById('toggle-anim-btn').addEventListener('click', handleToggleAnimations);
        document.getElementById('hero-copy-email').addEventListener('click', copyEmailToClipboard);
        document.getElementById('contact-copy-email').addEventListener('click', copyEmailToClipboard);
        document.getElementById('nav-cv-btn').addEventListener('click', handleCvDownload);
        document.getElementById('mobile-cv-btn').addEventListener('click', handleCvDownload);
        document.getElementById('hero-cv-btn').addEventListener('click', handleCvDownload);

        tabSimBtn.addEventListener('click', () => switchModalTab('sim'));
        tabCaseBtn.addEventListener('click', () => switchModalTab('case'));
        document.getElementById('close-case-modal').addEventListener('click', closeCaseStudyModal);
        caseModal.addEventListener('click', (e) => {
            if (e.target === caseModal) closeCaseStudyModal();
        });
        simResetBtn.addEventListener('click', () => {
            if (activeProject) {
                mountProjectPreviewOrSimulation(activeProject);
                showToast('Simulasi di-reset ke kondisi awal.', 'info');
            }
        });

        PcbBackground.init('pcb-canvas');
        initTypewriter();
        attachSpotlightAndTilt();
        initObservers();
        initPhotoUpload();
        initMobileMenu();
        initCommandPalette();
        initContactForm();
    }

    // Tunggu konten terbaru dari Supabase (js/data-loader.js) sebelum merender
    window.addEventListener('DOMContentLoaded', () => {
        Promise.resolve(window.PORTFOLIO_READY)
            .catch(() => 'local')
            .then(boot);
    });
})();

