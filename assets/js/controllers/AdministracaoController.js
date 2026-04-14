// assets/js/controllers/AdministracaoController.js

class AdministracaoController {
    constructor() {
        this.checkAuth();
        
        this.cacheDOM();
        this.bindEvents();
        this.loadData();
    }

    checkAuth() {
        const currentUserJson = sessionStorage.getItem('currentUser');
        if (!currentUserJson) {
            window.location.href = 'login.html';
            return;
        }
        this.user = JSON.parse(currentUserJson);
        if (this.user.Role !== 'admin') {
            window.location.href = 'painel_aluno.html';
        } else {
            document.getElementById('admin-name').innerText = `Gestor: ${this.user.NomeCompleto}`;
        }
    }

    cacheDOM() {
        // Formulários
        this.formCurso = document.getElementById('form-curso');
        this.formCategoria = document.getElementById('form-categoria');
        this.formTrilha = document.getElementById('form-trilha');

        // Tabelas
        this.tbodyCursos = document.getElementById('tbody-cursos');
        this.tbodyCategorias = document.getElementById('tbody-categorias');
        this.tbodyTrilhas = document.getElementById('tbody-trilhas');
        this.tbodyUsuarios = document.getElementById('tbody-usuarios');

        // Selects
        this.selectCatCurso = document.getElementById('c-categoria');
        this.selectCatTrilha = document.getElementById('t-categoria');

        // Logout
        this.btnLogout = document.getElementById('btn-logout');
    }

    bindEvents() {
        if (this.btnLogout) {
            this.btnLogout.addEventListener('click', () => {
                sessionStorage.removeItem('currentUser');
                window.location.replace('login.html');
            });
        }

        if (this.formCategoria) {
            this.formCategoria.addEventListener('submit', (e) => this.handleCategoriaSubmit(e));
        }

        if (this.formCurso) {
            this.formCurso.addEventListener('submit', (e) => this.handleCursoSubmit(e));
        }

        if (this.formTrilha) {
            this.formTrilha.addEventListener('submit', (e) => this.handleTrilhaSubmit(e));
        }
    }

    loadData() {
        this.renderCategorias();
        this.renderCursos();
        this.renderTrilhas();
        this.renderUsuarios();
        this.populateCategorySelects();
    }

    populateCategorySelects() {
        const categorias = ServicoArmazenamento.getAll('Categorias');
        let options = '<option value="">Selecione uma Categoria</option>';
        categorias.forEach(c => {
            options += `<option value="${c.ID_Categoria}">${c.Nome}</option>`;
        });
        if (this.selectCatCurso) this.selectCatCurso.innerHTML = options;
        if (this.selectCatTrilha) this.selectCatTrilha.innerHTML = options;
    }

    // --- Categoria Logic ---
    handleCategoriaSubmit(e) {
        e.preventDefault();
        const nome = document.getElementById('cat-nome').value;
        const desc = document.getElementById('cat-desc').value;

        const newCat = new Categoria(null, nome, desc);
        ServicoArmazenamento.insert('Categorias', newCat);

        this.formCategoria.reset();
        bootstrap.Modal.getInstance(document.getElementById('categoriaModal')).hide();
        this.loadData();
    }

    renderCategorias() {
        const categorias = ServicoArmazenamento.getAll('Categorias');
        this.tbodyCategorias.innerHTML = categorias.map(c => `
            <tr>
                <td>${c.ID_Categoria}</td>
                <td>${c.Nome}</td>
                <td>${c.Descricao}</td>
            </tr>
        `).join('');
    }

    // --- Curso Logic ---
    handleCursoSubmit(e) {
        e.preventDefault();
        const titulo = document.getElementById('c-titulo').value;
        const desc = document.getElementById('c-desc').value;
        const idCat = document.getElementById('c-categoria').value;
        const nivel = document.getElementById('c-nivel').value;
        const img = document.getElementById('c-img').value;

        const newCurso = new Curso(null, titulo, desc, this.user.ID_Usuario, idCat, nivel, null, 0, 0, img);
        ServicoArmazenamento.insert('Cursos', newCurso);

        this.formCurso.reset();
        bootstrap.Modal.getInstance(document.getElementById('cursoModal')).hide();
        this.loadData();
    }

