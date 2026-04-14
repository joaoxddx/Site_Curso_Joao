// assets/js/database/ServicoArmazenamento.js

class ServicoArmazenamento {
    static init() {
        const defaultTables = {
            'Usuarios': [],
            'Categorias': [],
            'Cursos': [],
            'Modulos': [],
            'Aulas': [],
            'Matriculas': [],
            'Progresso_Aulas': [],
            'Avaliacoes': [],
            'Trilhas': [],
            'Trilhas_Cursos': [],
            'Certificados': [],
            'Planos': [],
            'Assinaturas': [],
            'Pagamentos': []
        };

        for (const [table, defaultData] of Object.entries(defaultTables)) {
            if (!localStorage.getItem(table)) {
                localStorage.setItem(table, JSON.stringify(defaultData));
            }
        }

        // Seed Mock Data se vazio
        this.seedMockData();
    }

    static seedMockData() {
        const planos = this.getAll('Planos');
        if (planos.length === 0) {
            this.insert('Planos', new Plano(1, 'Basic', 'Acesso a 1 curso mensal', 29.90, 1));
            this.insert('Planos', new Plano(2, 'Pro', 'Acesso ilimitado a todos os cursos', 89.90, 1));
            this.insert('Planos', new Plano(3, 'Anual', 'Acesso ilimitado por 12 meses', 799.90, 12));
        }

        const categorias = this.getAll('Categorias');
        if (categorias.length === 0) {
            this.insert('Categorias', new Categoria(1, 'Programação', 'Cursos de lógica e desenvolvimento'));
            this.insert('Categorias', new Categoria(2, 'Design', 'Cursos de UI/UX e Web Design'));
        }

        const usuarios = this.getAll('Usuarios');
        if (usuarios.length === 0) {
            this.insert('Usuarios', new Usuario(1, 'Administrador', 'admin@formapro.com', 'admin123', new Date().toISOString(), 'admin'));
            this.insert('Usuarios', new Usuario(2, 'Estudante Teste', 'aluno@formapro.com', 'aluno123', new Date().toISOString(), 'student'));
        }
        
        const cursos = this.getAll('Cursos');
        if(cursos.length === 0){
             this.insert('Cursos', new Curso(1, 'Lógica de Programação', 'Aprenda os fundamentos da programação com JavaScript.', 1, 1, 'Iniciante', null, 5, 10, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80'));
             this.insert('Cursos', new Curso(2, 'UI/UX Design', 'Princípios de design de interfaces.', 1, 2, 'Intermediário', null, 3, 5, 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&q=80'));
        }
    }

    static generateId(table) {
        const items = this.getAll(table);
        if (items.length === 0) return 1;
        // Pega o maior ID baseado na primeira chave que contém 'ID_'
        const idKey = Object.keys(items[0]).find(k => k.startsWith('ID_')) || 'id';
        return Math.max(...items.map(i => i[idKey])) + 1;
    }

    static getAll(table) {
        return JSON.parse(localStorage.getItem(table)) || [];
    }

    static getById(table, idKey, idValue) {
        const items = this.getAll(table);
        return items.find(i => String(i[idKey]) === String(idValue)) || null;
    }

    static getByProperty(table, propName, propValue) {
         const items = this.getAll(table);
         return items.filter(i => String(i[propName]) === String(propValue));
    }

    static insert(table, data) {
        const items = this.getAll(table);
        // Autogenerate ID se for um novo registro sem ID e se a classe tem ID
        const idKey = Object.keys(data).find(k => k.startsWith('ID_'));
        if (idKey && !data[idKey]) { // Ex: data.ID_Usuario tá vazio/undefined
             data[idKey] = this.generateId(table);
        }
        items.push(data);
        localStorage.setItem(table, JSON.stringify(items));
        return data;
    }

    static update(table, idKey, idValue, newData) {
        const items = this.getAll(table);
        const index = items.findIndex(i => String(i[idKey]) === String(idValue));
        if (index !== -1) {
            items[index] = { ...items[index], ...newData };
            localStorage.setItem(table, JSON.stringify(items));
            return items[index];
        }
        return null;
    }

    static delete(table, idKey, idValue) {
        let items = this.getAll(table);
        items = items.filter(i => String(i[idKey]) !== String(idValue));
        localStorage.setItem(table, JSON.stringify(items));
    }
}

// Inicializa logo que for carregado
ServicoArmazenamento.init();
