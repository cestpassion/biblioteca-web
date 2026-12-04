# Biblioteca Web

Sistema web para cadastrar **Autores** e **Livros** (CRUD completo dos dois), feito com o mesmo
fluxo de desenvolvimento do projeto *Agenda Web* da disciplina de Engenharia de Software
(Prof. Sandro Laudares), Exercício Parte 2 (Laboratório).

Cada livro é escrito por **um** autor, e um autor pode ter **vários** livros: relacionamento **1 : N**
(`Autor (1) → Livro (N)`, como `Contato (1) → Compromisso (N)` na Agenda).

**Aluna:** Bruna Furtado da Fonseca · **Matrícula:** 847503 · trabalho individual

## Tecnologias

| Camada | Tecnologia / versão |
|---|---|
| Backend | Java 17 + Spring Boot 3.2 (Web, Data JPA, Validation, Lombok) + Maven • Swagger (springdoc) |
| Frontend | React 18 + React Router 6 + Axios (react-scripts 5) • Node.js 20 + npm |
| Banco de dados | PostgreSQL 15 (desenvolvimento) • H2 em memória (perfil `test`) |
| Testes | JUnit 5 + Mockito (`@WebMvcTest`, `@MockBean`, MockMvc) • `@SpringBootTest` • Jest + Testing Library • JaCoCo |
| Versão / CI / Containers | Git + GitHub • GitHub Actions • Docker + Docker Compose |

## Modelo de dados

```mermaid
erDiagram
    AUTORES ||--o{ LIVROS : escreve
    AUTORES {
        bigint id PK
        varchar(100) nome
        varchar(50) nacionalidade
        date data_nascimento
        timestamp criado_em
    }
    LIVROS {
        bigint id PK
        varchar(200) titulo
        varchar(20) isbn
        integer ano_publicacao
        varchar(50) genero
        bigint autor_id FK
        timestamp criado_em
    }
```

A chave estrangeira `autor_id` fica na tabela `livros` (o lado N). No código, o relacionamento fica
só em `Livro.java` (não há `List<Livro>` em `Autor`, para o JSON não entrar em loop):

```java
@NotNull
@ManyToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "autor_id", nullable = false) // cria a coluna FK
private Autor autor;
```

## Arquitetura

```
React 18 (Nginx) --Axios / HTTP+JSON--> Controller (@RestController) --chama--> Repository (JpaRepository) --JPA/Hibernate--> PostgreSQL 15
```

## Estrutura de pastas

```
biblioteca-web/
├── backend/
│   ├── pom.xml e Dockerfile
│   └── src/
│       ├── main/java/com/biblioteca/
│       │   ├── model/        Autor.java, Livro.java (entidades JPA = tabelas)
│       │   ├── repository/   AutorRepository, LivroRepository (JpaRepository)
│       │   └── controller/   AutorController, LivroController (API REST), ApiExceptionHandler (400/409)
│       ├── main/resources/application.properties        (PostgreSQL biblioteca_db)
│       └── test/
│           ├── java/com/biblioteca/controller/*ControllerTest.java   (unitários)
│           ├── java/com/biblioteca/IntegracaoTest.java              (integração)
│           └── resources/application-test.properties                 (H2)
├── frontend/
│   ├── package.json, Dockerfile, nginx.conf, public/
│   └── src/
│       ├── services/api.js   autorService e livroService (Axios)
│       ├── components/       AutorList, AutorForm, LivroList, LivroForm (+ testes Jest)
│       └── App.js, App.css   menu e rotas (React Router)
├── docker-compose.yml        postgres + backend + frontend
├── .github/workflows/ci-cd.yml
└── README.md
```

## Endpoints REST

| Verbo | URL | O que faz | Status |
|---|---|---|---|
| POST | `/api/autores` | Cria um autor | 201 (400 se inválido) |
| GET | `/api/autores` | Lista todos (ordem: nome) | 200 |
| GET | `/api/autores/{id}` | Busca um autor | 200 ou 404 |
| PUT | `/api/autores/{id}` | Atualiza um autor | 200 ou 404 |
| DELETE | `/api/autores/{id}` | Remove um autor | 200 ou 404 (409 se tiver livros) |
| POST | `/api/livros` | Cria um livro ligado a um autor | 201 (400 se o autor não existir) |
| GET | `/api/livros` | Lista todos (ordem: título) | 200 |
| GET | `/api/livros/{id}` | Busca um livro | 200 ou 404 |
| PUT | `/api/livros/{id}` | Atualiza um livro (inclusive o autor) | 200 ou 404 |
| DELETE | `/api/livros/{id}` | Remove um livro | 200 ou 404 |
| GET | `/api/livros/autor/{autorId}` | Lista os livros de um autor (extra) | 200 |

Exemplo (o autor vai só com o `id`):

