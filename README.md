# ingressa-api

API de venda de ingressos e check-in em tempo real para eventos. O foco é lidar com reservas sob alta concorrência e validar ingressos na entrada (gate) com baixa latência.

> **Estado atual:** fundação do projeto. Já existem servidor HTTP, validação de ambiente, logger, erro de aplicação e todo o ferramental de qualidade (lint, formatação, type-check, git hooks). O domínio (eventos, reservas, check-in) é o próximo passo. Veja o [Roadmap](#roadmap).

---

## Sumário

- [Stack](#stack)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Decisões técnicas](#decisões-técnicas)
- [Qualidade de código e git hooks](#qualidade-de-código-e-git-hooks)
- [Roadmap](#roadmap)

---

## Stack

| Camada                 | Escolha                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| Runtime                | Node.js 24+ (ESM)                                                        |
| Linguagem              | TypeScript 5.9 (modo `strict` e flags extras)                            |
| HTTP                   | Fastify 5                                                                |
| Banco                  | PostgreSQL + Prisma 7 com `@prisma/adapter-pg` (planejado)               |
| Validação              | Zod 4                                                                    |
| Build / dev            | tsup (esbuild) / tsx                                                     |
| Testes                 | Vitest + Supertest                                                       |
| Qualidade              | ESLint 9 (flat config) + typescript-eslint, Prettier, Husky, lint-staged |
| Gerenciador de pacotes | pnpm                                                                     |

---

## Como rodar

### Pré-requisitos

- **Node.js 24 ou superior** (LTS atual). O `package.json` declara `engines.node >= 24`, o [.nvmrc](.nvmrc) aponta para `24` (use `nvm install && nvm use`) e o build tem como alvo `node24`.
- **pnpm** (de preferência via Corepack: `corepack enable`).

### Passo a passo

```bash
# 1. Instalar dependências
pnpm install

# 2. Criar o arquivo de ambiente e preencher os valores
cp .env.example .env

# 3. Subir em modo desenvolvimento (watch)
pnpm start:dev
```

Para verificar se está tudo de pé:

```bash
curl http://localhost:3333/health
# {"status":"ok","version":"1.0.0","uptime":1.23,"timestamp":"2026-11-26T12:00:00.000Z"}
```

### Build de produção

```bash
pnpm build   # bundle em dist/
pnpm start   # node --enable-source-maps dist/server.js
```

> **Sobre os scripts de build das dependências:** o pnpm bloqueia, por padrão, scripts de `postinstall`. O [pnpm-workspace.yaml](pnpm-workspace.yaml) libera apenas `esbuild`, `prisma` e `@prisma/engines`, que precisam baixar binários nativos. Se o `pnpm install` reclamar de _ignored builds_, é esse controle agindo. Veja a [decisão sobre o pnpm](#pnpm-com-allowlist-de-scripts-e-versões-exatas).

---

## Variáveis de ambiente

Todas são validadas na inicialização por [src/utils/config/env/index.ts](src/utils/config/env/index.ts). Se alguma for inválida, a aplicação **não sobe**: mostra uma mensagem legível, sem stack trace, e encerra com exit code 1.

| Variável        | Obrigatória | Padrão                                                              | Descrição                                                                                |
| --------------- | ----------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `PORT`          | não         | `3333`                                                              | Porta HTTP, inteiro entre 1 e 65535                                                      |
| `HOST`          | não         | `localhost`                                                         | Interface de bind. Use `0.0.0.0` dentro de container                                     |
| `NODE_ENV`      | não         | `production`                                                        | `development`, `test` ou `production`                                                    |
| `LOG_LEVEL`     | não         | `info`                                                              | `debug`, `info`, `warn` ou `error`                                                       |
| `CORS_ORIGINS`  | não         | `http://localhost:3000,http://localhost:3002,http://localhost:5173` | Lista separada por vírgula. Valor vazio usa o padrão                                     |
| `COOKIE_SECRET` | **sim**     | —                                                                   | Assina o cookie do carrinho. Mínimo de 32 caracteres: gere com `openssl rand -base64 32` |

Observações:

- **`NODE_ENV` sem valor vira `production`.** Em desenvolvimento, defina `NODE_ENV=development` no `.env`, como já está no exemplo. Com `NODE_ENV=test`, o logger HTTP do Fastify fica desligado para não poluir a saída dos testes.
- **`PORT` só aceita um inteiro entre 1 e 65535.** Valores como `abc`, `99999`, `3.5`, `-1` ou vazio encerram a inicialização na validação, e não depois, no `listen`. Vazio é rejeitado porque viraria `0`, e o sistema operacional escolheria uma porta aleatória.

---

## Scripts

| Script                         | O que faz                                                 |
| ------------------------------ | --------------------------------------------------------- |
| `pnpm start:dev`               | Sobe a API com `tsx watch` (recarrega ao salvar)          |
| `pnpm build`                   | Bundle ESM com tsup em `dist/`                            |
| `pnpm start`                   | Roda o bundle com source maps habilitados                 |
| `pnpm type:check`              | `tsc --noEmit`                                            |
| `pnpm lint` / `lint:fix`       | ESLint com **zero warnings tolerados** / com autocorreção |
| `pnpm format` / `format:check` | Prettier gravando / apenas verificando                    |
| `pnpm test` / `test:watch`     | Vitest uma vez / em modo watch                            |
| `pnpm test:coverage`           | Vitest com relatório de cobertura                         |

---

## Estrutura de pastas

```
src/
├── app.ts                         # Instância do Fastify e rotas (sem listen)
├── server.ts                      # Entry point: listen + graceful shutdown
├── container.ts                   # Composition root: liga repositórios concretos aos casos de uso
├── domain/                        # Regras de negócio puras, sem Fastify nem banco
│   ├── entities/                  # Event, Batch (status derivado), Cart (limites por lote)
│   ├── errors/                    # DomainError e erros de negócio: code estável, sem status HTTP
│   └── repositories/              # Contratos (interfaces) de persistência
├── application/
│   ├── clock.ts                   # Fonte de tempo injetável (facilita testes)
│   └── use-cases/                 # Um caso de uso por arquivo: events, batches, cart
├── http/
│   ├── error/                     # error-handler e domain-error-status (code de domínio → status HTTP)
│   ├── presenters/                # Formato público das respostas
│   ├── schemas/                   # Schemas Zod compartilhados (ex.: data ISO com fuso)
│   └── routes/                    # Validação de formato com Zod e delegação aos casos de uso
├── test/factories.ts              # makeEvent, makeBatch e um NOW fixo para os testes
└── utils/
    ├── config/env/                # Leitura e validação das variáveis de ambiente
    ├── errors/app.error.ts        # Erro base da aplicação
    └── infrastructure/
        ├── database/in-memory/    # Repositórios em memória (trocados por Prisma depois)
        └── logger/                # Logger estruturado para uso fora do HTTP
```

**A dependência aponta para dentro:** `http` → `application` → `domain`. O domínio não importa nada de Fastify nem de infraestrutura, e os casos de uso dependem só das interfaces de repositório. Por isso trocar o armazenamento em memória pelo Prisma muda apenas o [container.ts](src/container.ts).

### Lotes e carrinho

| Método   | Rota                                | Descrição                                                       |
| -------- | ----------------------------------- | --------------------------------------------------------------- |
| `POST`   | `/events/:eventId/batches`          | Cria lote. Valida janela de venda e capacidade do evento        |
| `GET`    | `/events/:eventId/batches`          | Lista lotes com `status` e `availableQuantity` (`?status=`)     |
| `PATCH`  | `/events/:eventId/batches/:batchId` | Atualização parcial. Revalida as regras sobre o lote resultante |
| `DELETE` | `/events/:eventId/batches/:batchId` | Exclui o lote (`204`). Recusa com `409` se houver vendas        |
| `GET`    | `/cart`                             | Carrinho com preço atual de cada lote e `totalInCents`          |
| `POST`   | `/cart/items`                       | Adiciona `{ batchId, quantity }`, somando ao item existente     |
| `PATCH`  | `/cart/items/:batchId`              | Define a quantidade de um item                                  |
| `DELETE` | `/cart/items/:batchId`              | Remove o item (idempotente, `204`)                              |

- Preços em **centavos inteiros**, e o preço nunca vem do cliente.
- O status do lote (`scheduled`, `on_sale`, `sold_out`, `ended`) é **calculado** a partir do relógio e do estoque, nunca persistido.
- O carrinho **não reserva estoque**. Itens cujo lote saiu de venda aparecem com `purchasable: false` e ficam fora do total. A garantia contra venda duplicada pertence à etapa de reserva.

**`app.ts` e `server.ts` ficam separados de propósito.** O `app` é importável sem abrir porta, então os testes de integração com Supertest usam a instância diretamente, sem subir servidor nem disputar porta.

---

## Decisões técnicas

Cada decisão abaixo traz o motivo e o custo que aceitei com ela.

### Fastify em vez de Express

**Por quê:**

- **Performance.** Uma plataforma de ingressos tem picos muito concentrados, como a abertura de vendas e a entrada no evento. O Fastify tem overhead por request bem menor que o Express, o que dá mais margem para absorver esses picos.
- **Validação e serialização por schema.** Validar a entrada e serializar a resposta a partir de schemas é nativo, e a serialização compilada também é mais rápida que `JSON.stringify` genérico.
- **TypeScript e plugins.** A tipagem é de primeira classe, e o sistema de plugins com encapsulamento combina com a ideia de isolar contextos do domínio em módulos.

**Trade-off:** o ecossistema de middlewares é menor que o do Express, e algumas integrações exigem plugins específicos do Fastify.

### Prisma 7 com driver adapter (`@prisma/adapter-pg`)

**Por quê:**

- **Type-safety de ponta a ponta.** O client é gerado a partir do schema, e as migrations ficam versionadas junto com o código.
- **Driver `pg` nativo.** O adapter usa o driver `pg` em vez do query engine binário. Isso dá controle direto sobre o pool de conexões e deixa a aplicação mais leve para empacotar.

**Estado atual:** as dependências estão instaladas, mas o Prisma ainda não está configurado (não há schema). Por isso o `build` e o `type:check` não rodam `prisma generate`, e o `DATABASE_URL` ainda não é exigido no env. Os dois voltam junto com o schema.

**Trade-off:** consultas muito específicas, como locks pessimistas para reserva concorrente, podem precisar de SQL bruto.

### Validação de ambiente com Zod (fail-fast)

Toda a configuração passa por um schema Zod **antes** de qualquer coisa subir. Com isso:

- um `.env` incorreto quebra na inicialização, com mensagem clara, e não minutos depois em produção;
- o resto do código consome `env` já **tipado e convertido** (`PORT` é `number`, `CORS_ORIGINS` é `string[]`) e nunca lê `process.env` diretamente.

### Dois loggers: pino (HTTP) e logger próprio (fora do HTTP)

- **Dentro do ciclo de request**, uso o logger do Fastify (`app.log` / `request.log`, baseado em pino), que já traz contexto do request.
- **Fora do HTTP**, uso [src/utils/infrastructure/logger](src/utils/infrastructure/logger/index.ts): consumers de fila (SQS), scripts e jobs. Esse código não deve depender de uma instância do Fastify para conseguir logar.

O logger próprio emite **JSON em uma linha**, no mesmo formato estruturado que agregadores de log esperam, e respeita o `LOG_LEVEL`. `warn` e `error` vão para `stderr`, os demais para `stdout`.

**Trade-off:** são duas implementações de log convivendo. Se isso incomodar, o logger próprio pode virar um wrapper fino sobre pino sem mudar a interface usada pelo resto do código.

### Erros de domínio sem HTTP

Erros de negócio estendem `DomainError` e carregam só um `code` estável, para o cliente tratar programaticamente, e `details` opcionais. Eles não conhecem status HTTP. A tradução fica em [domain-error-status.ts](src/http/error/domain-error-status.ts), um `Record<DomainErrorCode, number>` exaustivo: criar um código novo sem status é erro de compilação, e não um 500 em produção.

Critério de status: **400** para formato inválido (Zod, na rota), **404** para recurso inexistente, **409** para conflito com o estado atual (estoque, vendas, capacidade) e **422** para dado bem formado que viola uma regra de negócio.

A rota valida só o formato. Regras entre campos, como "o fim deve ser posterior ao início", ficam no domínio e são checadas uma única vez, sobre a entidade resultante.

`AppError` continua disponível para erros de aplicação que não são regra de negócio. A flag `expose` separa as mensagens que podem ir para o cliente das que devem virar um 500 genérico.

### Graceful shutdown

O [server.ts](src/server.ts) trata `SIGINT` e `SIGTERM` chamando `app.close()`. Assim, requests em andamento terminam antes de o processo sair. É o comportamento esperado quando um orquestrador (ECS, Kubernetes) substitui o container durante um deploy.

### tsup para build e tsx para dev (tsc só para type-check)

**Por quê:**

- **Path alias `@/`.** O `tsc` não reescreve os aliases de `paths` no JavaScript emitido, então `@/utils/...` quebraria em runtime. O tsup (esbuild) resolve os aliases no bundle, e o tsx resolve em desenvolvimento.
- **Velocidade.** esbuild compila ordens de grandeza mais rápido que o `tsc`. A checagem de tipos não se perde: ela roda separada em `pnpm type:check` e no hook de pre-push.

**Trade-off:** o build não checa tipos. Um erro de tipo só é pego pelo `type:check`, e por isso ele está no pre-push.

### TypeScript mais estrito que o padrão

Além de `strict`, ativei:

- **`noUncheckedIndexedAccess`:** `array[i]` e `record[key]` passam a ser `T | undefined`, o que obriga a tratar o caso ausente;
- **`exactOptionalPropertyTypes`:** distingue "propriedade ausente" de "propriedade com valor `undefined`".

Em um sistema que lida com reservas e pagamentos, prefiro que o compilador reclame a ter um `undefined` silencioso em runtime.

### pnpm com allowlist de scripts e versões exatas

- **Allowlist de builds** ([pnpm-workspace.yaml](pnpm-workspace.yaml)): só pacotes explicitamente aprovados executam scripts de instalação. Scripts de `postinstall` são um vetor clássico de ataque de supply chain, então qualquer dependência nova que queira rodar código na instalação precisa de aprovação consciente.
- **`save-exact=true`** ([.npmrc](.npmrc)): novas dependências entram com versão fixa, sem `^`. Os upgrades ficam explícitos e revisáveis, nunca um efeito colateral de um `install`. As dependências atuais ainda têm `^` porque foram adicionadas antes dessa configuração; hoje quem garante a reprodutibilidade é o `pnpm-lock.yaml`.

---

## Qualidade de código e git hooks

### ESLint

Uso o flat config do ESLint 9 ([eslint.config.mjs](eslint.config.mjs)) com as regras recomendadas de `@eslint/js` e `typescript-eslint`. O `eslint-config-prettier` desliga as regras de estilo que conflitariam com o Prettier: **o ESLint cuida de correção e o Prettier cuida de formatação.**

Duas regras merecem destaque:

- **`no-console`** gera warning no projeto inteiro e fica **desligada só em `src/utils/infrastructure/logger/`**. O logger é o único lugar autorizado a escrever no console, e o resto do código usa `logger.*` ou `app.log`.
- **`no-unused-vars`** ignora argumentos com prefixo `_`, que é a convenção para parâmetros exigidos por assinatura mas não usados.

O script `lint` roda com `--max-warnings=0`. Um warning que ninguém precisa corrigir vira ruído, então aqui warning também quebra.

### Husky e lint-staged

| Hook         | Executa                                                                       | Por quê                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | `lint-staged`: `eslint --fix` e `prettier --write` **só nos arquivos staged** | Rápido o bastante para não atrapalhar o fluxo de commit                                                                           |
| `pre-push`   | `type:check`, `lint` e `format:check` no projeto inteiro                      | O type-check precisa do projeto todo e é lento demais para cada commit. O push é o último ponto antes de o código sair da máquina |

A configuração do lint-staged fica em [lint-staged.config.mjs](lint-staged.config.mjs), e não no `package.json`. Assim o `package.json` fica restrito a metadados e dependências, e o arquivo `.mjs` aceita comentários e lógica, se um dia for preciso.

Os hooks são instalados automaticamente pelo script `prepare` ao rodar `pnpm install`.

---

## Roadmap

- [ ] `docker-compose.yml` com PostgreSQL
- [ ] Schema do Prisma, primeiras migrations e `DATABASE_URL` validada no env
- [x] Error handler global do Fastify mapeando `AppError` para respostas HTTP
- [x] Lotes de ingressos e carrinho ligado aos lotes (em memória)
- [ ] CORS usando `CORS_ORIGINS`, que já é validada no env
- [ ] Autenticação (Cognito / JWT)
- [ ] Domínio de eventos e ingressos
- [ ] Reserva com controle de concorrência e idempotência
- [ ] Check-in em tempo real via WebSocket
- [ ] Integrações AWS (S3, SQS) e webhooks
- [x] Vitest configurado, testes unitários e e2e, e script `test` no pre-push
- [ ] Ampliar a cobertura para os demais casos de uso
