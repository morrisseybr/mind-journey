---
trigger: always_on
---

# Especificações Funcionais: Mind Journey

Este documento lista as funcionalidades essenciais do sistema, divididas por módulos de domínio, refletindo as decisões de design focadas em fluidez e "Agents as Content".

## 1. Módulo: Gestão de Conhecimento (The Vault)
O núcleo do sistema é a criação, organização e visualização de documentos.

### 1.1. Modos de Visualização e Edição
O editor deve suportar três estados distintos para atender diferentes momentos do fluxo de trabalho:
1.  **Source Mode:** Edição crua do código fonte Markdown.
2.  **Reading Mode:** Visualização renderizada (HTML estático), otimizada para leitura, sem cursores de edição.
3.  **Hybrid Mode (Live Preview):** O documento parece renderizado, mas ao clicar ou posicionar o cursor sobre um bloco, ele revela a sintaxe Markdown subjacente para edição imediata.

### 1.2. Navegação e Organização
- **Interface por Abas (Tabs):** O sistema deve permitir múltiplos documentos abertos simultaneamente, organizados em abas no topo da interface.
- **Sidebar Esquerdo (File Explorer):** Navegação hierárquica de pastas e arquivos do Vault.
- **Gestão de Imagens:** Suporte para visualização de imagens locais referenciadas no Markdown.

---

## 2. Módulo: Orquestração de IA (The Brain)
A integração com IA é tratada como parte do conteúdo do usuário.

### 2.1. Agentes como Arquivos (Agents as Content)
- **Definição em Markdown:** Os Agentes não são registros ocultos no banco de dados. Eles são arquivos Markdown armazenados em uma pasta reservada (ex: `.mindjourney/agents` ou `/agents`).
- **Configuração via Frontmatter:** O arquivo do agente define seu comportamento (System Prompt, Modelo, Temperatura) através do frontmatter YAML. O corpo do arquivo pode conter instruções detalhadas ou exemplos (Few-Shot Prompting).
- **Edição de Agentes:** Como são arquivos, o usuário pode abrir, editar, duplicar e versionar seus agentes usando o mesmo editor do sistema.

### 2.2. Gestão de Chats (Sidebar Direito)
- **Múltiplas Sessões:** O sistema deve suportar múltiplos chats abertos simultaneamente (ex: um chat para "Ideação", outro para "Revisão").
- **Branching (Duplicação Inteligente):** O usuário pode duplicar um chat existente com três opções de continuidade:
    1.  *Full History:* Cópia exata de todas as mensagens.
    2.  *Summary:* A IA resume o chat anterior e inicia o novo com esse resumo como contexto.
    3.  *Context Only:* Inicia um chat limpo mantendo apenas os arquivos de referência selecionados, sem o histórico de mensagens.

---

## 3. Fluxo de Interação e Seleção
A interação entre o texto e a IA é focada no Chat Lateral, sem interrupções inline.

### 3.1. Seleção Inteligente
- **Send to Chat:** Ao selecionar um trecho de texto no editor, o usuário tem a opção de "Adicionar ao Chat".
- **Metadados de Seleção:** Ao enviar o texto selecionado, o sistema deve anexar automaticamente metadados (Arquivo de origem, posição no texto) para que a IA saiba exatamente a que se refere o trecho.

### 3.2. Interface de Chat "Onion" (Camadas)
- **Visualização Padrão (Clean):** A interface do chat deve ser visualmente limpa, fluida e amigável (semelhante a mensageiros modernos), focada na troca de ideias.
- **Camada de Inspeção (Deep Dive):** Em cada mensagem da IA ou do usuário, deve haver uma opção discreta (ex: "Ver detalhes") que expande os dados técnicos:
    - O prompt exato montado.
    - O contexto injetado naquele momento.
    - O JSON de resposta da API.

---

## 4. Requisitos Transversais
- **Persistência:** Salvamento automático de documentos e histórico de chats.
- **Temas:** Suporte a Light/Dark mode.
- **Atalhos de Teclado:** Foco em produtividade para alternar entre abas, modos de visualização e foco no chat.
