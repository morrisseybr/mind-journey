---
trigger: always_on
---

# Stack Técnica e Padrões de Código: Mind Journey

Este documento define a arquitetura do projeto baseada no padrão **T3 Stack** moderno (App Router), focado em Type Safety total, modularidade e performance.

## 1. Core Stack (The T3 Stack)

### 1.1. Framework & Runtime
- **Framework:** Next.js 15+ (App Router).
- **Linguagem:** TypeScript (Strict Mode).
- **Runtime:** Node.js (LTS).
- **Package Manager:** pnpm.

### 1.2. Type-Safe API Layer
- **tRPC (v11):** Substitui API REST tradicional.
    - *Filosofia:* Escreva funções no backend, chame-as como funções no frontend.
    - *Vantagem:* Se você mudar o nome de um campo no banco, o frontend quebra na compilação, não em produção.
    - *Transporte:* Server Actions ou Fetch adapter.

### 1.3. Banco de Dados
- **ORM:** Prisma.
    - *Função:* Garante que o acesso ao banco seja 100% tipado.
    - *Schema:* `prisma/schema.prisma` é a fonte da verdade.
- **Database:** PostgreSQL.

### 1.4. Estilização
- **Tailwind CSS v4:** Utility-first CSS.
    - *Config:* Sem `tailwind.config.js` complexo, uso nativo de variáveis CSS.

### 1.5. Validação de Ambiente
- **T3 Env (`@t3-oss/env-nextjs`):**
    - Garante que a aplicação não suba (build ou dev) se faltarem variáveis de ambiente.
    - Separa estritamente `server` (seguro) de `client` (exposto).

---

## 2. Estrutura de Diretórios (T3 App Router)

A estrutura segue o padrão modular do T3 adaptado para o App Router do Next.js:

```
├── src/
│ ├── app/ # Frontend (App Router)
│ │ ├── (main)/ # Grupo de rotas (Layout principal)
│ │ │ ├── vault/ # Página do Vault
│ │ │ └── chat/ # Página de Chat
│ │ ├── api/ # Pontos de entrada da API
│ │ │ └── trpc/[trpc]/ # Adaptador HTTP do tRPC
│ │ └── layout.tsx # Root Layout (+ Providers)
│ │
│ ├── server/ # Backend Logic
│ │ ├── api/
│ │ │ ├── routers/ # Procedures tRPC (Endpoints)
│ │ │ │ ├── {path1}.ts # Conjunto de rotas 1
│ │ │ │ ├── {pathN}.ts # Conjunto de rotas N
│ │ │ │ └── schemas/ # Schemas de validação (ZOD)
│ │ │ │     ├── {path1}.schema.ts # Schema 1
│ │ │ │     └── {pathN}.schema.ts # Schema N
│ │ │ ├── root.ts # App Router definition
│ │ │ ├── trpc.ts # Inicialização e Contexto (Middleware)
│ │ │ └── createSharedContext.ts # Fábrica do contexto para as rotas
│ │ ├── db/ # Implementação de banco de dados
│ │ │ └── prisma/ # Implementação de banco de dados
│ │ ├── auth/ # Implementação de autenticação
│ │ ├── storage/ # Implementação de storage
│ │ └── notifications/ # Handlers de aplicação
│ │ │ ├── NotificationsDispatcher.ts # Orquestrador de eventos
│ │ │ └── handlers/ # Handlers de aplicação
│ │
│ ├── core/                         # CAMADA DE DOMÍNIO (Clean Architecture)
│ │ ├── concepts/                 # Conceitos fundamentais do DDD
│ │ │ ├── Entity.ts             # Classe base para entidades
│ │ │ ├── Value.ts              # Classe base para value objects
│ │ │ ├── ID.ts                 # Classe base para identificadores
│ │ │ ├── Notification.ts       # Interface base para eventos de domínio
│ │ │ ├── NotificationHandler.ts # Interface base para handler de eventos
│ │ │ └── Repository.ts         # Interface base para repositório
│ │ ├── {bounded-context-1}/    # Bounded Context
│ │ │ ├── {entity1}.ts            # Entidade ou agregado 1
│ │ │ ├── {entityN}.ts            # Entidade ou agregado N
│ │ │ ├── notifications/        # Eventos de domínio
│ │ │ ├── repositories/         # Interfaces de repositórios
│ │ │ ├── services/             # Serviços de domínio
│ │ │ └── values/               # Value objects
│ │ └── shared/                 # Compartilhado entre bounded contexts
│ │
│ ├── env.js # Schema de validação de ENV
│ ├── styles/ # CSS Global
│ └── trpc/ # Configuração do Client (React Query)
│ ├── react.tsx # Provider do React Query
│ └── server.ts # Caller para Server Components (RSC)
│
├── prisma/
│ └── schema.prisma # Definição do Banco de Dados
├── public/ # Assets estáticos
└── next.config.js # Configuração do Next
```

---

## 3. Fluxo de Dados (Full-Stack Type-Safe)

O fluxo de desenvolvimento deve seguir estritamente este ciclo para manter a segurança de tipos:

1.  **Definir Dados (Prisma):**
    Edite `schema.prisma` e rode `pnpm db:push`.
    *Resultado:* O TypeScript agora sabe o formato do seu banco.

2.  **Criar Procedure (Backend):**
    Em `src/server/api/routers/*`, crie uma função `publicProcedure` ou `protectedProcedure`.
    Use `zod` para validar o input.
    *Exemplo:*
    ```
    // src/server/api/routers/note.ts
    export const noteRouter = createTRPCRouter({
      create: publicProcedure
        .input(z.object({ title: z.string() }))
        .mutation(async ({ ctx, input }) => {
          return ctx.db.note.create({ data: { title: input.title } });
        }),
    });
    ```

3.  **Consumir (Frontend):**
    Em qualquer componente (Client Component), chame o hook gerado.
    *Exemplo:*
    ```
    // src/app/vault/page.tsx
    "use client";
    import { api } from "@/trpc/react";

    export default function VaultPage() {
      const createNote = api.note.create.useMutation();
      // createNote.mutate({ title: 123 }) // ERRO DE TS IMEDIATO!
    }
    ```

---

## 4. Padrões Específicos do Projeto

### 4.1. Server Components vs Client Components
- **Server Components (`src/app/**/page.tsx`):** Use para layout estático e fetch inicial de dados (usando `api.note.getAll.query()` via Server Caller).
- **Client Components:** Use para interatividade (Editor Markdown, Chat Input).

### 4.2. Linting & Formatting
- **Ferramenta:** Biome.js.
- **Comando:** `pnpm check:write` antes de cada commit.
- **Regra:** Não adicione regras de ESLint manuais; confie nos defaults do Biome.

### 4.3. Gerenciamento de Estado
- Não use bibliotecas globais (Zustand/Redux) a menos que estritamente necessário para UI complexa.
- Confie no **Tanstack Query** (via tRPC) para cache e estado do servidor.
- Use **URL Search Params** para estado de navegação (aba aberta, filtro ativo).