# Épicos e User Stories - Mind Journey

## Épico 1: Gestão de Conhecimento (The Vault)

**Descrição:** Como usuário, quero criar, editar, visualizar e organizar documentos Markdown para construir minha base de conhecimento pessoal.

### US 1.1: [ ] Criação e Edição de Documentos
- **Como** escritor/usuário
- **Quero** criar novos documentos Markdown e editá-los
- **Para** construir e manter minha base de conhecimento

**Critérios de Aceitação:**
- [ ] O sistema deve permitir criar um novo documento com título
- [ ] O documento deve ser salvo automaticamente durante a edição
- [ ] O documento deve suportar sintaxe Markdown completa
- [ ] O usuário deve poder excluir documentos existentes

### US 1.2: [ ] Modos de Visualização
- **Como** usuário
- **Quero** alternar entre diferentes modos de visualização do documento
- **Para** adaptar a interface ao meu momento de trabalho (leitura, edição ou ambos)

**Critérios de Aceitação:**
- [ ] O sistema deve oferecer três modos: Source Mode, Reading Mode e Hybrid Mode
- [ ] Source Mode deve exibir o código Markdown puro para edição
- [ ] Reading Mode deve renderizar o Markdown como HTML estático sem edição
- [ ] Hybrid Mode deve mostrar conteúdo renderizado, mas permitir edição ao clicar
- [ ] O usuário deve poder alternar entre modos via atalho de teclado

### US 1.3: [ ] Navegação por Abas
- **Como** usuário
- **Quero** abrir múltiplos documentos em abas simultâneas
- **Para** trabalhar com vários arquivos ao mesmo tempo sem perder o contexto

**Critérios de Aceitação:**
- [ ] O sistema deve suportar múltiplas abas abertas simultaneamente
- [ ] As abas devem ser exibidas horizontalmente no topo da área de edição
- [ ] O usuário deve poder fechar, reordenar e alternar entre abas
- [ ] O estado das abas abertas deve ser persistido entre sessões

### US 1.4: [ ] Explorador de Arquivos (Sidebar Esquerdo)
- **Como** usuário
- **Quero** navegar por pastas e arquivos do meu Vault
- **Para** organizar hierarquicamente meu conhecimento e encontrar documentos rapidamente

**Critérios de Aceitação:**
- [ ] O sistema deve exibir uma árvore de pastas e arquivos no sidebar esquerdo
- [ ] O usuário deve poder criar, renomear e excluir pastas
- [ ] O usuário deve poder mover arquivos entre pastas via drag-and-drop
- [ ] O usuário deve poder buscar arquivos por nome
- [ ] O sidebar deve ser recolhível para maximizar espaço de edição

### US 1.5: [ ] Suporte a Imagens
- **Como** usuário
- **Quero** inserir e visualizar imagens em meus documentos
- **Para** enriquecer meu conteúdo com elementos visuais

**Critérios de Aceitação:**
- [ ] O sistema deve suportar sintaxe Markdown para imagens `![alt](path)`
- [ ] Imagens locais armazenadas no Vault devem ser renderizadas corretamente
- [ ] O sistema deve permitir upload de imagens via interface
- [ ] Imagens devem ser exibidas inline no Reading Mode e Hybrid Mode

---

## Épico 2: Orquestração de IA (The Brain)

**Descrição:** Como usuário, quero configurar e interagir com agentes de IA de forma transparente e controlável para ampliar minhas capacidades cognitivas.

### US 2.1: [ ] Definição de Agentes como Arquivos
- **Como** usuário avançado
- **Quero** criar e editar agentes de IA como arquivos Markdown
- **Para** ter controle total sobre o comportamento da IA e versionar minhas configurações

**Critérios de Aceitação:**
- [ ] Agentes devem ser armazenados como arquivos `.md` em pasta reservada (ex: `/agents`)
- [ ] O arquivo do agente deve ter frontmatter YAML com configurações (System Prompt, Modelo, Temperatura)
- [ ] O corpo do arquivo pode conter instruções adicionais ou exemplos (Few-Shot Prompting)
- [ ] O usuário deve poder editar agentes usando o mesmo editor do Vault
- [ ] O sistema deve validar a estrutura do frontmatter ao salvar

