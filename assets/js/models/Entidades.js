class Usuario {
    constructor(id, nomeCompleto, email, senhaHash, dataCadastro, role = 'student') {
        this.ID_Usuario = id;
        this.NomeCompleto = nomeCompleto;
        this.Email = email;
        this.SenhaHash = senhaHash;
        this.DataCadastro = dataCadastro || new Date().toISOString();
        this.Role = role; // 'admin' ou 'student' - para permitir as visualizações diferentes
    }
}

class Categoria {
    constructor(id, nome, descricao) {
        this.ID_Categoria = id;
        this.Nome = nome;
        this.Descricao = descricao;
    }
}

class Curso {
    constructor(id, titulo, descricao, idInstrutor, idCategoria, nivel, dataPublicacao, totalAulas = 0, totalHoras = 0, imgUrl = null) {
        this.ID_Curso = id;
        this.Titulo = titulo;
        this.Descricao = descricao;
        this.ID_Instrutor = idInstrutor;
        this.ID_Categoria = idCategoria;
        this.Nivel = nivel;
        this.DataPublicacao = dataPublicacao || new Date().toISOString();
        this.TotalAulas = totalAulas;
        this.TotalHoras = totalHoras;
        this.ImgUrl = imgUrl || 'https://via.placeholder.com/300x200?text=Curso'; 
    }
}

class Modulo {
    constructor(id, idCurso, titulo, ordem) {
        this.ID_Modulo = id;
        this.ID_Curso = idCurso;
        this.Titulo = titulo;
        this.Ordem = ordem;
    }
}

class Aula {
    constructor(id, idModulo, titulo, tipoConteudo, urlConteudo, duracaoMinutos, ordem) {
        this.ID_Aula = id;
        this.ID_Modulo = idModulo;
        this.Titulo = titulo;
        this.TipoConteudo = tipoConteudo; // Vídeo, Texto, Quiz
        this.URL_Conteudo = urlConteudo;
        this.DuracaoMinutos = duracaoMinutos;
        this.Ordem = ordem;
    }
}

class Matricula {
    constructor(id, idUsuario, idCurso, dataMatricula, dataConclusao = null) {
        this.ID_Matricula = id;
        this.ID_Usuario = idUsuario;
        this.ID_Curso = idCurso;
        this.DataMatricula = dataMatricula || new Date().toISOString();
        this.DataConclusao = dataConclusao;
    }
}

class ProgressoAula {
    constructor(idUsuario, idAula, dataConclusao, status) {
        this.ID_Usuario = idUsuario;
        this.ID_Aula = idAula;
        this.DataConclusao = dataConclusao;
        this.Status = status; // Ex: Concluído
    }
}

class Avaliacao {
    constructor(id, idUsuario, idCurso, nota, comentario, dataAvaliacao) {
        this.ID_Avaliacao = id;
        this.ID_Usuario = idUsuario;
        this.ID_Curso = idCurso;
        this.Nota = nota;
        this.Comentario = comentario;
        this.DataAvaliacao = dataAvaliacao || new Date().toISOString();
    }
}

class Trilha {
    constructor(id, titulo, descricao, idCategoria) {
        this.ID_Trilha = id;
        this.Titulo = titulo;
        this.Descricao = descricao;
        this.ID_Categoria = idCategoria;
    }
}

class TrilhaCurso {
    constructor(idTrilha, idCurso, ordem) {
        this.ID_Trilha = idTrilha;
        this.ID_Curso = idCurso;
        this.Ordem = ordem;
    }
}

class Certificado {
    constructor(id, idUsuario, idCurso, idTrilha, codigoVerificacao, dataEmissao) {
        this.ID_Certificado = id;
        this.ID_Usuario = idUsuario;
        this.ID_Curso = idCurso;
        this.ID_Trilha = idTrilha;
        this.CodigoVerificacao = codigoVerificacao;
        this.DataEmissao = dataEmissao || new Date().toISOString();
    }
}

class Plano {
    constructor(id, nome, descricao, preco, duracaoMeses) {
        this.ID_Plano = id;
        this.Nome = nome;
        this.Descricao = descricao;
        this.Preco = preco;
        this.DuracaoMeses = duracaoMeses;
    }
}

class Assinatura {
    constructor(id, idUsuario, idPlano, dataInicio, dataFim) {
        this.ID_Assinatura = id;
        this.ID_Usuario = idUsuario;
        this.ID_Plano = idPlano;
        this.DataInicio = dataInicio || new Date().toISOString();
        this.DataFim = dataFim;
    }
}

class Pagamento {
    constructor(id, idAssinatura, valorPago, dataPagamento, metodoPagamento, idTransacaoGateway) {
        this.ID_Pagamento = id;
        this.ID_Assinatura = idAssinatura;
        this.ValorPago = valorPago;
        this.DataPagamento = dataPagamento || new Date().toISOString();
        this.MetodoPagamento = metodoPagamento;
        this.Id_Transacao_Gateway = idTransacaoGateway;
    }
}
