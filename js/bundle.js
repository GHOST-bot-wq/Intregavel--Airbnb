/**
 * BUNDLED JS FOR LOCAL EXECUTION
 * Combines all modules into one file and uses Hash-based routing
 * to avoid CORS and file:// protocol issues.
 */

// --- STORE ---
const Store = {
    state: {
        user: {
            name: 'Visitante',
            theme: 'light' // dark | light
        },
        progress: {} // { videoId: { watched: boolean, timestamp: string } }
    },

    init() {
        this.load();
        this.applyTheme();
    },

    load() {
        const saved = localStorage.getItem('airbnb_app_state');
        if (saved) {
            try {
                this.state = JSON.parse(saved);
                // Force theme update if it's the default user, just to show the change to the user immediately
                if (this.state.user.name === 'Visitante' && this.state.user.theme === 'dark') {
                    this.state.user.theme = 'light';
                }
            } catch (e) {
                console.error("Failed to load state", e);
            }
        }
    },

    save() {
        localStorage.setItem('airbnb_app_state', JSON.stringify(this.state));
    },

    reset() {
        localStorage.removeItem('airbnb_app_state');
        window.location.reload();
    },

    setTheme(theme) {
        this.state.user.theme = theme;
        this.applyTheme();
        this.save();
    },

    applyTheme() {
        document.body.setAttribute('data-theme', this.state.user.theme);
        // Status bar color meta tag update could go here if needed
    },

    setName(name) {
        this.state.user.name = name;
        this.save();
    },

    setCurrentVideo(videoData) {
        this.state.currentVideo = videoData;
        this.save(); // Optional: sustain across reloads if we save to localstorage, but currentVideo is ephemeral usually. 
        // actually, let's persist it or just keep in memory. For simplicity, memory is fine, 
        // but if user refreshes on player page, we lose it. 
        // Let's add it to save/load logic if we want robustness, or just query params. 
        // For now, let's stick to simple memory + fallback? 
        // Better: use localStorage for 'currentVideo' specifically if we want persistence.
        localStorage.setItem('airbnb_current_video', JSON.stringify(videoData));
    },

    getCurrentVideo() {
        if (this.state.currentVideo) return this.state.currentVideo;
        const saved = localStorage.getItem('airbnb_current_video');
        return saved ? JSON.parse(saved) : null;
    },

    markVideoWatched(videoId, meta = {}) {
        if (!this.state.progress[videoId]) {
            this.state.progress[videoId] = {};
        }
        this.state.progress[videoId].watched = true;
        this.state.progress[videoId].lastSeen = new Date().toISOString();
        // Save metadata for display in "Continue Watching"
        if (meta.title) this.state.progress[videoId].title = meta.title;
        if (meta.desc) this.state.progress[videoId].desc = meta.desc; // Module name
        if (meta.si) this.state.progress[videoId].si = meta.si;

        this.save();
    },

    // Check if video is watched
    isVideoWatched(videoId) {
        return this.state.progress[videoId]?.watched || false;
    },

    // Authentication Checks
    isRegistered() {
        return !!localStorage.getItem('airbnb_registered_email');
    },

    register(email, password) {
        localStorage.setItem('airbnb_registered_email', email);
        // In a real app, hash this! But for this requirement, localStorage is fine.
        localStorage.setItem('airbnb_registered_password', password);
    },

    validateCredentials(email, password) {
        const storedEmail = localStorage.getItem('airbnb_registered_email');
        const storedPass = localStorage.getItem('airbnb_registered_password');
        return email === storedEmail && password === storedPass;
    },

    isAuthenticated() {
        return localStorage.getItem('airbnb_auth_token') === 'true';
    },

    login() {
        localStorage.setItem('airbnb_auth_token', 'true');
    },

    logout() {
        localStorage.removeItem('airbnb_auth_token');
        this.reset();
    },

    resetAccess() {
        localStorage.removeItem('airbnb_registered_email');
        localStorage.removeItem('airbnb_registered_password');
        localStorage.removeItem('airbnb_auth_token');
        this.reset();
    }
};

