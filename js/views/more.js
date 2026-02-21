export const MoreView = {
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
