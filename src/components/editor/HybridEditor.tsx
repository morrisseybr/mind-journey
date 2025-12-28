"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { useDebouncedCallback } from "use-debounce";
import type { HybridEditorProps } from "./types";

interface Block {
	id: string;
	content: string;
	type:
		| "paragraph"
		| "heading"
		| "list"
		| "code"
		| "blockquote"
		| "hr"
		| "table"
		| "other";
}

type LineType =
	| "heading"
	| "list"
	| "blockquote"
	| "hr"
	| "code_fence"
	| "table"
	| "empty"
	| "paragraph";

function getLineType(line: string): LineType {
	const trimmed = line.trim();

	// Linha vazia
	if (trimmed === "") return "empty";

	// Horizontal rule: ---, ***, ___
	if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) return "hr";

	// Heading: # até ######
	if (/^#{1,6}\s/.test(trimmed)) return "heading";

	// Code fence
	if (trimmed.startsWith("```") || trimmed.startsWith("~~~"))
		return "code_fence";

	// Blockquote
	if (trimmed.startsWith(">")) return "blockquote";

	// Lista não ordenada: -, *, +
	if (/^[-*+]\s/.test(trimmed)) return "list";

	// Lista ordenada: 1., 2., etc.
	if (/^\d+\.\s/.test(trimmed)) return "list";

	// Tabela: linha começando e terminando com |
	if (trimmed.startsWith("|") && trimmed.endsWith("|")) return "table";

	// Linha de separação de tabela: |---|---|
	if (/^\|[\s\-:|]+\|$/.test(trimmed)) return "table";

	return "paragraph";
}

function parseMarkdownToBlocks(markdown: string): Block[] {
	const lines = markdown.split("\n");
	const blocks: Block[] = [];
	let currentBlock: string[] = [];
	let currentBlockType: LineType | null = null;
	let inCodeBlock = false;
	let trailingEmptyLines: string[] = [];

	const flushBlock = (includeTrailing = true) => {
		if (currentBlock.length > 0) {
			// Inclui linhas vazias trailing no bloco
			const allLines = includeTrailing
				? [...currentBlock, ...trailingEmptyLines]
				: currentBlock;

			const content = allLines.join("\n");
			let type: Block["type"] = "paragraph";

			if (currentBlockType === "code_fence") type = "code";
			else if (currentBlockType === "heading") type = "heading";
			else if (currentBlockType === "list") type = "list";
			else if (currentBlockType === "blockquote") type = "blockquote";
			else if (currentBlockType === "hr") type = "hr";
			else if (currentBlockType === "table") type = "table";

			blocks.push({
				id: `block-${blocks.length}`,
				content,
				type,
			});
			currentBlock = [];
			currentBlockType = null;
			trailingEmptyLines = [];
		} else {
			trailingEmptyLines = [];
		}
	};

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] ?? "";
		const lineType = getLineType(line);

		// Code blocks: tratamento especial
		if (lineType === "code_fence") {
			if (inCodeBlock) {
				// Fechando code block
				currentBlock.push(line);
				flushBlock(false);
				inCodeBlock = false;
			} else {
				// Abrindo code block
				flushBlock();
				currentBlock.push(line);
				currentBlockType = "code_fence";
				inCodeBlock = true;
			}
			continue;
		}

		// Dentro de code block, adiciona tudo
		if (inCodeBlock) {
			currentBlock.push(line);
			continue;
		}

		// Linha vazia: acumula como trailing
		if (lineType === "empty") {
			if (currentBlock.length > 0) {
				trailingEmptyLines.push(line);
			}
			continue;
		}

		// Se temos linhas vazias acumuladas e uma nova linha de conteúdo,
		// precisamos decidir se as linhas vazias pertencem ao bloco anterior
		if (trailingEmptyLines.length > 0) {
			// Flush do bloco anterior com as linhas vazias
			flushBlock();
		}

		// Horizontal rule: sempre bloco individual
		if (lineType === "hr") {
			flushBlock();
			currentBlock.push(line);
			currentBlockType = "hr";
			flushBlock(false);
			continue;
		}

		// Heading: sempre bloco individual
		if (lineType === "heading") {
			flushBlock();
			currentBlock.push(line);
			currentBlockType = "heading";
			flushBlock(false);
			continue;
		}

		// Lista: continua enquanto for lista ou linha de continuação indentada
		if (lineType === "list") {
			if (currentBlockType === "list") {
				currentBlock.push(line);
			} else {
				flushBlock();
				currentBlock.push(line);
				currentBlockType = "list";
			}
			continue;
		}

		// Blockquote: continua enquanto for blockquote
		if (lineType === "blockquote") {
			if (currentBlockType === "blockquote") {
				currentBlock.push(line);
			} else {
				flushBlock();
				currentBlock.push(line);
				currentBlockType = "blockquote";
			}
			continue;
		}

		// Tabela: continua enquanto for tabela
		if (lineType === "table") {
			if (currentBlockType === "table") {
				currentBlock.push(line);
			} else {
				flushBlock();
				currentBlock.push(line);
				currentBlockType = "table";
			}
			continue;
		}

		// Linha indentada após lista - continuação da lista
		if (currentBlockType === "list" && /^\s+/.test(line)) {
			currentBlock.push(line);
			continue;
		}

		// Parágrafo normal: agrupa linhas consecutivas no mesmo bloco
		if (currentBlockType === "paragraph") {
			currentBlock.push(line);
		} else {
			flushBlock();
			currentBlock.push(line);
			currentBlockType = "paragraph";
		}
	}
	flushBlock(false);

	return blocks;
}