// --- VIEWS ---

// PlayerView
const PlayerView = {
    render: async () => {
        const current = Store.getCurrentVideo();
        if (!current) {
            return `<div style="padding: 20px; text-align: center;">
                <h2>Vídeo não encontrado</h2>
                <a href="#/" style="color: var(--color-primary);">Voltar para o Início</a>
            </div>`;
        }

        const { videoId, title, desc, moduleId, si } = current;

        // Mark as watched immediately when entering
        Store.markVideoWatched(videoId, { title, desc, si });

        // Find module siblings
        const module = HomeView.data.modules.find(m => m.id == moduleId);
        const siblings = module ? module.lessons : [];

        let embedUrl = `https://www.youtube.com/embed/${videoId}?controls=1&modestbranding=1&rel=0&showinfo=0`;

        // Use specific 'si' param for this video if required/provided
        if (si) {
            embedUrl += `&si=${si}`;
        } else if (videoId === 'aCxdQBlXYmg') {
            embedUrl = `https://www.youtube.com/embed/aCxdQBlXYmg?si=ns5G1zER8WsMDB-_`;
        }

        const siblingsHTML = siblings.map(lesson => {
            const isWatched = Store.isVideoWatched(lesson.id) ? 'watched' : '';
            const isActive = lesson.id === videoId ? 'active-lesson' : '';
            return `
                <div class="lesson-item ${isWatched} ${isActive}" 
                     data-video-id="${lesson.id}" 
                     data-video-title="${lesson.title}" 
                     data-video-desc="${module ? module.title : ''}"
                     data-video-si="${lesson.si || ''}"
                     data-module-id="${moduleId}">
                    <span class="material-symbols-rounded lesson-icon">
                        ${isActive ? 'play_arrow' : (isWatched === 'watched' ? 'check_circle' : 'play_circle')}
                    </span>
                    <div class="lesson-info">
                        <span class="lesson-title">${lesson.title}</span>
                        <span class="lesson-duration">${lesson.duration}</span>
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div class="player-view">
                <div class="player-header">
                    <button class="back-btn" onclick="history.back()">
                        <span class="material-symbols-rounded">arrow_back</span>
                    </button>
                    <span>Tocando Agora</span>
                </div>

                <div class="video-wrapper-full">
                    ${videoId === 'aCxdQBlXYmg'
                ? `<iframe width="560" height="315" src="https://www.youtube.com/embed/aCxdQBlXYmg?si=ns5G1zER8WsMDB-_" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                : videoId === 'Cc-nKSx2Pc0'
                    ? `<iframe width="560" height="315" src="https://www.youtube.com/embed/Cc-nKSx2Pc0?si=NeUxXi9KfzM-Vdla" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                    : videoId === '_2Si8ThUSjM'
                        ? `<iframe width="560" height="315" src="https://www.youtube.com/embed/_2Si8ThUSjM?si=ax-oEf6fTYSKgpOP" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                        : videoId === 'LfZ1CbV0Zew'
                            ? `<iframe width="560" height="315" src="https://www.youtube.com/embed/LfZ1CbV0Zew?si=boEYagUJi5dTuS5t" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                            : videoId === 'LLZAuMArOlc'
                                ? `<iframe width="560" height="315" src="https://www.youtube.com/embed/LLZAuMArOlc?si=UVuU0Gz7_Y4uuN3y" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
                                : `<iframe src="${embedUrl}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
            }
                </div>

                <div class="video-details">
                    <h1>${title}</h1>
                    <p>${desc}</p>
                </div>

                <div class="module-playlist">
                    <h3>Neste Módulo</h3>
                    <div class="playlist-items">
                        ${siblingsHTML}
                    </div>
                </div>
            </div>
        `;
    },

    afterRender: async () => {
        document.querySelectorAll('.lesson-item').forEach(item => {
            item.addEventListener('click', () => {
                const data = {
                    videoId: item.dataset.videoId,
                    title: item.dataset.videoTitle,
                    desc: item.dataset.videoDesc,
                    moduleId: item.dataset.moduleId,
                    si: item.dataset.videoSi || ''
                };
                Store.setCurrentVideo(data);
                // force re-render
                Router.handleLocation();
            });
        });
    }
};

// HomeView
const HomeView = {
    data: {
        carousel: [
            { title: "Comece por aqui", image: "linear-gradient(45deg, #FF385C, #FF6B6B)" },
            { title: "Como fechar seu primeiro proprietário", image: "linear-gradient(45deg, #2D2D2D, #4A4A4A)" },
            { title: "Estratégias para gerar reservas", image: "linear-gradient(45deg, #1DB954, #1ED760)" }
        ],
        modules: [
            {
                id: 1,
                title: "Módulo 1 — Fundamentos do Modelo",
                desc: "Entenda como lucrar com Airbnb sem possuir imóvel.",
                cover: "https://i.imgur.com/7bQfuEl.jpeg",
                lessons: [
                    { id: "aCxdQBlXYmg", title: "Aula 1 - Introdução", duration: "10:00" },
                    { id: "Cc-nKSx2Pc0", title: "Aula 2 - Conceitos Básicos", duration: "12:30" },
                    { id: "_2Si8ThUSjM", title: "Aula 3 - O Mercado", duration: "15:00" },
                    { id: "LfZ1CbV0Zew", title: "Aula 4 - Mentalidade", duration: "08:45" },
                    { id: "LLZAuMArOlc", title: "Aula 5 - Próximos Passos", duration: "11:20" }
                ]
            },
            {
                id: 2,
                title: "Módulo 2 — Fechando com Proprietários",
                desc: "Como negociar e estruturar acordos lucrativos.",
                cover: "https://i.imgur.com/8YBx7AA.jpeg",
                lessons: [
                    { id: "giQ74rVA2PA", title: "Aula 1 - Prospecção", duration: "14:00", si: "2bG-sqeF6q6cpapa" },
                    { id: "zks2dSuTiQg", title: "Aula 2 - A Abordagem", duration: "16:20", si: "gc8LMbetDNXLDo_x" },
                    { id: "TOXD4Qj0W7E", title: "Aula 3 - Negociação", duration: "20:00", si: "ER3IgyqfGVHf357n" },
                    { id: "rVo5CcBeZdg", title: "Aula 4 - Contratos", duration: "18:30", si: "hh48QN-BgCaQarY-" },
                    { id: "6XbKBnJntFI", title: "Aula 5 - Fechamento", duration: "09:50", si: "5imx4G7lXtFhIh4X" }
                ]
            },
            {
                id: 3,
                title: "Módulo 3 — Operação e Escala",
                desc: "Como gerar reservas e aumentar lucro.",
                cover: "https://i.imgur.com/YJ2bjRC.jpeg",
                lessons: [
                    { id: "JpsIU6xi5o0", title: "Aula 1 - Setup do Anúncio", duration: "22:15", si: "MV3ZJHoMPjtAX9K-" },
                    { id: "vL-mZInH004", title: "Aula 2 - Fotos que Vendem", duration: "13:40", si: "FQLLYd0Sj3fPvYVo" },
                    { id: "21taVabHA-I", title: "Aula 3 - Atendimento", duration: "11:00", si: "rXeSsjlMo0WAWt-p" },
                    { id: "9ELSQa5ESn4", title: "Aula 4 - Escala", duration: "25:00", si: "nRcNEkMOUAhQA8Yp" }
                ]
            },
            {
                id: 4,
                title: "Módulo Bônus — Segredos da Elite",
                desc: "Conteúdo exclusivo para membros.",
                cover: "https://placehold.co/600x800/1C1C24/FF385C?text=Em+Breve&font=roboto",
                lessons: []
            }
        ]
    },

    render: async () => {
        // Calculate Progress
        let totalLessons = 0;
        let watchedLessons = 0;
        HomeView.data.modules.forEach(m => {
            if (m.lessons) {
                totalLessons += m.lessons.length;
                m.lessons.forEach(l => {
                    if (Store.isVideoWatched(l.id)) watchedLessons++;
                });
            }
        });
        const progressPercent = totalLessons > 0 ? Math.round((watchedLessons / totalLessons) * 100) : 0;
        const userName = Store.state.user.name.split(' ')[0]; // First name

        const modulesHTML = HomeView.data.modules.map(module => `
            <div class="module-card" data-id="${module.id}">
                ${module.cover ? `<div class="module-cover-wrapper"><img src="${module.cover}" class="module-cover" alt="${module.title}"></div>` : ''}
                <div class="module-header">
                    <div class="module-info">
                        <h3>${module.title}</h3>
                        <p>${module.desc}</p>
                    </div>
                    <span class="material-symbols-rounded module-toggle-icon">expand_more</span>
                </div>
                <div class="module-lessons">
                    ${module.lessons.map(lesson => {
            const isWatched = Store.isVideoWatched(lesson.id) ? 'watched' : '';
            return `
                        <div class="lesson-item ${isWatched}" 
                             data-video-id="${lesson.id}" 
                             data-video-title="${lesson.title}" 
                             data-video-desc="${module.title}"
                             data-video-si="${lesson.si || ''}"
                             data-module-id="${module.id}">
                            <span class="material-symbols-rounded lesson-icon">
                                ${isWatched === 'watched' ? 'check_circle' : 'play_circle'}
                            </span>
                            <span class="lesson-title">${lesson.title}</span>
                            <span class="lesson-duration">${lesson.duration}</span>
                        </div>
                        `;
        }).join('')}
                </div>
            </div>
        `).join('');

        return `
            <div class="welcome-header">
                <div>
                    <span class="welcome-label">Bem-vindo de volta,</span>
                    <h1 class="welcome-name">${userName}</h1>
                </div>
                <div class="user-avatar">
                    <span class="material-symbols-rounded">person</span>
                </div>
            </div>

            <div class="progress-summary-card">
                <div class="progress-info">
                    <span class="progress-label">Seu Progresso</span>
                    <span class="progress-percent">${progressPercent}%</span>
                </div>
                <div class="progress-bar-main">
                    <div class="progress-fill-main" style="width: ${progressPercent}%"></div>
                </div>
                <p class="progress-text">
                    ${progressPercent === 0 ? 'Comece sua jornada hoje!' :
                progressPercent === 100 ? 'Parabéns! Você completou tudo!' :
                    'Você está mandando bem. Continue assim!'}
                </p>
            </div>
            
            <div class="modules-section">
                <div class="modules-header-row">
                    <h2 class="section-title" style="margin-left: 4px; margin-bottom: 0;">Seus Módulos</h2>
                    <div class="carousel-controls">
                        <button class="carousel-btn prev-btn"><span class="material-symbols-rounded">chevron_left</span></button>
                        <button class="carousel-btn next-btn"><span class="material-symbols-rounded">chevron_right</span></button>
                    </div>
                </div>
                <div class="modules-list" id="modules-track">
                    ${modulesHTML}
                </div>
            </div>
        `;
    },

    afterRender: async () => {
        // Module Expansion - using delegation for reliability
        document.querySelector('.modules-list')?.addEventListener('click', (e) => {
            const header = e.target.closest('.module-header');
            const cover = e.target.closest('.module-cover-wrapper');

            if (header || cover) {
                const card = header ? header.closest('.module-card') : cover.closest('.module-card');
                if (card) {
                    // Close others (Accordion style)
                    document.querySelectorAll('.module-card.expanded').forEach(c => {
                        if (c !== card) c.classList.remove('expanded');
                    });
                    card.classList.toggle('expanded');
                }
            }
        });

        // Lesson Click -> Go to Player
        document.querySelector('.modules-list')?.addEventListener('click', (e) => {
            const lessonItem = e.target.closest('.lesson-item');
            if (lessonItem) {
                e.stopPropagation();
                const videoId = lessonItem.dataset.videoId;
                if (videoId) {
                    Store.setCurrentVideo({
                        videoId,
                        title: lessonItem.dataset.videoTitle,
                        desc: lessonItem.dataset.videoDesc,
                        moduleId: lessonItem.dataset.moduleId,
                        si: lessonItem.dataset.videoSi || ''
                    });
                    Router.navigate('/assistir');
                }
            }
        });

        // Carousel Controls
        const track = document.getElementById('modules-track');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');

        if (track && prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                track.scrollBy({ left: -380, behavior: 'smooth' });
            });
            nextBtn.addEventListener('click', () => {
                track.scrollBy({ left: 380, behavior: 'smooth' });
            });
        }
    }
};

