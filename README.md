# 🌦️ ClimaStrategy

Aplicação fullstack que avalia se as condições climáticas atuais e futuras de uma cidade são favoráveis para uma atividade escolhida (correr, ir à praia/piscina ou fazer um piquenique). As regras de avaliação utilizam o padrão **Strategy** com registro por chave, em uma arquitetura organizada em camadas.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

---

## O que o projeto faz

1. Você escolhe uma **atividade** e informa o nome de uma **cidade**.
2. O backend consulta a API da **OpenWeather**, aplica a estratégia climática da atividade e salva o resultado no banco SQLite.
3. O card aparece no painel web, onde você pode **atualizar** os dados climáticos, **excluir** o card ou clicar nele para visualizar a **previsão dos próximos dias** com o veredito de cada dia.

### Funcionalidades

| Funcionalidade | Situação | Observação |
|---|---|---|
| Verificação climática por atividade | ✅ | Regras avaliam probabilidade de chuva, temperatura e velocidade do vento |
| Criar, listar, atualizar e excluir cards | ✅ | Criar um card com a mesma cidade e atividade atualiza o card existente |
| Previsão futura de 5 dias | ✅ | Modal exibe temperatura, chuva, vento e o veredito da atividade por dia |
| Alternância de unidade (°C / °F) | ✅ | Conversão realizada no frontend (`public/unidades.js`) |
| Histórico de operações (`CREATE`/`UPDATE`/`DELETE`) | ⚠️ | Persistido na tabela `Historico` via `PrismaHistoricoRepository`, ainda sem endpoint de consulta |

---

## Arquitetura

A aplicação é dividida em um **frontend estático modular** (`public/`) e uma **API REST em Node.js/TypeScript** (`src/`) estruturada em camadas:

```text
 NAVEGADOR (public/)                     BACKEND (src/)
 ┌──────────────────────┐  HTTP + JSON   ┌─────────────────────────────────────────┐
 │ index.html           │ ─────────────▶ │ app.ts / server.ts (rotas + Zod + HTTP) │
 │ style.css            │                │   └─ domain/casos-de-uso/               │
 │ unidades.js          │ ◀───────────── │       └─ domain/logica/ (Strategy)      │
 │ js/ (ES modules)     │                │   └─ infra/ (Prisma + OpenWeather)      │
 └──────────────────────┘                └─────────────────────────────────────────┘
```

### Estrutura de pastas e responsabilidades

| Camada / Pasta | Principais arquivos / classes | Responsabilidade |
|---|---|---|
| **Apresentação** (`public/`) | `index.html`, `style.css`, `unidades.js`, `js/api.js`, `js/render.js`, `js/modais.js`, `js/main.js` | Interface web modular em ES modules; consome a API e renderiza os dados de forma segura (`textContent`) |
| **Entrada HTTP** (`src/`) | `app.ts`, `main.ts`, `server.ts`, `middlewares/errorHandler.ts`, `schemas/cardSchemas.ts` | Configuração do Express, validação de payloads com Zod, composição de dependências e mapeamento de erros |
| **Casos de Uso** (`src/domain/casos-de-uso/`) | `CriarCard`, `AtualizarCard`, `ExcluirCard`, `ListarAtividades`, `ListarCards`, `ObterPrevisaoDoCard` | Orquestração das regras de aplicação usando interfaces do domínio |
| **Lógica / Strategy** (`src/domain/logica/`) | `IEstrategia`, `EstrategiaCorrer`, `EstrategiaPraia`, `EstrategiaPiquenique`, `SeletorDeEstrategia`, `EstrategiaNaoRegistradaError` | Avaliação climática desacoplada por atividade e seleção via *registry* (`Map`) |
| **Portas e Erros** (`src/domain/`) | `CardRepository`, `AtividadeRepository`, `HistoricoRepository`, `UnidadeDeTrabalho`, `ProvedorClima`, `ErrosDeDominio.ts` | Contratos de persistência/clima e erros tipados de domínio |
| **Infraestrutura** (`src/infra/`) | `OpenWeatherClient`, `PrismaCardRepository`, `PrismaAtividadeRepository`, `PrismaHistoricoRepository`, `PrismaUnidadeDeTrabalho` | Integração HTTP com OpenWeather e persistência transacional com Prisma + SQLite |
| **Banco de Dados** (`prisma/`) | `schema.prisma`, `seed.ts`, `migrations/` | Modelagem e carga inicial das tabelas `Atividade`, `Card` e `Historico` |

