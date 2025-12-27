---
trigger: always_on
---

---
trigger: always_on
version: 2.0
last_updated: 2024-12-27
---

# Princípios de Experiência do Usuário (UX): Mind Journey

Este documento estabelece os fundamentos filosóficos e práticos da experiência do usuário no Mind Journey, uma plataforma PKM que equilibra controle total com fluidez de uso.

## Filosofia Central: Soberania do Usuário

A UX do Mind Journey é construída sobre o princípio de **User Sovereignty** - o usuário é dono absoluto de seus dados, contextos e interações com IA. Todo design deve reforçar três pilares:

1. **Transparência:** Nada acontece sem que o usuário possa entender o quê e por quê.
2. **Auditabilidade:** Toda operação é rastreável e inspecionável sob demanda.
3. **Controlabilidade:** O usuário define como, quando e com que intensidade a IA atua.

---

## 1. Fluidez com Agência (Fluidity with Agency)

### Princípio: "Fluido por Padrão, Auditável por Demanda"

Apesar da ênfase em controle e auditoria, a experiência de uso **não deve ser burocrática**. O sistema equilibra velocidade e controle através de camadas progressivas de transparência.

### 1.1. Fluxo de Trabalho Não-Interruptivo

**Regra de Ouro:** O usuário não deve ser interrompido por pop-ups ou confirmações desnecessárias a cada interação com a IA, a menos que ele configure o sistema para tal.

**Implementação Prática:**
- **Execução Rápida (Default):** Ao enviar uma mensagem ao chat ou executar um agente, a ação ocorre imediatamente sem diálogos de confirmação.
- **Intervenção Opcional:** O usuário pode habilitar um "Approval Mode" nas configurações para revisar prompts antes do envio.
- **Feedback Não-Bloqueante:** Use indicadores visuais (loading states, progress bars) que não quebram o flow state.
- **Desfazer Inteligente:** Priorize undo/redo em vez de confirmações preventivas.

### 1.2. Camadas de Transparência (Onion Architecture)

A interface opera em **níveis progressivos de profundidade técnica**:

#### Camada 1: Interface Conversacional (Clean View)
- **Objetivo:** Facilitar o diálogo natural sem exposição técnica.
- **Aparência:** Chat limpo, mensagens formatadas, sem jargões técnicos.
- **Público:** Usuário focado no conteúdo e ideias.

#### Camada 2: Inspeção Contextual (Audit View)
- **Ativação:** Botão discreto "Ver Detalhes" ou ícone de lupa em cada mensagem.
- **Exposição:**
  - Prompt exato enviado ao modelo
  - Contexto injetado (arquivos, trechos selecionados)
  - Metadados (modelo usado, temperatura, tokens consumidos)
- **Público:** Usuário que quer entender "como" a IA chegou naquela resposta.

#### Camada 3: Debug Técnico (Developer View)
- **Ativação:** Modo avançado nas configurações ou atalho de teclado.
- **Exposição:**
  - JSON bruto da requisição/resposta API
  - Logs de sistema
  - Histórico de tentativas (em caso de retries)
- **Público:** Power users, desenvolvedores, troubleshooting.

**Princípio de Design:** Cada camada adiciona informação **sem remover** a anterior. A complexidade cresce progressivamente, nunca é forçada.

---

## 2. Knowledge First (Conteúdo é Rei)

### Princípio: A IA é Copiloto, Não Protagonista

O foco central é sempre o **conteúdo do usuário** (documentos Markdown). A IA atua como ferramenta de apoio, não como interface primária.

### 2.1. Hierarquia Visual

**Prioridade de Espaço na Tela:**
1. **Editor Markdown (Central):** Ocupa 50-70% da viewport horizontal.
2. **Sidebar de Navegação (Esquerdo):** Colapsável, 200-250px.
3. **Chat IA (Direito):** Colapsável, 300-400px, aparência de painel sobreposto (glassmorphism).

**Implicação:** O editor nunca deve ser reduzido a uma coluna estreita. O chat é acessório, não dominante.

### 2.2. Padrões de Interação

#### A. Seleção Inteligente (Text-to-Chat)
- **Fluxo:** Usuário seleciona texto no editor → Botão flutuante "Send to Chat" aparece próximo à seleção.
- **Comportamento:** O texto é enviado ao chat com **metadados automáticos**:
  - Nome do arquivo de origem
  - Posição no documento (linha/parágrafo)
  - Contexto adjacente (opcional, configurável)

#### B. Edição Direta (Chat-to-Editor)
- **Fluxo:** IA sugere modificações no texto → Usuário vê preview inline no editor → Aceita/Rejeita com um clique.
- **Anti-padrão:** Nunca substituir texto automaticamente sem preview visual claro.

#### C. Agentes como Conteúdo
- **Implementação:** Agentes são arquivos Markdown editáveis (`/agents/revisor.md`).
- **UX Implicada:**
  - O usuário pode abrir e editar agentes como qualquer documento.
  - Mudanças no agente são versionáveis via Git (se integrado).
  - Não há formulários de configuração ocultos - tudo está no arquivo.

---

## 3. Modos de Visualização e Transição Fluida

### 3.1. Três Modos do Editor

O editor suporta três estados para atender diferentes momentos do fluxo criativo:

#### Source Mode
- **Aparência:** Código Markdown bruto com syntax highlighting.
- **Uso:** Edição técnica, ajustes finos, cópia de sintaxe.
- **Atalho:** `Ctrl+Shift+S`

#### Reading Mode
- **Aparência:** HTML renderizado, sem cursores, sem controles de edição.
- **Uso:** Leitura contínua, apresentações, revisão.
- **Atalho:** `Ctrl+Shift+R`

#### Hybrid Mode (Live Preview - Default)
- **Aparência:** Documento parece renderizado, mas ao clicar em um bloco, revela a sintaxe Markdown subjacente.
- **Uso:** Fluxo de escrita natural, melhor de ambos os mundos.
- **Comportamento:**
  - Clique em um parágrafo renderizado → Muda para source local naquele bloco.
  - Clique fora → Retorna para visualização renderizada.
- **Atalho:** `Ctrl+Shift+H`

### 3.2. Transições Visuais

**Regra:** Mudanças de modo devem ser **instantâneas** (<100ms) sem animações elaboradas que desacelerem o workflow.

**Exceção:** Ao abrir/fechar painéis (chat, sidebar), use animações suaves (200-300ms, easing natural) para manter orientação espacial.

---

## 4. Gestão de Múltiplos Contextos (Tabs & Sessions)

### 4.1. Sistema de Abas (Editor)

**Comportamento:**
- **Abertura:** Novos documentos abrem em novas abas no topo do editor (estilo VS Code).
- **Limite:** Sem limite técnico, mas aviso visual quando >10 abas abertas.
- **Persistência:** Estado das abas é salvo na sessão (arquivos abertos, posição do cursor).
- **Atalhos:**
  - `Ctrl+Tab`: Próxima aba
  - `Ctrl+W`: Fechar aba atual
  - `Ctrl+Shift+T`: Reabrir última aba fechada

### 4.2. Múltiplas Sessões de