export function HybridEditor({
	content,
	onContentChange,
	onSave,
	debounceMs = 1000,
}: HybridEditorProps) {
	const [blocks, setBlocks] = useState<Block[]>(() =>
		parseMarkdownToBlocks(content),
	);
	const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
	const [editingContent, setEditingContent] = useState("");
	const [isCreatingNewBlock, setIsCreatingNewBlock] = useState(false);
	const [newBlockContent, setNewBlockContent] = useState("");
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const newBlockTextareaRef = useRef<HTMLTextAreaElement>(null);
	const contentRef = useRef(content);

	// Debounce para autosave
	const debouncedSave = useDebouncedCallback(async (newContent: string) => {
		if (onSave) {
			await onSave(newContent);
		}
	}, debounceMs);

	// Atualiza blocos quando content muda externamente
	useEffect(() => {
		if (content !== contentRef.current) {
			setBlocks(parseMarkdownToBlocks(content));
			contentRef.current = content;
		}
	}, [content]);

	// Auto-focus e auto-resize no textarea quando começa a editar
	useEffect(() => {
		if (editingBlockId && textareaRef.current) {
			const textarea = textareaRef.current;
			textarea.focus();
			textarea.selectionStart = textarea.value.length;
			// Auto-resize para o conteúdo
			textarea.style.height = "auto";
			textarea.style.height = `${textarea.scrollHeight}px`;
		}
	}, [editingBlockId]);

	const handleBlockClick = useCallback((block: Block) => {
		setEditingBlockId(block.id);
		setEditingContent(block.content);
	}, []);

	const handleStartNewBlock = useCallback(() => {
		setIsCreatingNewBlock(true);
		setNewBlockContent("");
	}, []);

	const handleNewBlockBlur = useCallback(() => {
		if (newBlockContent.trim()) {
			// Persistir o novo bloco
			const newBlock: Block = {
				id: `block-${Date.now()}`,
				content: newBlockContent.trim(),
				type: "paragraph",
			};
			const newBlocks = [...blocks, newBlock];
			setBlocks(newBlocks);

			const newContent = newBlocks.map((b) => b.content).join("\n");
			contentRef.current = newContent;
			onContentChange?.(newContent);
			debouncedSave(newContent);
		}
		// Voltar ao estado inicial
		setIsCreatingNewBlock(false);
		setNewBlockContent("");
	}, [newBlockContent, blocks, onContentChange, debouncedSave]);

	const handleNewBlockKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
			if (e.key === "Escape") {
				setIsCreatingNewBlock(false);
				setNewBlockContent("");
			}
		},
		[],
	);

	const handleNewBlockChange = useCallback(
		(e: React.ChangeEvent<HTMLTextAreaElement>) => {
			setNewBlockContent(e.target.value);
			e.target.style.height = "auto";
			e.target.style.height = `${e.target.scrollHeight}px`;
		},
		[],
	);

	// Auto-focus no textarea do novo bloco
	useEffect(() => {
		if (isCreatingNewBlock && newBlockTextareaRef.current) {
			newBlockTextareaRef.current.focus();
		}
	}, [isCreatingNewBlock]);

	const handleBlur = useCallback(() => {
		if (editingBlockId) {
			// Atualiza o bloco com o novo conteúdo
			const updatedBlocks = blocks.map((block) =>
				block.id === editingBlockId
					? { ...block, content: editingContent }
					: block,
			);

			// Remove blocos vazios
			const newBlocks = updatedBlocks.filter(
				(block) => block.content.trim() !== "",
			);
			setBlocks(newBlocks);

			const newContent = newBlocks.map((b) => b.content).join("\n");
			contentRef.current = newContent;
			onContentChange?.(newContent);
			debouncedSave(newContent);

			setEditingBlockId(null);
			setEditingContent("");
		}
	}, [editingBlockId, editingContent, blocks, onContentChange, debouncedSave]);

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
			if (e.key === "Escape") {
				handleBlur();
			}
		},
		[handleBlur],
	);

	// Auto-resize textarea
	const handleTextareaChange = useCallback(
		(e: React.ChangeEvent<HTMLTextAreaElement>) => {
			setEditingContent(e.target.value);
			e.target.style.height = "auto";
			e.target.style.height = `${e.target.scrollHeight}px`;
		},
		[],
	);

	return (
		<div className="h-full w-full overflow-auto bg-zinc-950 px-8 py-6">
			<div className="mx-auto max-w-4xl space-y-4">
				{blocks.map((block) => (
					<div key={block.id}>
						{editingBlockId === block.id ? (
							<textarea
								className="w-full resize-none rounded-lg border border-cyan-500/30 bg-zinc-900/50 p-4 font-mono text-sm text-zinc-300 leading-relaxed outline-none transition-colors focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
								onBlur={handleBlur}
								onChange={handleTextareaChange}
								onKeyDown={handleKeyDown}
								ref={textareaRef}
								value={editingContent}
							/>
						) : (
							<div
								className="group cursor-text rounded-lg border border-transparent p-2 transition-colors hover:border-white/10 hover:bg-white/5"
								onClick={() => handleBlockClick(block)}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										handleBlockClick(block);
									}
								}}
								role="button"
								tabIndex={0}
							>
								<div className="prose-invert prose-zinc">
									<Markdown
										components={{
											h1: ({ children }) => (
												<h1 className="bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text font-bold text-3xl text-transparent">
													{children}
												</h1>
											),
											h2: ({ children }) => (
												<h2 className="border-zinc-800 border-b pb-2 font-semibold text-2xl text-zinc-200">
													{children}
												</h2>
											),
											h3: ({ children }) => (
												<h3 className="font-semibold text-xl text-zinc-300">
													{children}
												</h3>
											),
											p: ({ children }) => (
												<p className="text-zinc-400 leading-relaxed">
													{children}
												</p>
											),
											ul: ({ children }) => (
												<ul className="list-disc space-y-1 pl-6 text-zinc-400">
													{children}
												</ul>
											),
											ol: ({ children }) => (
												<ol className="list-decimal space-y-1 pl-6 text-zinc-400">
													{children}
												</ol>
											),
											blockquote: ({ children }) => (
												<blockquote className="border-violet-500 border-l-2 pl-4 text-zinc-500 italic">
													{children}
												</blockquote>
											),
											code: ({ className, children, ...props }) => {
												const isInline = !className;
												if (isInline) {
													return (
														<code
															className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-cyan-400 text-sm"
															{...props}
														>
															{children}
														</code>
													);
												}
												return (
													<code
														className="block overflow-x-auto rounded-lg bg-zinc-900 p-4 font-mono text-sm"
														{...props}
													>
														{children}
													</code>
												);
											},
											pre: ({ children }) => (
												<pre className="overflow-x-auto rounded-lg border border-white/5 bg-zinc-900/50 p-4">
													{children}
												</pre>
											),
											a: ({ href, children }) => (
												<a
													className="text-cyan-400 hover:text-cyan-300"
													href={href}
													rel="noopener noreferrer"
													target="_blank"
												>
													{children}
												</a>
											),
											strong: ({ children }) => (
												<strong className="font-semibold text-zinc-200">
													{children}
												</strong>
											),
											em: ({ children }) => (
												<em className="text-zinc-300 italic">{children}</em>
											),
										}}
										remarkPlugins={[remarkGfm, remarkBreaks]}
									>
										{block.content}
									</Markdown>
								</div>
							</div>
						)}
					</div>
				))}

				{/* Área para criar novo bloco no final */}
				{isCreatingNewBlock ? (
					<textarea
						className="w-full resize-none rounded-lg border border-cyan-500/30 bg-zinc-900/50 p-4 font-mono text-sm text-zinc-300 leading-relaxed outline-none transition-colors focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
						onBlur={handleNewBlockBlur}
						onChange={handleNewBlockChange}
						onKeyDown={handleNewBlockKeyDown}
						placeholder="Digite aqui..."
						ref={newBlockTextareaRef}
						rows={1}
						value={newBlockContent}
					/>
				) : (
					<button
						className="group flex w-full items-center justify-center gap-2 rounded-lg border border-transparent py-2 text-zinc-600 opacity-0 transition-all hover:border-white/10 hover:bg-white/5 hover:text-zinc-400 hover:opacity-100 focus:opacity-100"
						onClick={handleStartNewBlock}
						type="button"
					>
						<span className="text-lg">+</span>
						<span className="text-sm">Adicionar parágrafo</span>
					</button>
				)}
			</div>
		</div>
	);
}
