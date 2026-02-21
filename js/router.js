import { HomeView } from './views/home.js';
import { ContinueView } from './views/continue.js';
import { MoreView } from './views/more.js';
import { SettingsView } from './views/settings.js';

export const Router = {
    routes: {
        '/': HomeView,
        '/continuar': ContinueView,
        '/conteudos': MoreView,
        '/configuracoes': SettingsView
    },

    init() {
        window.addEventListener('popstate', () => this.handleLocation());

        document.body.addEventListener('click', e => {
            const link = e.target.closest('[data-link]');
            if (link) {
                e.preventDefault();
                this.navigate(link.getAttribute('href'));
            }
        });

        this.handleLocation();
    },

    navigate(path) {
        window.history.pushState({}, '', path);
        this.handleLocation();
    },

    async handleLocation() {
        const path = window.location.pathname;
        const route = this.routes[path] || this.routes['/'];

        // Update Active Nav State
        this.updateActiveNav(path);

        // Render View
        const main = document.getElementById('main-content');
        main.innerHTML = await route.render();
        if (route.afterRender) await route.afterRender();
    },

    updateActiveNav(path) {
        document.querySelectorAll('.nav-item').forEach(item => {
            if (item.getAttribute('href') === path) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
};
