// assets/js/controllers/AdminController.js

class AdminController {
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
            window.location.href = 'dashboard.html';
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
                window.location.href = 'login.html';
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
        this.populateCategorySelects();
    }

    populateCategorySelects() {
        const categorias = StorageService.getAll('Categorias');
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
        StorageService.insert('Categorias', newCat);

        this.formCategoria.reset();
        bootstrap.Modal.getInstance(document.getElementById('categoriaModal')).hide();
        this.loadData();
    }

    renderCategorias() {
        const categorias = StorageService.getAll('Categorias');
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
        StorageService.insert('Cursos', newCurso);

        this.formCurso.reset();
        bootstrap.Modal.getInstance(document.getElementById('cursoModal')).hide();
        this.loadData();
    }

    renderCursos() {
        const cursos = StorageService.getAll('Cursos');
        const categorias = StorageService.getAll('Categorias');

        this.tbodyCursos.innerHTML = cursos.map(c => {
            const cat = categorias.find(cat => cat.ID_Categoria == c.ID_Categoria);
            return `
            <tr>
                <td>${c.ID_Curso}</td>
                <td>${c.Titulo}</td>
                <td><span class="badge text-bg-secondary">${cat ? cat.Nome : 'N/A'}</span></td>
                <td>${c.Nivel}</td>
                <td>
                    <a href="course_builder.html?id=${c.ID_Curso}" class="btn btn-sm btn-outline-primary shadow-sm"><i class="bi bi-tools"></i> Montar Grade (Módulos/Aulas)</a>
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
        StorageService.insert('Trilhas', newTrilha);

        this.formTrilha.reset();
        bootstrap.Modal.getInstance(document.getElementById('trilhaModal')).hide();
        this.loadData();
    }

    renderTrilhas() {
        const trilhas = StorageService.getAll('Trilhas');
        const categorias = StorageService.getAll('Categorias');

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
}

document.addEventListener('DOMContentLoaded', () => {
    new AdminController();
});