// ContinueView
const ContinueView = {
    render: async () => {
        const progress = Store.state.progress;
        const watchedVideos = Object.entries(progress)
            .filter(([_, data]) => data.watched)
            .sort((a, b) => new Date(b[1].lastSeen) - new Date(a[1].lastSeen));

        if (watchedVideos.length === 0) {
            return `
                <h2 class="section-title">Continuar Assistindo</h2>
                <div class="continue-empty">
                    <span class="material-symbols-rounded">history</span>
                    <p>Você ainda não começou nenhum vídeo.</p>
                    <a href="/" data-link class="continue-link">Explorar Módulos</a>
                </div>
            `;
        }

        const listHTML = watchedVideos.map(([id, data]) => `
            <div class="card continue-card" 
                 data-video-id="${id}" 
                 data-video-title="${data.title || 'Aula'}" 
                 data-video-desc="${data.desc || ''}"
                 data-video-si="${data.si || ''}"
                 data-module-id="1"> <!-- Helper: Default to 1 as we might not know, or need to save moduleId in progress -->
                <div class="continue-thumbnail">
                    <span class="material-symbols-rounded" style="color: rgba(255,255,255,0.7);">play_arrow</span>
                </div>
                <div class="continue-info">
                    <h4>${data.title || 'Aula Desconhecida'}</h4>
                    <p>${data.desc || ''}</p>
                    <div class="progress-bg">
                        <div class="progress-fill" style="width: ${data.watched ? '100%' : '50%'};"></div>
                    </div>
                </div>
            </div>
        `).join('');

        return `
            <h2 class="section-title">Continuar Assistindo</h2>
            <div class="continue-list">
                ${listHTML}
            </div>
        `;
    },

    afterRender: async () => {
        document.querySelectorAll('.continue-card').forEach(card => {
            card.addEventListener('click', () => {
                const { videoId, videoTitle, videoDesc, videoSi } = card.dataset;
                // Note: We might be missing moduleId here if we didn't save it. 
                // For now, let's try to find it or default it, or update save logic.
                // Assuming HomeView data is available, we can find it.
                let moduleId = 1;
                HomeView.data.modules.forEach(m => {
                    if (m.lessons.some(l => l.id === videoId)) moduleId = m.id;
                });

                Store.setCurrentVideo({
                    videoId,
                    title: videoTitle,
                    desc: videoDesc,
                    moduleId,
                    si: videoSi || ''
                });
                Router.navigate('/assistir');
            });
        });
    }
};

