import { Store } from '../store.js';
import { HomeView } from './home.js'; // To use openVideo

export const ContinueView = {
    render: async () => {
        const progress = Store.state.progress;
        const watchedVideos = Object.entries(progress)
            .filter(([_, data]) => data.watched)
            .sort((a, b) => new Date(b[1].lastSeen) - new Date(a[1].lastSeen)); // Recent first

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
            <div class="card continue-card" data-video-id="${id}" data-video-title="${data.title || 'Aula'}" data-video-desc="${data.desc || ''}">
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
                const { videoId, videoTitle, videoDesc } = card.dataset;
                HomeView.openVideo(videoId, videoTitle, videoDesc);
            });
        });
    }
};