    renderCursos() {
        const cursos = ServicoArmazenamento.getAll('Cursos');
        const categorias = ServicoArmazenamento.getAll('Categorias');

        this.tbodyCursos.innerHTML = cursos.map(c => {
            const cat = categorias.find(cat => cat.ID_Categoria == c.ID_Categoria);
            return `
            <tr>
                <td>${c.ID_Curso}</td>
                <td>${c.Titulo}</td>
                <td><span class="badge text-bg-secondary">${cat ? cat.Nome : 'N/A'}</span></td>
                <td>${c.Nivel}</td>
                <td>
                    <a href="montador_curso.html?id=${c.ID_Curso}" class="btn btn-sm btn-outline-primary shadow-sm"><i class="bi bi-tools"></i> Montar Grade (Módulos/Aulas)</a>
                </td>
            </tr>
        `}).join('');
    }

    // --- Trilha Logic ---
    handleTrilhaSubmit(e) {
        e.preventDefault();
        const titulo = document.getElementById('t-titulo').value;
        const idCat = document.getElementById('t-categoria').value;
        const desc = document.getElementById('t-desc').value;

        const newTrilha = new Trilha(null, titulo, desc, idCat);
        ServicoArmazenamento.insert('Trilhas', newTrilha);

        this.formTrilha.reset();
        bootstrap.Modal.getInstance(document.getElementById('trilhaModal')).hide();
        this.loadData();
    }

    renderTrilhas() {
        const trilhas = ServicoArmazenamento.getAll('Trilhas');
        const categorias = ServicoArmazenamento.getAll('Categorias');

        this.tbodyTrilhas.innerHTML = trilhas.map(t => {
            const cat = categorias.find(cat => cat.ID_Categoria == t.ID_Categoria);
            return `
            <tr>
                <td>${t.ID_Trilha}</td>
                <td>${t.Titulo}</td>
                <td>${cat ? cat.Nome : 'N/A'}</td>
            </tr>
        `}).join('');
    }

    // --- Relatório Usuários Logic ---
    renderUsuarios() {
        if (!this.tbodyUsuarios) return;
        
        const usuarios = ServicoArmazenamento.getAll('Usuarios').filter(u => u.Role === 'student');
        const assinaturas = ServicoArmazenamento.getAll('Assinaturas');
        const planos = ServicoArmazenamento.getAll('Planos');

        this.tbodyUsuarios.innerHTML = usuarios.map(u => {
            // Pegar assinatura ativa deste usuario
            const userAssinaturas = assinaturas.filter(a => String(a.ID_Usuario) === String(u.ID_Usuario) && new Date(a.DataFim) >= new Date()).sort((a,b) => new Date(b.DataFim) - new Date(a.DataFim));
            const ativa = userAssinaturas.length > 0 ? userAssinaturas[0] : null;
            
            let badgeHtml = '<span class="badge bg-secondary">Grátis / Sem Plano</span>';
            let dataVencimento = '-';

            if (ativa) {
                const planoRef = planos.find(p => String(p.ID_Plano) === String(ativa.ID_Plano));
                if (planoRef) {
                    badgeHtml = `<span class="badge bg-success">${planoRef.Nome}</span>`;
                    dataVencimento = new Date(ativa.DataFim).toLocaleDateString();
                }
            }

            return `
            <tr>
                <td>${u.ID_Usuario}</td>
                <td>${u.NomeCompleto}</td>
                <td>${u.Email}</td>
                <td>${badgeHtml}</td>
                <td>${dataVencimento}</td>
            </tr>
            `;
        }).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AdministracaoController();
});
