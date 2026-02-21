import { Router } from './router.js';
import { Store } from './store.js';

document.addEventListener('DOMContentLoaded', () => {
    Store.init();
    Router.init();
});

// Expose store for debugging if needed
window.Store = Store;
