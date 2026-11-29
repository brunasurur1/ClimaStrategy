# ADR 0001 — Arquitetura em Camadas e Padrão Strategy com Registry

- **Status:** Aceito
- **Data:** 2026-11-29

## Contexto

Nas primeiras versões do **ClimaStrategy**, as rotas HTTP, o acesso ao banco via Prisma, as chamadas à API da OpenWeather e as regras de avaliação climática estavam concentrados em serviços acoplados (`src/services/`), enquanto a escolha da regra de cada atividade dependia de condicionais sobre o nome exibido e o frontend duplicava limites numéricos de temperatura e chuva.

Esse acoplamento dificultava testar regras de negócio isoladamente, criava risco de divergência entre backend e frontend e exigia modificar condicionais existentes sempre que uma nova atividade fosse adicionada.

## Decisão

1. **Separação em Camadas (Portas e Adaptadores):**
   - **Domínio (`src/domain/`):** concentra os casos de uso (`CriarCard`, `AtualizarCard`, `ExcluirCard`, `ListarAtividades`, `ListarCards`, `ObterPrevisaoDoCard`), as regras climáticas (`src/domain/logica/`), os erros tipados de domínio (`ErrosDeDominio.ts`, `EstrategiaNaoRegistradaError.ts`) e as interfaces/portas de persistência e clima (`CardRepository`, `AtividadeRepository`, `HistoricoRepository`, `UnidadeDeTrabalho`, `ProvedorClima`), sem dependências de Express, Prisma ou Axios.
   - **Infraestrutura (`src/infra/`):** implementa as portas do domínio com adaptadores concretos (`PrismaCardRepository`, `PrismaAtividadeRepository`, `PrismaHistoricoRepository`, `PrismaUnidadeDeTrabalho`, `OpenWeatherClient`).
   - **Aplicação e HTTP (`src/app.ts`, `src/main.ts`, `src/server.ts`, `src/middlewares/errorHandler.ts`, `src/schemas/cardSchemas.ts`):** faz a composição das dependências, valida entradas com Zod e traduz erros de domínio em respostas HTTP adequadas.
   - **Apresentação (`public/js/`):** organizada em módulos ES (`api.js`, `render.js`, `modais.js`, `main.js`) que apenas consomem a API e renderizam de forma segura (`textContent`) o veredito retornado pelo backend.

2. **Padrão Strategy combinado com Registry (`SeletorDeEstrategia`):**
   - Cada atividade implementa o contrato `IEstrategia` (`avaliar(clima: CondicoesClimaticas): ResultadoAvaliacao`), devolvendo apenas dados estruturados (`apropriado` e `motivo`), deixando textos e ícones para o frontend.
   - O `SeletorDeEstrategia` mantém um `Map<string, IEstrategia>` indexado pela `chave` estável da atividade (`correr`, `praia`, `piquenique`), eliminando condicionais (`if`/`switch`) e lançando `EstrategiaNaoRegistradaError` quando uma chave desconhecida é solicitada.

## Consequências

- **Positivas:**
  - Casos de uso e estratégias são testados em memória com dublês (`tests/unit/`), sem depender de SQLite ou rede.
  - Adicionar uma nova atividade segue o princípio Aberto/Fechado (OCP): basta implementar `IEstrategia` e registrar a nova chave no `SeletorDeEstrategia`.
  - Trocar ou evoluir o provedor climático ou o banco de dados afeta apenas a camada `src/infra/`.
- **Negativas / Trade-offs:**
  - Maior número de arquivos e interfaces para operações CRUD simples, exigindo disciplina da equipe para manter as dependências apontando sempre para o domínio.