```bash
curl -X POST http://localhost:8080/api/autores -H "Content-Type: application/json" \
  -d '{"nome":"Machado de Assis","nacionalidade":"Brasileira","dataNascimento":"1839-06-21"}'

curl -X POST http://localhost:8080/api/livros -H "Content-Type: application/json" \
  -d '{"titulo":"Dom Casmurro","isbn":"978-8535910667","anoPublicacao":1899,"genero":"Romance","autor":{"id":1}}'
```

Também dá para testar pelo Swagger: http://localhost:8080/swagger-ui.html

## Como executar

### Com Docker (tudo junto)

Pré-requisito: Docker Desktop aberto.

```bash
docker compose up -d --build      # ou: docker-compose up -d --build
```

- Frontend: http://localhost:3000
- API: http://localhost:8080/api/livros
- Swagger: http://localhost:8080/swagger-ui.html

Para parar: `docker compose down` (com `-v` apaga também os dados do banco).

### Localmente (desenvolvimento)

Pré-requisitos: Java 17, Maven, Node.js 20 e PostgreSQL 15 com o banco `biblioteca_db`
(usuário/senha `postgres`/`postgres`).

```bash
# Só o banco, pelo Docker
docker compose up -d postgres

# Backend em http://localhost:8080
cd backend
mvn spring-boot:run

# Frontend em http://localhost:3000 (outro terminal)
cd frontend
npm install
npm start
```

As tabelas são criadas pelo Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

## Como rodar os testes

```bash
cd backend
mvn test                            # unitários + integração (25 testes)
mvn test -Dtest="*ControllerTest"   # só os unitários
mvn test -Dtest="IntegracaoTest"    # só o de integração (H2, perfil test)
# cobertura: backend/target/site/jacoco/index.html

cd frontend
npm test                            # Jest (23 testes)
```

| Nível | O que é testado | Ferramenta | Onde / quando roda |
|---|---|---|---|
| Unitário | Cada controller isolado, com o repositório falso (mock) | JUnit 5 + Mockito (`@WebMvcTest`, `@MockBean`, MockMvc); Jest | Local e no CI a cada push/PR |
| Integração | Controller + Repository + Hibernate + banco H2 de verdade | `@SpringBootTest` + `@AutoConfigureMockMvc` + `@ActiveProfiles("test")` | Local e no CI a cada push/PR |
| Aceitação (E2E) | Sistema completo em containers | Docker Compose + `curl` | No CI (job `deploy`), depois dos testes |

Testes pedidos no roteiro:

- `AutorControllerTest`: `deveCriarAutorComSucesso` (201), `deveRetornar404ParaAutorInexistente`, `deveListarAutoresOrdenados` (extra) e outros.
- `LivroControllerTest`: `deveCriarLivroComSucesso` (201), `deveRetornar404ParaLivroInexistente`, `deveListarLivrosOrdenados` (extra) e outros.
- `IntegracaoTest`: `deveVincularLivroAAutor` e `deveExecutarFluxoCompletoAutor` (extra).

## CI (GitHub Actions)

`.github/workflows/ci-cd.yml` roda em `push` e `pull_request` na `main`:

1. **test-backend**: Java 17, `mvn test`, relatório JaCoCo como artefato.
2. **test-frontend**: Node 20, `npm ci`, `npm test`, `npm run build`.
3. **deploy** (extra): `docker compose build` + `up` e testes de aceitação com `curl`
   (cria um autor e um livro vinculado). O deploy na AWS não é feito: precisa de conta e credenciais.

## Divisão do trabalho

Trabalho **individual**: Bruna Furtado da Fonseca fez os papéis de DEV 1 e DEV 2, mantendo o
fluxo de branches, Pull Requests e revisão.

| Papel | Responsabilidade | Branch |
|---|---|---|
| DEV 1 | CRUD de Autores: `Autor.java`, `AutorRepository`, `AutorController`, `AutorControllerTest`, `AutorList.js`, `AutorForm.js` | `feature/autores` |
| DEV 2 | CRUD de Livros: `Livro.java`, `LivroRepository`, `LivroController`, `LivroControllerTest`, `LivroList.js`, `LivroForm.js` | `feature/livros` |
| Comum | Estrutura, `api.js`, `App.js`, Docker, CI, README | `main` (commit inicial) e as duas branches |

Fluxo Git:

```bash
git checkout -b feature/autores          # commits: feat: Autor entity + repository, ...
git push origin feature/autores          # Pull Request -> revisão -> merge na main
git checkout main && git pull origin main
git checkout -b feature/livros           # commits: feat: Livro entity + repository, ...
git push origin feature/livros           # Pull Request -> revisão -> merge na main
git checkout main && git pull origin main
```

Sem colega para revisar, cada Pull Request recebe um comentário de revisão da própria autora
(o GitHub não permite aprovar o próprio PR) e o merge é feito depois do CI verde.
