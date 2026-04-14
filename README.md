# FormaPro - Plataforma de Cursos Online (LAB03)

O **FormaPro** é um projeto de simulação de Plataforma de Cursos Online criado em atendimento aos requisitos do **LAB03**.
Ele engloba desde a listagem publica de cursos, até matrículas do aluno em um ambiente de aprendizagem (Player), e um painel de administração completo para a gerência acadêmica da equipe interna.

## 🚀 Tecnologias e Arquitetura Aplicadas
A aplicação foi construída estritamente através das tecnologias estipuladas, possuindo um ambiente robusto e resiliente 100% **Client-Side**:
*   **HTML5 Semântico:** Estruturação organizada em múltiplas páginas separadas por contexto.
*   **CSS3 & Bootstrap 5:** Construção de Layout elegante inspirado em interfaces Premium (*Glassmorphism*, Dark Theme Customizado) através de utilitários como Grid, Cards, Modais, Containers e Navbars em conjunto do arquivo `estilo.css`.
*   **JavaScript (Vanilla ES6+):** Utilização intensiva do paradigma orientado a objetos (Classes). As 14 entidades relativas às Regras de Negócio e persistência das tabelas são gerenciadas sob um escopo que simula o Padrão **MVC** (Model-View-Controller).
*   **Banco de Dados Simulado:** Implementação de uma pseudo-DAO universal (`ServicoArmazenamento.js`) efetuando manipulação assíncrona da Storage API do Navegador (`LocalStorage` e `SessionStorage`).

## 🛠️ Funcionalidades Principais

1. **Autenticação Dinâmica**: Divisão por perfis (`admin` e `student`) com validação. 
2. **Setup Acadêmico (Área Admin)**: 
    * Gestão CRUD de Categorias e Trilhas de conteúdo.
    * Construtor Curricular Dinâmico: Criação de Módulos (com ordem sequencial) atrelados a Aulas multi-meio (Video, Quiz, PDFs).
3. **Módulo do Estudante**: 
    * Dashboard restrito para verificação de Matrículas e "Explorar o Catálogo".
    * Visualizador de Aulas interativo, calculando a métrica de 0% a 100% de conclusão através da gravação remota do progresso de cada aula.
4. **Gerador de Certificados Automatizado**: Ao atingir 100% no *Player* do curso, a aplicação emite uma linda versão HTML em A4 para impressão da certificação vinculada ao usuário, dispondo de Código Único de Validação gerido na "tabela" de `Certificados`.
5. **Módulo Financeiro (Simulação)**: Seleção pública e visual de planos, permitindo realizar pagamentos "fictícios" que geram as tabelas e ativam o acesso temporal com base nas premissas (`N` Meses).

---

## 🏃 Como Rodar o Sistema Localmente

Como adicionamos a premissa de uso de ecossistema local simplificado, você pode inicializar a interface facilmente utilizando via Node.

1. Navegue pelo terminal até a raiz do projeto (onde está o `package.json`).
2. Execute o serviço interativo nativamente digitando no console:
   ```bash
   npm start
   ```
3. O servidor embutido deverá iniciar a aplicação no seu navegador predefinido na URL `http://127.0.0.1:8080/index.html`. Caso não inicialize, simplesmente abra o arquivo `index.html` via **Live Server** ou duplo clique.

---

## 🔐 Credenciais de Acesso (Dados de Teste)

Para facilitar a simulação de papéis da Regra de Negócio (Estudante e Secretário/Gestor), o sistema semeia automaticamente **dois perfis de demonstração** no seu navegador assim que aberto. Teste as permissões com os logins abaixo:

### 🎓 Perfil: Administrador
> Com ele, é possível adentrar pela porta dos fundos da instituição, gerenciando Trilhas, Categorias, Cursos e adicionando Módulos de Gravação ao banco de dados no "Construtor Visual".
*   **E-mail:** `admin@formapro.com`
*   **Senha:** `admin123`

### 👨‍🎓 Perfil: Estudante (User padrão)
> Conta utilizada para "comprar assinatura fictícia", "Assistir as Aulas" completando o progresso e conferir os "Meus Cursos".
*   **E-mail:** `aluno@formapro.com`
*   **Senha:** `aluno123`

*(Sinta-se à vontade também para simular a criação de novos usuários no botão "Cadastrar")*
