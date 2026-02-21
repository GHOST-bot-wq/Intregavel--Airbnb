export const Store = {
    state: {
        user: {
            name: 'Visitante',
            theme: 'light' // Forçar sempre claro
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
            this.state = JSON.parse(saved);
            this.state.user.theme = 'light'; // Forçar tema claro para quem tinha o escuro salvo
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

    markVideoWatched(videoId, meta = {}) {
        if (!this.state.progress[videoId]) {
            this.state.progress[videoId] = {};
        }
        this.state.progress[videoId].watched = true;
        this.state.progress[videoId].lastSeen = new Date().toISOString();
        // Save metadata for display in "Continue Watching"
        if (meta.title) this.state.progress[videoId].title = meta.title;
        if (meta.desc) this.state.progress[videoId].desc = meta.desc; // Module name

        this.save();
    },

    // Check if video is watched
    isVideoWatched(videoId) {
        return this.state.progress[videoId]?.watched || false;
    }
};
