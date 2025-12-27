---
trigger: always_on
description: Diretrizes de UI/UX e Design System "Neon Workbench" para geração de componentes React/Tailwind.
---

# UI Design System: Mind Journey (The Neon Workbench)

Este documento serve como fonte da verdade para a geração de interfaces. O objetivo é criar uma "bancada de trabalho futurista": densa e utilitária como o VS Code, mas com estética Glassmorphism e acentos Neon.

## 1. Stack Visual
- **Framework:** React + Next.js 15 (App Router).
- **Lib Base:** shadcn/ui (Radix Primitives).
- **Styling:** Tailwind CSS v4.
- **Iconografia:** Lucide React (`stroke-width={1.5}` padrão).
- **Fontes:**
  - UI: `Inter` ou `Geist Sans`.
  - Code: `JetBrains Mono` (com ligaduras).

## 2. Paleta de Cores & Tokens (Tailwind v4)

O sistema é **Dark Mode Only**. Não gere estilos para light mode.

### 2.1. Backgrounds (The Void)
Use a escala `Zinc` para criar profundidade sem usar preto absoluto (#000).
- **App Base:** `bg-zinc-950` (Fundo da janela).
- **Editor Surface:** `bg-zinc-950` (Sólido para legibilidade).
- **Glass Panel:** `bg-zinc-900/40 backdrop-blur-xl border border-white/5`.
- **Active Panel:** `bg-zinc-900/60 border-violet-500/20`.

### 2.2. Neon Accents (Functional Glow)
O neon indica **estado** e **contexto**, não apenas decoração.
- **AI/Brain (Primary):** `violet-500` a `fuchsia-500` (Gradients).
  - *Uso:* Botões de ação, status "Thinking", borda de foco no chat.
- **Vault/Data:** `cyan-400`.
  - *Uso:* Seleção de texto, ícone de arquivo ativo, tabs ativas, cursor.
- **Warning/Audit:** `amber-500`.
  - *Uso:* Inspeção de prompt (Deep Dive), limites de token.

## 3. Regras de Componentes

### 3.1. Painéis "Liquid Glass"
- Substitua os Cards padrão do shadcn por painéis flutuantes.
- Exemplo de classe base para containers:
```tsx
const glassPanel = "bg-zinc-900/40 backdrop-blur-md border border-white/5 shadow-2xl rounded-xl";
```

### 3.2. Botões
- **Ghost (Navegação):** Texto `text-zinc-400`, hover `text-zinc-50 bg-white/5`.
- **Neon Action:**
```tsx
<Button className="bg-gradient-to-right from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-[0_0_20px_-5px_rgba(139,92,246,0.5)] border border-white/10"> Run Agent </Button> 
```

### 3.3. Inputs
- Minimalistas, sem bordas grossas.
- Default: bg-transparent border-b border-zinc-800 rounded-none px-0 focus-visible:ring-0 focus-visible:border-cyan-500 transition-colors.

### 3.4. Scrollbars
Customizadas para serem invisíveis até o uso.
- scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800/50 hover:scrollbar-thumb-zinc-700

## 4. Layout Estrutural (The Workbench)

### 4.1. Sidebar (Navigation)
- Colapsável, ícones centralizados.
- Estado Ativo: Ícone ganha cor Neon (text-cyan-400) e um brilho de fundo suave (bg-cyan-500/10).

### 4.2. Editor (Central)
- Tabs no topo estilo VS Code, mas "flutuantes".
- Tab Ativa: Borda superior border-t-2 border-cyan-500, gradiente descendente bg-gradient-to-b from-cyan-500/10 to-transparent.

### 4.3. Chat (Right Sidebar - "The Brain")
- Diferente do editor sólido, o chat deve parecer uma camada translúcida sobreposta.

- Mensagens:
  - User: Alinhado à direita, bolha glass (bg-white/5).
  - AI: Alinhado à esquerda, sem bolha (texto direto), barra vertical lateral (border-l-2 border-violet-500 pl-4).
  - Deep Dive: Botão discreto que expande metadados técnicos (JSON/Prompt) em fonte Mono.

## 5. Diretrizes para Geração de Código
1. Composição: Use cn() (clsx + tailwind-merge) para todas as classes condicionais.
2. Transparência: Sempre use opacidade (/50, /10) em cores de fundo para manter o efeito de vidro sobrepondo o conteúdo.
3. Borders: Use bordas de white/5 ou white/10 para delimitar áreas sutilmente em vez de cores sólidas.
4. Sombras: Use sombras coloridas (shadow-violet-500/20) apenas para estados ativos ou focados.
5. Animações: Use framer-motion para transições de painéis (ex: abrir sidebar, expandir deep dive).

### Como aplicar:
1.  **Crie/Atualize** o arquivo `ui.md` na raiz do seu repositório (ou na pasta de documentação) com o conteúdo acima.
2.  **Instrua seu Agente:** Ao pedir código para o Cursor/Claude, diga: *"Baseie-se no arquivo ui.md para o estilo visual"* ou adicione `@ui.md` no chat.