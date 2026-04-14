// assets/js/controllers/MontadorCursoController.js

class MontadorCursoController {
    constructor() {
        this.cursoId = new URLSearchParams(window.location.search).get('id');
        this.checkAuth();
        
        if (!this.cursoId) {
            window.location.href = 'administracao.html';
            return;
        }

        this.cacheDOM();
        this.bindEvents();
        this.loadCourseData();
    }

    checkAuth() {
        const currentUserJson = sessionStorage.getItem('currentUser');
        if (!currentUserJson) {
            window.location.href = 'login.html';
            return;
        }
        const user = JSON.parse(currentUserJson);
        if (user.Role !== 'admin') {
            window.location.href = 'painel_aluno.html';
        }
    }

    cacheDOM() {
        this.cursoTitle = document.getElementById('course-title');
        this.modulosContainer = document.getElementById('modulos-container');

        this.formModulo = document.getElementById('form-modulo');
        this.formAula = document.getElementById('form-aula');
    }

    bindEvents() {
        if (this.formModulo) {
            this.formModulo.addEventListener('submit', (e) => this.handleModuloSubmit(e));
        }

        if (this.formAula) {
            this.formAula.addEventListener('submit', (e) => this.handleAulaSubmit(e));
        }
    }

    loadCourseData() {
        const curso = ServicoArmazenamento.getById('Cursos', 'ID_Curso', this.cursoId);
        if (!curso) {
            this.modulosContainer.innerHTML = '<div class="alert alert-danger">Curso não encontrado.</div>';
            return;
        }

        this.cursoTitle.innerText = `Gerenciando: ${curso.Titulo}`;
        this.renderGradeCurricular();
    }

    renderGradeCurricular() {
        const modulos = ServicoArmazenamento.getByProperty('Modulos', 'ID_Curso', this.cursoId).sort((a,b) => a.Ordem - b.Ordem);
        const aulasCompletas = ServicoArmazenamento.getAll('Aulas');

        if (modulos.length === 0) {
            this.modulosContainer.innerHTML = `
                <div class="card card-custom p-5 text-center border-dashed">
                    <i class="bi bi-folder-x fs-1 text-muted mb-3"></i>
                    <h5 class="text-muted">Nenhum módulo cadastrado neste curso.</h5>
                </div>
            `;
            return;
        }

        let html = '';
        modulos.forEach(modulo => {
            const aulasModulo = aulasCompletas.filter(a => String(a.ID_Modulo) === String(modulo.ID_Modulo)).sort((a,b) => a.Ordem - b.Ordem);
            
            html += `
                <div class="card card-custom mb-4 overflow-hidden">
                    <div class="card-header bg-primary-custom d-flex justify-content-between align-items-center py-3">
                        <h5 class="mb-0 text-white fw-bold"><span class="badge bg-dark me-2 border">${modulo.Ordem}</span> ${modulo.Titulo}</h5>
                        <button class="btn btn-sm btn-light text-primary fw-bold" onclick="window.prepareAulaModal(${modulo.ID_Modulo})">
                            <i class="bi bi-plus"></i> Nova Aula
                        </button>
                    </div>
                    <div class="card-body p-0 bg-dark">
                        <ul class="list-group list-group-flush">
            `;

            if (aulasModulo.length === 0) {
                html += `<li class="list-group-item bg-transparent text-muted text-center py-4">Nenhuma aula neste módulo</li>`;
            } else {
                aulasModulo.forEach(aula => {
                    let icon = 'bi-play-circle';
                    if (aula.TipoConteudo === 'Texto') icon = 'bi-file-earmark-text';
                    if (aula.TipoConteudo === 'Quiz') icon = 'bi-patch-question';

                    html += `
                        <li class="list-group-item bg-transparent text-white d-flex justify-content-between align-items-center border-secondary border-opacity-25">
                            <div>
                                <span class="badge bg-secondary me-2">${aula.Ordem}</span>
                                <i class="bi ${icon} text-primary me-2"></i> ${aula.Titulo}
                                <small class="text-muted ms-3"><i class="bi bi-clock"></i> ${aula.DuracaoMinutos} min</small>
                            </div>
                            <span class="badge rounded-pill bg-dark border">${aula.TipoConteudo}</span>
                        </li>
                    `;
                });
            }

            html += `
                        </ul>
                    </div>
                </div>
            `;
        });

        this.modulosContainer.innerHTML = html;
        this.updateTotaisCurso();
    }

    // --- Submits ---
    handleModuloSubmit(e) {
        e.preventDefault();
        const titulo = document.getElementById('m-titulo').value;
        const ordem = parseInt(document.getElementById('m-ordem').value);

        const newModulo = new Modulo(null, this.cursoId, titulo, ordem);
        ServicoArmazenamento.insert('Modulos', newModulo);

        this.formModulo.reset();
        bootstrap.Modal.getInstance(document.getElementById('moduloModal')).hide();
        this.renderGradeCurricular();
    }

    handleAulaSubmit(e) {
        e.preventDefault();
        const idModulo = document.getElementById('a-idModulo').value;
        const titulo = document.getElementById('a-titulo').value;
        const tipo = document.getElementById('a-tipo').value;
        const duracao = parseInt(document.getElementById('a-duracao').value);
        const ordem = parseInt(document.getElementById('a-ordem').value);
        const url = document.getElementById('a-url').value;

        const newAula = new Aula(null, idModulo, titulo, tipo, url, duracao, ordem);
        ServicoArmazenamento.insert('Aulas', newAula);

        this.formAula.reset();
        bootstrap.Modal.getInstance(document.getElementById('aulaModal')).hide();
        this.renderGradeCurricular();
    }

    updateTotaisCurso() {
        const modulos = ServicoArmazenamento.getByProperty('Modulos', 'ID_Curso', this.cursoId);
        const aulasCompletas = ServicoArmazenamento.getAll('Aulas');

        let totalAulas = 0;
        let totalMinutos = 0;

        modulos.forEach(m => {
            const aulasMod = aulasCompletas.filter(a => String(a.ID_Modulo) === String(m.ID_Modulo));
            totalAulas += aulasMod.length;
            totalMinutos += aulasMod.reduce((sum, a) => sum + parseInt(a.DuracaoMinutos || 0), 0);
        });

        const totalHoras = Math.ceil(totalMinutos / 60);

        // Atualizar o curso com os novos totais
        ServicoArmazenamento.update('Cursos', 'ID_Curso', this.cursoId, {
            TotalAulas: totalAulas,
            TotalHoras: totalHoras
        });
    }
}

// Global function to trigger modal with correct Modulo ID
window.prepareAulaModal = function(idModulo) {
    document.getElementById('a-idModulo').value = idModulo;
    const modal = new bootstrap.Modal(document.getElementById('aulaModal'));
    modal.show();
}

document.addEventListener('DOMContentLoaded', () => {
    new MontadorCursoController();
});