// MoreView
const MoreView = {
    render: async () => {
        const resources = [
            { title: "Modelo de proposta", icon: "description" },
            { title: "Checklist de anúncio", icon: "checklist" },
            { title: "Script de negociação", icon: "forum" },
            { title: "Aula bônus: Precificação", icon: "currency_exchange" }
        ];

        const cardsHTML = resources.map(item => `
            <div class="card resource-card">
                <span class="material-symbols-rounded resource-icon">${item.icon}</span>
                <span class="resource-title">${item.title}</span>
            </div>
        `).join('');

        return `
            <h2 class="section-title">Mais Conteúdos</h2>
            <div class="resources-grid">
                ${cardsHTML}
            </div>
        `;
    },
    afterRender: async () => {
        document.querySelectorAll('.resource-card').forEach(card => {
            card.addEventListener('click', () => {
                alert('Recurso em breve!');
            });
        });
    }
};

// LoginView
const LoginView = {
    render: async () => {
        const isRegistered = Store.isRegistered();
        const title = isRegistered ? 'Bem-vindo de volta' : 'Primeiro Acesso';
        const subtitle = isRegistered
            ? 'Insira suas credenciais para entrar'
            : 'Cadastre seu e-mail de compra e crie uma senha';
        const btnText = isRegistered ? 'Entrar' : 'Criar Acesso';
        const linkAction = isRegistered
            ? '<p class="login-footer-link" id="resetAccess">Esqueci minha senha / Redefinir</p>'
            : '';

        return `
            <div class="login-container">
                <div class="login-card">
                    <div class="login-logo">
                        <span class="material-symbols-rounded">${isRegistered ? 'lock' : 'lock_open'}</span>
                    </div>
                    
                    <h1 class="login-title">${title}</h1>
                    <p class="login-subtitle">${subtitle}</p>
                    
                    <form class="login-form" id="loginForm">
                        <div class="input-wrapper">
                            <label for="email">E-mail</label>
                            <input type="email" id="email" class="login-input" placeholder="seu@email.com" autocomplete="email" required>
                            <span class="material-symbols-rounded input-icon">mail</span>
                        </div>
                        
                        <div class="input-wrapper">
                            <label for="password">Senha</label>
                            <input type="password" id="password" class="login-input" placeholder="Mínimo 6 caracteres" autocomplete="${isRegistered ? 'current-password' : 'new-password'}" required minlength="6">
                            <span class="material-symbols-rounded input-icon">key</span>
                            <span class="material-symbols-rounded toggle-password" id="togglePassword">visibility</span>
                        </div>

                        <button type="submit" class="login-btn">${btnText}</button>
                        
                        <div class="error-message" id="loginError">
                            <span class="material-symbols-rounded">error</span>
                            <span id="errorText">Erro</span>
                        </div>

                        ${linkAction}
                    </form>
                </div>
            </div>
        `;
    },

    afterRender: async () => {
        const form = document.getElementById('loginForm');
        const errorMsg = document.getElementById('loginError');
        const errorText = document.getElementById('errorText');
        const card = document.querySelector('.login-card');
        const toggleBtn = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');
        const resetBtn = document.getElementById('resetAccess');

        const isRegistered = Store.isRegistered();

        // Toggle Password Visibility
        toggleBtn.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            toggleBtn.textContent = type === 'password' ? 'visibility' : 'visibility_off';
        });

        // Reset Action
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('Isso apagará seu cadastro e exigirá um novo registro. Continuar?')) {
                    Store.resetAccess();
                    Router.handleLocation(); // Reload view
                }
            });
        }

        // Form Submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            // Basic Validation
            if (!email.includes('@') || !email.includes('.')) {
                showError('E-mail inválido');
                return;
            }
            if (password.length < 6) {
                showError('A senha deve ter no mínimo 6 caracteres');
                return;
            }

            if (isRegistered) {
                // Login Mode
                if (Store.validateCredentials(email, password)) {
                    Store.login();
                    Router.navigate('/');
                } else {
                    showError('E-mail ou senha incorretos');
                }
            } else {
                // Registration Mode
                Store.register(email, password);
                Store.login(); // Auto login after register
                // Optional: Store name from email or default
                Store.setName(email.split('@')[0]);
                Router.navigate('/');
            }
        });

        function showError(msg) {
            errorText.textContent = msg;
            errorMsg.classList.add('visible');
            card.classList.remove('shake');
            void card.offsetWidth; // trigger reflow
            card.classList.add('shake');

            setTimeout(() => {
                errorMsg.classList.remove('visible');
            }, 3000);
        }
    }
};