### US 2.2: [ ] Criação e Gerenciamento de Chats
- **Como** usuário
- **Quero** criar múltiplas sessões de chat com a IA
- **Para** organizar diferentes contextos de trabalho (ideação, revisão, pesquisa, etc.)

**Critérios de Aceitação:**
- [ ] O usuário deve poder criar novo chat selecionando um agente
- [ ] Múltiplos chats devem ser listados no sidebar direito
- [ ] O usuário deve poder renomear, excluir e arquivar chats
- [ ] O histórico completo de cada chat deve ser persistido
- [ ] O usuário deve poder alternar rapidamente entre chats abertos

### US 2.3: [ ] Envio de Mensagens e Contexto
- **Como** usuário
- **Quero** enviar mensagens e adicionar contexto ao chat
- **Para** interagir fluidamente com a IA usando meu conhecimento existente

**Critérios de Aceitação:**
- [ ] O usuário deve poder digitar e enviar mensagens de texto
- [ ] O sistema deve exibir loading state durante processamento da IA
- [ ] Mensagens do usuário e da IA devem ser claramente distinguíveis visualmente
- [ ] O usuário deve poder adicionar arquivos do Vault como contexto
- [ ] O sistema deve incluir metadados (nome do arquivo, trecho selecionado) ao enviar contexto

### US 2.4: [ ] Branching de Chats
- **Como** usuário
- **Quero** duplicar um chat existente com diferentes níveis de contexto
- **Para** explorar diferentes caminhos de raciocínio sem perder o histórico original

**Critérios de Aceitação:**
- [ ] O sistema deve oferecer opção "Duplicar Chat" em cada sessão
- [ ] Três modos de duplicação devem estar disponíveis:
  - [ ] *Full History:* Cópia exata de todas as mensagens
  - [ ] *Summary:* IA resume o chat anterior e inicia com resumo como contexto
  - [ ] *Context Only:* Chat limpo mantendo apenas arquivos de referência
- [ ] O chat duplicado deve ser independente do original
- [ ] O usuário deve poder escolher o modo de duplicação via modal

### US 2.5: [ ] Interface "Onion" (Inspeção de Mensagens)
- **Como** usuário técnico
- **Quero** inspecionar os detalhes técnicos de cada interação com a IA
- **Para** auditar, aprender e depurar o comportamento do sistema

**Critérios de Aceitação:**
- [ ] Por padrão, a interface do chat deve ser limpa e focada no conteúdo
- [ ] Cada mensagem deve ter botão discreto "Ver Detalhes" ou similar
- [ ] Ao expandir, deve exibir:
  - [ ] Prompt exato montado e enviado à API
  - [ ] Contexto injetado (arquivos, seleções, etc.)
  - [ ] JSON bruto de resposta da API
  - [ ] Metadados (timestamp, modelo usado, tokens consumidos)
- [ ] A visualização técnica deve ser recolhível

---

## Épico 3: Seleção e Integração entre Editor e Chat

**Descrição:** Como usuário, quero enviar trechos de texto do editor para o chat de forma inteligente e contextualizada.

### US 3.1: [ ] Seleção e Envio para Chat
- **Como** usuário
- **Quero** selecionar texto no editor e enviá-lo diretamente ao chat ativo
- **Para** trabalhar fluidamente entre escrita e diálogo com a IA

**Critérios de Aceitação:**
- [ ] Ao selecionar texto, deve aparecer botão flutuante "Enviar para Chat" ou similar
- [ ] O sistema deve enviar o texto selecionado como mensagem ao chat ativo
- [ ] Se nenhum chat estiver ativo, o sistema deve solicitar criação/seleção de chat
- [ ] O texto enviado deve incluir metadados automáticos:
  - [ ] Nome do arquivo de origem
  - [ ] Linha ou posição no documento
  - [ ] Timestamp da seleção

### US 3.2: [ ] Adicionar Arquivo ao Contexto
- **Como** usuário
- **Quero** anexar um ou mais arquivos como contexto ao chat
- **Para** que a IA tenha conhecimento de documentos relevantes durante a conversa

