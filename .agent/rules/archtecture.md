---
trigger: always_on
---

# Clean Architecture e DDD

1. **Domínio (core/)**: Lógica de negócio pura, independente de frameworks
   - Entidades e agregados
   - Value Objects
   - Eventos de domínio (Notifications)
   - Serviços de domínio
   - Interfaces de repositórios

2. **Aplicação (server/api/)**: Orquestra casos de uso
   - Controladores tRPC (queries, mutations, subscriptions)
   - Handlers de eventos de aplicação
   - DTOs e validação de entrada

3. **Infraestrutura (server/db/, server/pubsub/, etc.)**: Implementações concretas
   - Repositórios (Prisma e Drizzle)
   - PubSub (Redis)
   - Integrações externas (Clerk, Stripe, WhatsApp)

4. **Apresentação (app/)**: Interface do usuário
   - Componentes React
   - Páginas Next.js
   - Hooks customizados

## Princípios Importantes

- **Dependency Rule**: As dependências apontam sempre para dentro (de infra → aplicação → domínio)
- **Bounded Contexts**: Contextos limitados
- **Aggregate Roots**: Entidades raiz

---

# Fluxo de Dados e Comunicação

## 1. Requisições Frontend → Backend (Queries/Mutations)

```
Frontend                    tRPC Router                 Domínio
   |                             |                         |
   |---(1) api.aPath.aRoute--->|                         |
   |                             |                         |
   |                    (2) Middleware:                    |
   |                    - Authentication                   |
   |                    - UnitOfWork criado                |
   |                             |                         |
   |                             |---(3) AnEntity.create()---->|
   |                             |                         |
   |                             |<---(4) AnEntity instance------|
   |                             |        + AnEntityCreatedNotification
   |                             |                         |
   |                    (5) unitOfWork                     |
   |                        .aBoundedContext.anRntityRepository            |
   |                        .save(anEntity)                    |
   |                             |                         |
   |<---(6) Resposta-------------|                         |
```

### 2. Sistema de Eventos de Domínio (Notifications)

**Fluxo de Eventos:**

1. **Entidade emite evento**: Quando algo importante acontece no domínio, a entidade adiciona uma notificação
   ```typescript
   // src/core/aBoundedContext/AnEntity.ts
   anEntity.addNotification(new AnEntityCreatedNotification({ anEntity }));
   ```

2. **UnitOfWork observa entidades**: Ao salvar, as entidades são "assistidas"
   ```typescript
   // src/server/db/anORM/AnORMUnitOfWork.ts
   this.onSaveCallbacks.add(async (entity) =>
     this.notificationsDispatcher.watchEntity(anEntity)
   );
   ```

3. **Dispatcher processa eventos**: Antes do commit da transação
   ```typescript
   // Handlers de DOMÍNIO (src/core/notifications/handlers/)
   // - Podem modificar outras entidades dentro da mesma transação
   // - Exemplo hipotético: Quando contrato é criado, reservar data no calendário
   
   // Handlers de APLICAÇÃO (src/server/notifications/handlers/)
   // - Não modificam entidades
   // - Criam publicações para o PubSub
   // - Exemplo hipotético: Enviar atualização para o frontend via SSE
   ```

4. **Publicações são enviadas**: Caso necessário, avisa serviços externos
   ```typescript
   // src/server/notifications/handlers/AnEntityCreatedNotificationHandler.ts
   const publication = new AnEntityCreatedSummaryPublicationForAnExternalService({...});
   await anExternalService.publish(publication);
   ```

### 3. Padrão UnitOfWork e Transações

O `UnitOfWork` é uma implementação de aplicação que encapsula o cliente do banco de dados, as instâncias de repositório e a transação de banco de dados.

**Fluxo completo de uma transação:**

1. Inicia a transação no banco de dados
2. Executa lógica de negócio
3. Salva entidades → Notificações são coletadas
4. **Antes do commit**: Dispatcha eventos
   - Handlers de domínio executam (podem modificar mais entidades)
   - Handlers de aplicação executam (chamas serviços externos ou fazem publicações)
5. Commit no banco de dados