// assets/js/controllers/DashboardController.js

class DashboardController {
    constructor() {
        this.checkAuth();
        this.cacheDOM();
        this.bindEvents();
        this.loadMatriculas();
        this.loadCertificados();
        this.populateCatalogo();
    }

    checkAuth() {
        const currentUserJson = sessionStorage.getItem('currentUser');
        if (!currentUserJson) {
            window.location.href = 'login.html';
            return;
        }
        this.user = JSON.parse(currentUserJson);
        document.getElementById('user-greeting').innerText = `Olá, ${this.user.NomeCompleto}`;
    }

    cacheDOM() {
        this.matriculasContainer = document.getElementById('matriculas-container');
        this.certificadosContainer = document.getElementById('certificados-container');
        this.catalogoCursos = document.getElementById('catalogo-cursos');
        this.btnLogout = document.getElementById('btn-logout');
        
        // Modal tabs behavior
        const tabLinks = document.querySelectorAll('.nav-link[data-bs-toggle="tab"]');
        tabLinks.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabLinks.forEach(t => {
                    t.classList.remove('active', 'border-bottom', 'border-primary', 'border-3');
                    t.classList.add('text-muted');
                    t.classList.remove('text-white');
                });
                e.target.classList.add('active', 'border-bottom', 'border-primary', 'border-3', 'text-white');
                e.target.classList.remove('text-muted');
            });
        });
    }

    bindEvents() {
        if(this.btnLogout) {
            this.btnLogout.addEventListener('click', () => {
                sessionStorage.removeItem('currentUser');
                window.location.href = 'login.html';
            });
        }
    }

    loadMatriculas() {
        // Encontrar as matrículas do usuário
        const matriculas = StorageService.getByProperty('Matriculas', 'ID_Usuario', this.user.ID_Usuario);
        const cursos = StorageService.getAll('Cursos');
        const progressoAulas = StorageService.getByProperty('Progresso_Aulas', 'ID_Usuario', this.user.ID_Usuario);
        const aulasCompletas = StorageService.getAll('Aulas');

        if (matriculas.length === 0) {
            this.matriculasContainer.innerHTML = `
                <div class="col-12 text-center text-muted py-5">
                    <i class="bi bi-box-seam display-4 mb-3 d-block"></i>
                    <p>Você ainda não está matriculado em nenhum curso.</p>
                    <button class="btn btn-primary mt-2" data-bs-toggle="modal" data-bs-target="#matricularModal">Explorar Cursos</button>
                </div>
            `;
            return;
        }

        let html = '';
        matriculas.forEach(mat => {
            const curso = cursos.find(c => String(c.ID_Curso) === String(mat.ID_Curso));
            if(!curso) return;

            // Calcular progresso
            // 1. Pegar aulas desse curso
            const modulosCurso = StorageService.getByProperty('Modulos', 'ID_Curso', curso.ID_Curso);
            const idsModulos = modulosCurso.map(m => String(m.ID_Modulo));
            const aulasDoCurso = aulasCompletas.filter(a => idsModulos.includes(String(a.ID_Modulo)));
            const totalAulasRel = aulasDoCurso.length;

            // 2. Pegar quantas aulas estão concluidas
            const idsAulasDoCurso = aulasDoCurso.map(a => String(a.ID_Aula));
            const concluidas = progressoAulas.filter(p => idsAulasDoCurso.includes(String(p.ID_Aula)) && p.Status === 'Concluído').length;

            const perc = totalAulasRel > 0 ? Math.round((concluidas / totalAulasRel) * 100) : 0;

            html += `
            <div class="col-md-6 col-lg-4">
                <div class="card card-custom h-100">
                    <img src="${curso.ImgUrl}" class="card-img-top" style="height: 180px; object-fit: cover; border-top-left-radius: 16px; border-top-right-radius: 16px;">
                    <div class="card-body">
                        <h5 class="card-title fw-bold">${curso.Titulo}</h5>
                        <p class="card-text small text-muted"><i class="bi bi-calendar-check"></i> Matriculado em: ${new Date(mat.DataMatricula).toLocaleDateString()}</p>
                        
                        <div class="mt-4">
                            <div class="d-flex justify-content-between mb-1">
                                <span class="small fw-semibold">Progresso</span>
                                <span class="small text-primary-custom fw-bold">${perc}%</span>
                            </div>
                            <div class="progress bg-dark" style="height: 8px;">
                                <div class="progress-bar bg-primary-custom" role="progressbar" style="width: ${perc}%"></div>
                            </div>
                            <div class="small text-muted mt-2">${concluidas} de ${totalAulasRel} aulas concluídas</div>
                        </div>
                    </div>
                    <div class="card-footer bg-transparent border-0 pb-3 text-center">
                        <a href="player.html?id=${curso.ID_Curso}" class="btn btn-primary w-100">Continuar Estudando</a>
                    </div>
                </div>
            </div>`;
        });

        this.matriculasContainer.innerHTML = html;
    }

    loadCertificados() {
        const certificados = StorageService.getByProperty('Certificados', 'ID_Usuario', this.user.ID_Usuario);
        const cursos = StorageService.getAll('Cursos');

        if (certificados.length === 0) {
            this.certificadosContainer.innerHTML = `
                <div class="col-12 text-center text-muted py-5">
                    <i class="bi bi-award display-4 mb-3 d-block"></i>
                    <p>Conclua 100% de um curso para emitir seu certificado.</p>
                </div>
            `;
            return;
        }

        let html = '';
        certificados.forEach(cert => {
            const curso = cursos.find(c => String(c.ID_Curso) === String(cert.ID_Curso));
            if(!curso) return;

            html += `
            <div class="col-md-6">
                <div class="card card-custom border-primary text-white" style="border-width: 2px;">
                    <div class="card-body p-4 d-flex align-items-center">
                        <div class="display-4 text-warning me-4">
                            <i class="bi bi-patch-check-fill"></i>
                        </div>
                        <div>
                            <h5 class="fw-bold mb-1">${curso.Titulo}</h5>
                            <p class="text-muted mb-2 small">Emitido em: ${new Date(cert.DataEmissao).toLocaleDateString()}</p>
                            <span class="badge bg-dark border font-monospace text-muted py-2 px-3">Validação: ${cert.CodigoVerificacao}</span>
                        </div>
                    </div>
                    <div class="card-footer border-0 bg-transparent text-end pb-3 pe-4">
                        <a href="certificate.html?id=${cert.ID_Certificado}" target="_blank" class="btn btn-sm btn-outline-light">Visualizar</a>
                    </div>
                </div>
            </div>`;
        });
        
        this.certificadosContainer.innerHTML = html;
    }

    populateCatalogo() {
        const cursos = StorageService.getAll('Cursos');
        const matriculas = StorageService.getByProperty('Matriculas', 'ID_Usuario', this.user.ID_Usuario);
        
        let html = '';
        cursos.forEach(c => {
            const isMatriculado = matriculas.find(m => String(m.ID_Curso) === String(c.ID_Curso));
            
            html += `
            <div class="list-group-item bg-transparent text-white border-secondary d-flex justify-content-between align-items-center p-3">
                <div class="d-flex align-items-center">
                    <img src="${c.ImgUrl}" style="width: 80px; height: 50px; object-fit: cover; border-radius: 8px;" class="me-3">
                    <div>
                        <h6 class="mb-0 fw-bold">${c.Titulo}</h6>
                        <small class="text-muted">${c.TotalAulas} aulas • Nível ${c.Nivel}</small>
                    </div>
                </div>
                <div>
                    ${isMatriculado 
                        ? '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Matriculado</span>'
                        : `<button class="btn btn-sm btn-primary" onclick="window.simularMatricula(${c.ID_Curso})">Matricular-se</button>`
                    }
                </div>
            </div>
            `;
        });
        this.catalogoCursos.innerHTML = html;
    }
}

window.simularMatricula = function(idCurso) {
    const userJson = sessionStorage.getItem('currentUser');
    if(!userJson) return;
    const user = JSON.parse(userJson);

    // Checar se ja tem plano ativo (Simulação simplificada: vamos apenas deixar matricular)
    const nvMatricula = new Matricula(null, user.ID_Usuario, idCurso, new Date().toISOString(), null);
    StorageService.insert('Matriculas', nvMatricula);
    
    alert('Matrícula realizada com sucesso!');
    window.location.reload();
}

document.addEventListener('DOMContentLoaded', () => {
    new DashboardController();
});
