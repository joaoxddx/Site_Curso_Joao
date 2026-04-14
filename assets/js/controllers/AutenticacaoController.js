// assets/js/controllers/AutenticacaoController.js

class AutenticacaoController {
    constructor() {
        this.loginForm = document.getElementById('form-login');
        this.registerForm = document.getElementById('form-register');
        this.alertContainer = document.getElementById('alert-container');

        this.bindEvents();
        this.checkAuth();
    }

    bindEvents() {
        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        if (this.registerForm) {
            this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
    }

    // Impede acesso duplo se já estiver logado
    checkAuth() {
        const currentUser = sessionStorage.getItem('currentUser');
        if (currentUser) {
            const user = JSON.parse(currentUser);
            this.redirectUser(user.Role);
        }
    }

    showAlert(message, type = 'danger') {
        this.alertContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const senha = document.getElementById('login-senha').value;

        // Fetch user from simulated database
        const users = ServicoArmazenamento.getByProperty('Usuarios', 'Email', email);

        if (users.length > 0 && users[0].SenhaHash === senha) {
            const user = users[0];
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            this.showAlert('Login com sucesso! Redirecionando...', 'success');
            setTimeout(() => this.redirectUser(user.Role), 1000);
        } else {
            this.showAlert('Credenciais inválidas. Tente novamente.');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const nome = document.getElementById('reg-nome').value;
        const email = document.getElementById('reg-email').value;
        const senha = document.getElementById('reg-senha').value;
        const role = document.getElementById('reg-role').value;

        // Validation - Check if email exists
        const existingUser = ServicoArmazenamento.getByProperty('Usuarios', 'Email', email);
        if (existingUser.length > 0) {
            this.showAlert('Este e-mail já está em uso.');
            return;
        }

        const newUser = new Usuario(null, nome, email, senha, null, role);
        ServicoArmazenamento.insert('Usuarios', newUser);

        this.showAlert('Conta criada com sucesso! Faça login para continuar.', 'success');
        
        // Switch to login tab safely after 1.5s
        setTimeout(() => {
            document.getElementById('login-tab').click();
            document.getElementById('login-email').value = email;
            this.alertContainer.innerHTML = ''; // clear alert
            this.registerForm.reset();
        }, 1500);
    }

    redirectUser(role) {
        if (role === 'admin') {
            window.location.href = 'administracao.html';
        } else {
            window.location.href = 'painel_aluno.html'; // Visão do estudante
        }
    }

    static logout() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new AutenticacaoController();
});