// SettingsView
const SettingsView = {
    render: async () => {
        const user = Store.state.user;
        return `
            <h2 class="section-title">Configurações</h2>
            
            <div class="card setting-card">
                <h3>Perfil</h3>
                <div class="input-group">
                    <label>Seu Nome</label>
                    <input type="text" id="username-input" value="${user.name}" class="setting-input">
                </div>
            </div>

            <div class="card setting-card">
                <h3>Aparência</h3>
                <div class="theme-row">
                    <span>Modo Escuro</span>
                    <button id="theme-toggle" class="theme-btn">
                        ${user.theme === 'dark' ? 'Ativado' : 'Desativado'}
                    </button>
                </div>
            </div>

            <div class="card setting-card" style="text-align: center; margin-top: 20px;">
                <p style="color: var(--color-text-secondary); font-size: 12px;">Versão 1.0.0</p>
                <button id="logout-btn" class="logout-btn">Sair / Resetar</button>
            </div>
        `;
    },
    afterRender: async () => {
        const nameInput = document.getElementById('username-input');
        nameInput.addEventListener('input', (e) => {
            Store.setName(e.target.value);
        });

        const themeBtn = document.getElementById('theme-toggle');
        themeBtn.addEventListener('click', () => {
            const newTheme = Store.state.user.theme === 'dark' ? 'light' : 'dark';
            Store.setTheme(newTheme);
            themeBtn.textContent = newTheme === 'dark' ? 'Ativado' : 'Desativado';
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('Tem certeza? Isso apagará seu progresso salvo.')) {
                Store.logout(); // Use logout instead of reset for cleaner exit
            }
        });
    }
};

