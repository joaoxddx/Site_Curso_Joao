// assets/js/controllers/SalaAulaController.js

class SalaAulaController {
    constructor() {
        this.cursoId = new URLSearchParams(window.location.search).get('id');
        this.checkAuth();

        if (!this.cursoId) {
            window.location.href = 'painel_aluno.html';
            return;
        }

        this.aulaAtualId = null;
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
        this.user = JSON.parse(currentUserJson);
    }

    cacheDOM() {
        this.courseTitle = document.getElementById('course-title');
        this.accordionModulos = document.getElementById('accordionModulos');

        this.playerFrame = document.getElementById('player-frame');
        this.aulaTitle = document.getElementById('aula-title');
        this.aulaDesc = document.getElementById('aula-desc');

        this.btnMarcarConcluida = document.getElementById('btn-marcar-concluida');
        this.progressoText = document.getElementById('progresso-text');
        this.progressoBar = document.getElementById('progresso-bar');
        this.btnCertificado = document.getElementById('btn-certificado');
    }

    bindEvents() {
        if (this.btnMarcarConcluida) {
            this.btnMarcarConcluida.addEventListener('click', () => this.toggleConclusao());
        }
    }

    loadCourseData() {
        this.curso = ServicoArmazenamento.getById('Cursos', 'ID_Curso', this.cursoId);
        if (!this.curso) {
            window.location.href = 'painel_aluno.html';
            return;
        }

        this.courseTitle.innerText = this.curso.Titulo;
        this.modulos = ServicoArmazenamento.getByProperty('Modulos', 'ID_Curso', this.cursoId).sort((a, b) => a.Ordem - b.Ordem);
        const todasAulas = ServicoArmazenamento.getAll('Aulas');

        this.aulasCurso = todasAulas.filter(a => this.modulos.map(m => String(m.ID_Modulo)).includes(String(a.ID_Modulo)));
        this.progressoUsuario = ServicoArmazenamento.getByProperty('Progresso_Aulas', 'ID_Usuario', this.user.ID_Usuario);

        this.renderSidebar();
        this.updateProgressGeral();

        if (this.aulasCurso.length > 0) {
            // Tenta carregar a primeira não concluída, ou a primeira de todas
            const aulaNaoConcluida = this.aulasCurso.find(a => !this.isAulaConcluida(a.ID_Aula));
            if (aulaNaoConcluida) {
                this.loadAula(aulaNaoConcluida.ID_Aula);
            } else {
                this.loadAula(this.aulasCurso[0].ID_Aula);
            }
        }
    }

    isAulaConcluida(idAula) {
        return this.progressoUsuario.some(p => String(p.ID_Aula) === String(idAula) && p.Status === 'Concluído');
    }

    renderSidebar() {
        let html = '';
        this.modulos.forEach((modulo, index) => {
            const collapseId = `collapseMod${modulo.ID_Modulo}`;
            const isFirst = index === 0 ? 'show' : '';
            const btnCollapsed = index === 0 ? '' : 'collapsed';

            const aulasModulo = this.aulasCurso.filter(a => String(a.ID_Modulo) === String(modulo.ID_Modulo)).sort((a, b) => a.Ordem - b.Ordem);

            html += `
            <div class="accordion-item bg-transparent border-secondary border-opacity-25 mb-2 rounded">
                <h2 class="accordion-header">
                    <button class="accordion-button ${btnCollapsed} bg-dark text-white rounded" type="button" data-bs-toggle="collapse" data-bs-target="#${collapseId}">
                        ${modulo.Ordem}. ${modulo.Titulo}
                    </button>
                </h2>
                <div id="${collapseId}" class="accordion-collapse collapse ${isFirst}" data-bs-parent="#accordionModulos">
                    <div class="accordion-body p-0">
                        <div class="list-group list-group-flush">
            `;

            aulasModulo.forEach(aula => {
                const isConcluida = this.isAulaConcluida(aula.ID_Aula);
                const checkIcon = isConcluida ? '<i class="bi bi-check-circle-fill text-success ms-auto"></i>' : '';
                const typeIcon = aula.TipoConteudo === 'Vídeo' ? 'bi-play-circle' : 'bi-file-text';

                html += `
                    <button class="list-group-item list-group-item-action bg-transparent text-white aula-item d-flex align-items-center py-3 border-secondary border-opacity-10" id="item-aula-${aula.ID_Aula}" onclick="window.salaAulaCtrl.loadAula(${aula.ID_Aula})">
                        <i class="bi ${typeIcon} me-3 text-muted"></i>
                        <div class="text-start" style="flex: 1;">
                            <small class="d-block text-muted">Aula ${aula.Ordem}</small>
                            <span style="font-size: 0.9rem;">${aula.Titulo}</span>
                        </div>
                        ${checkIcon}
                    </button>
                `;
            });

            html += `
                        </div>
                    </div>
                </div>
            </div>`;
        });

        this.accordionModulos.innerHTML = html;
    }

