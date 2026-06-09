# 💚 ContaMais

Controle financeiro **para casais** — mobile-first, intuitivo e com inteligências sobre os gastos.

Monorepo com **microfrontends de verdade** (Module Federation) no front e **NestJS + Prisma + PostgreSQL** no back.

```
ContaMais/
├── apps/
│   ├── shell/             # 🧩 HOST  (Vite + React)  :5173   — layout, sessão, dashboard, insights
│   ├── mf-auth/           # 🧩 REMOTE                :5003   — login + criar conta
│   ├── mf-transactions/   # 🧩 REMOTE                :5001   — entradas e saídas (CRUD)
│   ├── mf-reports/        # 🧩 REMOTE                :5002   — relatórios e comparações
│   └── api/               # 🚀 NestJS + Prisma       :3333   — auth JWT, CRUD, relatórios, insights
├── packages/
│   ├── ui/                # 🎨 Design system (tokens + componentes + hook useAsync)
│   ├── shared/            # 🔗 Tipos, helpers e client HTTP tipado
│   └── tsconfig/          # ⚙️  Presets de TypeScript
├── docker-compose.yml     # 🐘 PostgreSQL
├── turbo.json             # ⚡ Turborepo
└── pnpm-workspace.yaml
```

## Arquitetura de Module Federation

- **shell** é o _host_: carrega os remotes em runtime (`import("transactions/TransactionsApp")`),
  é dono da sessão (AuthContext), do mês selecionado e do dashboard.
- **mf-auth**, **mf-transactions** e **mf-reports** são _remotes_ independentes, cada um
  com seu próprio servidor Vite e `remoteEntry.js`. Podem ser desenvolvidos e deployados
  isoladamente (cada um tem um harness standalone em `src/main.tsx`).
- `react` / `react-dom` são compartilhados como **singletons** entre host e remotes.
- A comunicação host → remote é por **props**:
  - `mf-auth` recebe `onLogin` / `onRegister` (a lógica de sessão fica no host);
  - `mf-transactions` recebe `month`, `onMutate`, `openAddSignal`;
  - `mf-reports` recebe `month`.
- O token JWT fica no `localStorage` do host (os remotes executam na origem do host,
  então o compartilham automaticamente).

## Pré-requisitos

- Node 18+
- pnpm 9+
- PostgreSQL (via Docker incluso **ou** um Postgres na nuvem — Neon, Supabase, etc.)

## Começando

```bash
# 1. instalar dependências
pnpm install

# 2. subir o PostgreSQL (precisa de Docker)
pnpm db:up
#    …ou edite apps/api/.env apontando DATABASE_URL para um Postgres existente

# 3. gerar o client do Prisma + criar tabelas + popular dados de exemplo
pnpm --filter @contamais/api prisma:generate
pnpm db:migrate         # cria a migration inicial
pnpm db:seed            # casal Ana & Bê + categorias + lançamentos

# 4. rodar tudo (api + shell + 2 remotes) em paralelo
pnpm dev
```

Acesse **http://localhost:5173**.

### Login de demonstração

| E-mail               | Senha    |
| -------------------- | -------- |
| `ana@contamais.app`  | `123456` |
| `be@contamais.app`   | `123456` |

Ambos compartilham o mesmo "lar" (household) — é o app de um casal.

## Funcionalidades

- ✅ **Login e criar conta** (microfrontend dedicado); cadastro abre um novo lar
- ✅ **Entradas e saídas** com categoria, data e observação — CRUD completo
- ✅ **Dashboard** com saldo, taxa de poupança e para onde foi o dinheiro
- ✅ **Comparação mês a mês** (gráfico de barras + variações %)
- ✅ **Relatórios** detalhados por categoria (donut + detalhamento)
- ✅ **Inteligências** automáticas: déficit, alta de despesas, concentração de
  gastos, queda de renda, projeção de fim de mês, parabéns por poupar bem
- ✅ **Multi-usuário** por household, com auth JWT real

## API (REST)

| Método + rota                | Descrição                              |
| ---------------------------- | -------------------------------------- |
| `POST /auth/register`        | cria conta (lar + usuário + categorias)|
| `POST /auth/login`           | autentica e retorna JWT                |
| `GET  /auth/me`              | usuário da sessão                      |
| `GET/POST/PATCH/DELETE /categories[/:id]` | CRUD de categorias        |
| `GET/POST/PATCH/DELETE /transactions[/:id]` | CRUD de lançamentos     |
| `GET  /reports/summary?month=YYYY-MM`     | resumo do mês             |
| `GET  /reports/comparison?month=YYYY-MM`  | comparação com o anterior |
| `GET  /insights?month=YYYY-MM`            | inteligências do mês      |

Os controllers de recursos (categorias) usam um **`BaseCrudService`** genérico
(`src/common/base-crud.service.ts`) com escopo por household — criar um novo
recurso CRUD é estender essa base e informar como montar os dados.

## Testes

```bash
pnpm test        # unitários: shared (formatação) + API (services) + mf-auth (UI)
pnpm test:e2e    # fluxo ponta a ponta na API (registrar→login→lançar→relatório→insight)
```

- **API** — Jest + ts-jest. Unitários dos services (`*.spec.ts`) com Prisma
  fake em memória; e2e via Supertest exercitando controllers + guards + pipes
  reais (`test/app.e2e-spec.ts`), sem precisar de banco.
- **Front** — Vitest + Testing Library. Fluxo de login/cadastro do `mf-auth`.

## Scripts úteis

| Comando             | O que faz                                   |
| ------------------- | ------------------------------------------- |
| `pnpm dev`          | sobe API + shell + remotes (Turborepo)      |
| `pnpm build`        | build de tudo                               |
| `pnpm typecheck`    | checagem de tipos em todos os pacotes       |
| `pnpm db:up/down`   | sobe/derruba o PostgreSQL (Docker)          |
| `pnpm db:migrate`   | roda as migrations do Prisma                |
| `pnpm db:seed`      | popula o banco com dados de exemplo         |
| `pnpm db:studio`    | abre o Prisma Studio                        |

## Notas de produção

- Defina `JWT_SECRET` forte e `DATABASE_URL` real em `apps/api/.env`.
- Configure `CORS_ORIGINS` com os domínios do shell e dos remotes.
- Em produção, os remotes são servidos como estáticos; ajuste
  `VITE_REMOTE_TRANSACTIONS` / `VITE_REMOTE_REPORTS` no build do shell.