// --- ROUTER (Hash-Based) ---
const Router = {
    routes: {
        '/': HomeView,
        '/assistir': PlayerView,
        '/continuar': ContinueView,
        '/conteudos': MoreView,
        '/configuracoes': SettingsView,
        '/login': LoginView
    },

    init() {
        // Listen for hash changes
        window.addEventListener('hashchange', () => this.handleLocation());

        // Intercept global clicks
        document.body.addEventListener('click', e => {
            let target = e.target;
            // Find closest anchor with data-link
            while (target && target.tagName !== 'A') {
                target = target.parentNode;
            }

            if (target && target.matches('[data-link]')) {
                e.preventDefault();
                const path = target.getAttribute('href');
                this.navigate(path);
            }
        });

        // Initialize
        this.handleLocation();
    },

    navigate(path) {
        // Assume path is like "/" or "/continuar"
        // Convert to hash: #/continuar
        location.hash = path;
    },

    async handleLocation() {
        // Get hash: "#/continuar" -> "/continuar"
        let path = location.hash.slice(1) || '/';

        // Check Auth
        if (path !== '/login' && !Store.isAuthenticated()) {
            this.navigate('/login');
            return;
        }

        // Handle root cases
        if (path === '') path = '/';

        const route = this.routes[path] || this.routes['/'];

        this.updateActiveNav(path);

        const main = document.getElementById('main-content');
        // Scroll to top
        window.scrollTo(0, 0);
        main.innerHTML = await route.render();
        if (route.afterRender) await route.afterRender();

        // Hide nav on login page
        const nav = document.querySelector('.bottom-nav');
        if (path === '/login') {
            if (nav) nav.classList.add('hidden');
        } else {
            if (nav) nav.classList.remove('hidden');
        }
    },

    updateActiveNav(path) {
        if (!path) path = '/';

        // If we are in /assistir, maybe unhighlight all or highlight 'continue'? 
        // Or just keep the last one.
        // Let's just update normally. '/assistir' matches nothing, so all gray.

        document.querySelectorAll('.nav-item').forEach(item => {
            // Compare href with path
            const href = item.getAttribute('href');
            if (href === path) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
};

// --- APP INIT ---
document.addEventListener('DOMContentLoaded', () => {
    Store.init();
    Router.init();
});
