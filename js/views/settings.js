import { Store } from '../store.js';

export const SettingsView = {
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



        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('Tem certeza? Isso apagará seu progresso salvo.')) {
                Store.reset();
            }
        });
    }
};
