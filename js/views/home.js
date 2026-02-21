import { Store } from '../store.js';

export const HomeView = {
    data: {
        carousel: [
            { title: "Comece por aqui", image: "linear-gradient(45deg, #FF385C, #FF6B6B)" }, // Gradient placeholder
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
                    { id: "Cc-nKSx2Pc0", title: "Aula 2 - Conceitos Básicos", duration: "12:30", si: "NeUxXi9KfzM-Vdla" },
                    { id: "_2Si8ThUSjM", title: "Aula 3 - O Mercado", duration: "15:00", si: "ax-oEf6fTYSKgpOP" },
                    { id: "LfZ1CbV0Zew", title: "Aula 4 - Mentalidade", duration: "08:45", si: "boEYagUJi5dTuS5t" },
                    { id: "LLZAuMArOlc", title: "Aula 5 - Próximos Passos", duration: "11:20", si: "UVuU0Gz7_Y4uuN3y" }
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

        // Helper to generate Modules HTML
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
                        <div class="lesson-item ${isWatched}" data-video-id="${lesson.id}" data-video-title="${lesson.title}" data-video-desc="${module.title}" data-video-si="${lesson.si || ''}">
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
            
            <div class="modules-list">
                <h2 class="section-title" style="margin-left: 4px;">Seus Módulos</h2>
                ${modulesHTML}
            </div>
        `;
    },

    afterRender: async () => {
        // Module Expansion - using delegation for reliability
        const modulesList = document.querySelector('.modules-list');
        if (modulesList) {
            modulesList.addEventListener('click', (e) => {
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

            // Lesson Click - using delegation for reliability
            modulesList.addEventListener('click', (e) => {
                const lessonItem = e.target.closest('.lesson-item');
                if (lessonItem) {
                    e.stopPropagation();
                    const videoId = lessonItem.dataset.videoId;
                    const title = lessonItem.dataset.videoTitle;
                    const desc = lessonItem.dataset.videoDesc;

                    const si = lessonItem.dataset.videoSi;

                    if (videoId) {
                        HomeView.openVideo(videoId, title, desc, si);
                    }
                }
            });
        }

        // Setup Modal Close Logic
        const modal = document.getElementById('video-modal');
        const closeBtn = modal.querySelector('.close-modal');

        const closeModal = () => {
            modal.classList.remove('visible');
            const iframe = modal.querySelector('iframe');
            iframe.src = ''; // Stop video
        };

        // Remove existing listeners to avoid duplicates if re-rendering (basic approach)
        // ideally router handles cleanup but for now this is fine given the DOM is wiped
        closeBtn.onclick = closeModal;
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
    },

    openVideo(videoId, title, desc, si) {
        const modal = document.getElementById('video-modal');
        const iframe = modal.querySelector('iframe');
        const titleEl = document.getElementById('video-title');
        const descEl = document.getElementById('video-desc');

        // YouTube Embed URL
        let embedUrl = `https://www.youtube.com/embed/${videoId}?controls=0&modestbranding=1&rel=0&showinfo=0&autoplay=1`;
        if (si) embedUrl += `&si=${si}`;

        iframe.src = embedUrl;
        titleEl.textContent = title;
        descEl.textContent = desc;

        modal.classList.add('visible');

        // Update Store
        Store.markVideoWatched(videoId, { title, desc });

        // Refresh UI state for "watched" icon (hacky but works for SPA without reactivity)
        const lessonItem = document.querySelector(`.lesson-item[data-video-id="${videoId}"]`);
        if (lessonItem) {
            lessonItem.classList.add('watched');
            const icon = lessonItem.querySelector('.lesson-icon');
            icon.textContent = 'check_circle';
        }
    }
};