### Padrão Strategy + Registry

- **Contrato:** `IEstrategia` (`src/domain/logica/IEstrategia.ts`) define `avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao`, retornando `{ apropriado, motivo }`.
- **Implementações:** `EstrategiaCorrer`, `EstrategiaPraia` e `EstrategiaPiquenique` (`src/domain/logica/EstrategiasConcretas.ts`).
- **Registry:** `SeletorDeEstrategia` (`src/domain/logica/SeletorDeEstrategia.ts`) mapeia a `chave` estável da atividade (`correr`, `praia`, `piquenique`) para sua instância de `IEstrategia`.

> Para mais detalhes sobre as decisões arquiteturais do projeto, consulte [docs/adr/0001-arquitetura-camadas-e-strategy-registry.md](docs/adr/0001-arquitetura-camadas-e-strategy-registry.md).

---

## Como rodar do zero

### Pré-requisitos

- **Node.js** 18 ou superior (recomendado Node 22+)
- **NPM**
- Uma chave gratuita da **OpenWeather**

### Passo a passo

1. **Clone o repositório**
   ```bash
   git clone [https://github.com/brunasurur1/ClimaStrategy.git](https://github.com/brunasurur1/ClimaStrategy.git)
   cd ClimaStrategy
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente (`.env`)**

   Crie uma conta gratuita em <https://home.openweathermap.org/users/sign_up> e gere uma chave em <https://home.openweathermap.org/api_keys>.

   Copie o arquivo `.env.example` para `.env`:
   - **Linux / macOS / Git Bash:**
     ```bash
     cp .env.example .env
     ```
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```

   Abra o `.env` e preencha sua chave:
   ```env
   DATABASE_URL="file:./dev.db"
   OPENWEATHER_API_KEY="sua_chave_openweather_aqui"
   ```

   > Chaves recém-criadas na OpenWeather podem levar alguns minutos para serem ativadas. Nunca versione o arquivo `.env`.

4. **Execute as migrations e popule as atividades iniciais**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Inicie o servidor**
   ```bash
   npm run dev
   ```
   O backend sobe em `http://localhost:3000`.

6. **Abra o frontend**
   Com o `npm run dev` rodando, acesse **`http://localhost:3000`** no navegador. O próprio servidor entrega a página da pasta `public/`.

   > ⚠️ Não abra o `public/index.html` direto pelo explorador de arquivos (duplo clique): o navegador bloqueia os módulos ES nesse modo e a página fica sem dados.

---

## Como rodar os testes e verificações

O projeto utiliza **Vitest** dividido em três suítes (`unit`, `integration` e `frontend`), além de verificação de tipos e lint:

```bash
# Executar todas as suítes de teste (unitários, integração e frontend)
npm test

# Executar apenas uma suíte específica
npm run test:unit
npm run test:integration
npm run test:frontend

# Verificar tipagem TypeScript e regras do ESLint
npm run typecheck
npm run lint
```

---

## Endpoints da API

| Método | Rota | Descrição | Status HTTP |
|---|---|---|---|
| `GET` | `/atividades` | Lista as atividades cadastradas | `200` |
| `GET` | `/cards` | Lista os cards salvos, do mais recente ao mais antigo | `200` |
| `POST` | `/cards` | Cria ou atualiza um card (`{ "cidade": "...", "atividadeId": "..." }`) | `201`, `400`, `404`, `502` |
| `PUT` | `/cards/:id` | Atualiza as condições climáticas de um card existente | `200`, `404`, `502` |
| `DELETE` | `/cards/:id` | Exclui um card e registra a operação no histórico | `204`, `404` |
| `GET` | `/cards/:id/forecast` | Retorna a previsão de 5 dias com o veredito da estratégia para cada dia | `200`, `404`, `502` |

---

## Verificações locais

O CI (GitHub Actions) roda as mesmas verificações abaixo a cada PR e a cada push na `main`.
Rode localmente antes de abrir o PR:

```bash
npm ci
npx prisma generate
npm run typecheck
npm test
```

Os testes de integração usam um SQLite de teste e simulam a OpenWeather com `nock`,
então não precisam de chave real nem de internet.

## Limitações conhecidas e próximos passos

Este projeto está licenciado sob a licença **MIT** — veja o arquivo [LICENSE](LICENSE) para mais detalhes.