**Critérios de Aceitação:**
- [ ] O usuário deve poder adicionar arquivos via botão de anexo no chat
- [ ] O usuário deve poder arrastar arquivos da sidebar esquerda para o chat
- [ ] Arquivos anexados devem ser listados visualmente no chat
- [ ] O usuário deve poder remover arquivos do contexto a qualquer momento
- [ ] O conteúdo completo dos arquivos deve ser enviado à IA como contexto

---

## Épico 4: Requisitos Transversais e Experiência do Usuário

**Descrição:** Como usuário, quero que o sistema seja rápido, confiável e adaptável às minhas preferências de trabalho.

### US 4.1: [ ] Persistência e Salvamento Automático
- **Como** usuário
- **Quero** que meus documentos sejam salvos automaticamente
- **Para** nunca perder trabalho devido a fechamento acidental ou falhas

**Critérios de Aceitação:**
- [ ] O sistema deve salvar alterações em documentos a cada X segundos (ex: 3-5s)
- [ ] O indicador visual deve mostrar estado de salvamento (salvo, salvando, erro)
- [ ] O histórico de chats deve ser persistido em tempo real
- [ ] O estado da interface (abas abertas, sidebar expandido) deve ser restaurado ao reabrir

### US 4.2: [ ] Temas (Light/Dark Mode)
- **Como** usuário
- **Quero** alternar entre tema claro e escuro
- **Para** adaptar a interface às condições de iluminação e minha preferência pessoal

**Critérios de Aceitação:**
- [ ] O sistema deve suportar Light Mode e Dark Mode
- [ ] O usuário deve poder alternar via botão na interface
- [ ] A preferência de tema deve ser persistida
- [ ] O sistema deve respeitar a preferência do sistema operacional por padrão

### US 4.3: [ ] Atalhos de Teclado
- **Como** usuário avançado
- **Quero** usar atalhos de teclado para ações frequentes
- **Para** maximizar minha produtividade e fluxo de trabalho

**Critérios de Aceitação:**
- [ ] O sistema deve implementar atalhos para:
  - [ ] Alternar modos de visualização (ex: `Ctrl+E`, `Ctrl+R`, `Ctrl+P`)
  - [ ] Navegar entre abas (ex: `Ctrl+Tab`, `Ctrl+Shift+Tab`)
  - [ ] Criar novo documento (`Ctrl+N`)
  - [ ] Buscar arquivos (`Ctrl+P` ou `Ctrl+O`)
  - [ ] Focar no chat (`Ctrl+K` ou `Ctrl+J`)
  - [ ] Focar no editor (`Esc` quando no chat)
- [ ] Atalhos devem ser exibidos em tooltips e em página de ajuda
- [ ] Usuários devem poder personalizar atalhos (funcionalidade futura)

### US 4.4: [ ] Responsividade e Performance
- **Como** usuário
- **Quero** que o sistema seja rápido e responsivo
- **Para** não ter interrupções no fluxo de pensamento

**Critérios de Aceitação:**
- [ ] O tempo de carregamento inicial deve ser < 2s
- [ ] Alternância entre abas deve ser instantânea (< 100ms)
- [ ] O editor deve suportar documentos de até 10.000 linhas sem lag
- [ ] O sistema deve funcionar em resoluções de 1280x720 ou superior
- [ ] A interface deve se adaptar a telas menores (tablet/laptop)

### US 4.5: [ ] Onboarding e Primeiros Passos
- **Como** novo usuário
- **Quero** entender rapidamente como usar o sistema
- **Para** começar a trabalhar sem fricção

**Critérios de Aceitação:**
- [ ] Na primeira abertura, o sistema deve apresentar tutorial interativo
- [ ] O tutorial deve cobrir:
  - [ ] Criação de documento
  - [ ] Modos de visualização
  - [ ] Criação de agente básico
  - [ ] Primeiro chat com IA
- [ ] O usuário deve poder pular ou revisitar o tutorial
- [ ] O sistema deve incluir documentos de exemplo no Vault inicial