    loadAula(idAula) {
        this.aulaAtualId = idAula;
        const aula = this.aulasCurso.find(a => String(a.ID_Aula) === String(idAula));
        if (!aula) return;

        // Atualizar UI da sidebar
        document.querySelectorAll('.aula-item').forEach(el => el.classList.remove('active'));
        const item = document.getElementById(`item-aula-${idAula}`);
        if (item) item.classList.add('active');

        // Atualizar painel principal
        this.aulaTitle.innerText = `${aula.Ordem}. ${aula.Titulo}`;
        this.aulaDesc.innerHTML = `<strong>Tipo:</strong> ${aula.TipoConteudo} &nbsp;|&nbsp; <strong>Duração:</strong> ${aula.DuracaoMinutos} min <br><br> <a href="${aula.URL_Conteudo}" target="_blank" class="text-primary-custom">Abrir link do conteúdo em nova aba <i class="bi bi-box-arrow-up-right me-1"></i></a>`;

        // Mock de player
        if (aula.TipoConteudo === 'Vídeo') {
            // Fake Youtube UI
            this.playerFrame.innerHTML = `
                <div class="w-100 h-100 bg-secondary d-flex align-items-center justify-content-center text-white flex-column" style="background: radial-gradient(circle, #374151 0%, #111827 100%);">
                    <i class="bi bi-play-circle-fill text-white shadow-sm" style="font-size: 5rem; cursor:pointer;" onclick="this.parentElement.innerHTML='<h2 class=\"text-white fade-in\">Vídeo Exibido (Mock)</h3>'"></i>
                    <p class="mt-3 text-white-50">Clique para simular vídeo</p>
                </div>
             `;
        } else {
            this.playerFrame.innerHTML = `
                <div class="w-100 h-100 bg-dark d-flex align-items-center justify-content-center text-white flex-column shadow-inner">
                    <i class="bi bi-file-earmark-text text-muted" style="font-size: 4rem;"></i>
                    <h5 class="mt-3 text-muted">Conteúdo de Leitura</h5>
                </div>
             `;
        }

        // Atualizar botão de concluir
        const concluida = this.isAulaConcluida(idAula);
        this.updateBtnConcluirVisual(concluida);
    }

    updateBtnConcluirVisual(isConcluido) {
        if (isConcluido) {
            this.btnMarcarConcluida.innerHTML = `<i class="bi bi-check-all"></i> Aula Concluída`;
            this.btnMarcarConcluida.classList.add('concluido');
            this.btnMarcarConcluida.classList.remove('btn-outline-secondary');
        } else {
            this.btnMarcarConcluida.innerHTML = `<i class="bi bi-check-circle"></i> Marcar como Concluída`;
            this.btnMarcarConcluida.classList.remove('concluido');
            this.btnMarcarConcluida.classList.add('btn-outline-secondary');
        }
    }

    toggleConclusao() {
        if (!this.aulaAtualId) return;

        const isConcluido = this.isAulaConcluida(this.aulaAtualId);
        if (!isConcluido) {
            const prog = new ProgressoAula(this.user.ID_Usuario, this.aulaAtualId, new Date().toISOString(), 'Concluído');
            ServicoArmazenamento.insert('Progresso_Aulas', prog);
            this.progressoUsuario.push(prog);
        } else {
            // Permite desmarcar (opcional pragmatismo academico)
            ServicoArmazenamento.delete('Progresso_Aulas', 'ID_Aula', this.aulaAtualId); // simplificado, apagando
            this.progressoUsuario = this.progressoUsuario.filter(p => String(p.ID_Aula) !== String(this.aulaAtualId));
        }

        this.updateBtnConcluirVisual(!isConcluido);
        this.renderSidebar(); // refresh icons

        const isNowConcluida = !isConcluido;
        if (isNowConcluida) {
            this.updateProgressGeral(true); // dispara validação de confeti
        } else {
            this.updateProgressGeral(false);
        }

        setTimeout(() => this.loadAula(this.aulaAtualId), 100); // re-focus
    }

    updateProgressGeral(shouldCelebrate = false) {
        const total = this.aulasCurso.length;
        if (total === 0) return;

        const concluidas = this.progressoUsuario.filter(p => p.Status === 'Concluído').length;
        const perc = Math.round((concluidas / total) * 100);

        this.progressoText.innerText = `${perc}% (${concluidas}/${total})`;
        this.progressoBar.style.width = `${perc}%`;

        if (perc === 100) {
            this.progressoBar.classList.remove('bg-secondary');
            this.progressoBar.classList.add('bg-success');
            this.btnCertificado.classList.remove('d-none');

            // Registra Conclusao na Matricula se ainda nao registrou
            const matriculas = ServicoArmazenamento.getByProperty('Matriculas', 'ID_Usuario', this.user.ID_Usuario);
            const mat = matriculas.find(m => String(m.ID_Curso) === String(this.cursoId));
            if (mat && !mat.DataConclusao) {
                ServicoArmazenamento.update('Matriculas', 'ID_Matricula', mat.ID_Matricula, { DataConclusao: new Date().toISOString() });
            }

            if (shouldCelebrate && window.confetti) {
                confetti({
                    particleCount: 150,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        } else {
            this.progressoBar.classList.add('bg-secondary');
            this.progressoBar.classList.remove('bg-success');
            this.btnCertificado.classList.add('d-none');
        }
    }
}

// Handler glogal para certificado
window.emitirCertificado = function () {
    const cursoId = new URLSearchParams(window.location.search).get('id');
    const userJson = sessionStorage.getItem('currentUser');
    if (!userJson) return;
    const user = JSON.parse(userJson);

    // Verifica se ja expediu
    const certificadosExistentes = ServicoArmazenamento.getByProperty('Certificados', 'ID_Usuario', user.ID_Usuario);
    const certCurso = certificadosExistentes.find(c => String(c.ID_Curso) === String(cursoId));

    if (certCurso) {
        window.open(`certificado.html?id=${certCurso.ID_Certificado}`, '_blank');
        return;
    }

    // Gera um novo
    const uniqHash = 'CTF-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const newCertificado = new Certificado(null, user.ID_Usuario, cursoId, null, uniqHash, new Date().toISOString());
    const saved = ServicoArmazenamento.insert('Certificados', newCertificado);

    window.open(`certificado.html?id=${saved.ID_Certificado}`, '_blank');
}

document.addEventListener('DOMContentLoaded', () => {
    window.salaAulaCtrl = new SalaAulaController();
});
