"use client";

import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import { EditorState } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import {
	drawSelection,
	EditorView,
	highlightActiveLine,
	highlightActiveLineGutter,
	keymap,
	lineNumbers,
} from "@codemirror/view";
import { useCallback, useEffect, useRef } from "react";
import { useDebouncedCallback } from "use-debounce";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface MarkdownEditorProps {
	initialContent: string;
	onContentChange?: (content: string) => void;
	onSave?: (content: string) => Promise<void>;
	saveStatus?: SaveStatus;
	debounceMs?: number;
	readOnly?: boolean;
}

// Tema personalizado que estende o one-dark com estética Neon
const neonTheme = EditorView.theme({
	"&": {
		backgroundColor: "transparent",
		height: "100%",
	},
	".cm-content": {
		fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
		fontSize: "14px",
		lineHeight: "1.6",
		padding: "16px 0",
	},
	".cm-gutters": {
		backgroundColor: "transparent",
		borderRight: "1px solid rgba(255, 255, 255, 0.05)",
		color: "rgba(255, 255, 255, 0.3)",
	},
	".cm-activeLineGutter": {
		backgroundColor: "rgba(139, 92, 246, 0.1)",
		color: "rgba(139, 92, 246, 0.8)",
	},
	".cm-activeLine": {
		backgroundColor: "rgba(139, 92, 246, 0.05)",
	},
	".cm-selectionBackground": {
		backgroundColor: "rgba(34, 211, 238, 0.2) !important",
	},
	"&.cm-focused .cm-selectionBackground": {
		backgroundColor: "rgba(34, 211, 238, 0.3) !important",
	},
	".cm-cursor": {
		borderLeftColor: "#22d3ee",
		borderLeftWidth: "2px",
	},
	".cm-scroller": {
		overflow: "auto",
	},
});

export function MarkdownEditor({
	initialContent,
	onContentChange,
	onSave,
	saveStatus = "idle",
	debounceMs = 1000,
	readOnly = false,
}: MarkdownEditorProps) {
	const editorRef = useRef<HTMLDivElement>(null);
	const viewRef = useRef<EditorView | null>(null);
	const contentRef = useRef(initialContent);

	// Debounce para autosave
	const debouncedSave = useDebouncedCallback(async (content: string) => {
		if (onSave) {
			await onSave(content);
		}
	}, debounceMs);

	// Handler para mudanças no conteúdo
	const handleChange = useCallback(
		(content: string) => {
			contentRef.current = content;
			onContentChange?.(content);
			debouncedSave(content);
		},
		[onContentChange, debouncedSave],
	);

	// Inicialização do CodeMirror
	useEffect(() => {
		if (!editorRef.current) return;

		const updateListener = EditorView.updateListener.of((update) => {
			if (update.docChanged) {
				const content = update.state.doc.toString();
				handleChange(content);
			}
		});

		const state = EditorState.create({
			doc: initialContent,
			extensions: [
				lineNumbers(),
				highlightActiveLine(),
				highlightActiveLineGutter(),
				drawSelection(),
				history(),
				keymap.of([...defaultKeymap, ...historyKeymap]),
				markdown(),
				oneDark,
				neonTheme,
				updateListener,
				EditorState.readOnly.of(readOnly),
				EditorView.lineWrapping,
			],
		});

		const view = new EditorView({
			state,
			parent: editorRef.current,
		});

		viewRef.current = view;

		return () => {
			view.destroy();
			viewRef.current = null;
		};
	}, [handleChange, initialContent, readOnly]);

	// Atualiza o conteúdo quando initialContent muda (ex: ao trocar de documento)
	useEffect(() => {
		if (viewRef.current && initialContent !== contentRef.current) {
			const view = viewRef.current;
			const currentContent = view.state.doc.toString();

			if (currentContent !== initialContent) {
				view.dispatch({
					changes: {
						from: 0,
						to: currentContent.length,
						insert: initialContent,
					},
				});
				contentRef.current = initialContent;
			}
		}
	}, [initialContent]);

	return (
		<div className="relative h-full w-full">
			{/* Status indicator */}
			<div className="absolute top-3 right-3 z-10">
				<StatusIndicator status={saveStatus} />
			</div>

			{/* Editor container */}
			<div
				className="h-full w-full overflow-hidden bg-zinc-950"
				ref={editorRef}
			/>
		</div>
	);
}

function StatusIndicator({ status }: { status: SaveStatus }) {
	const statusConfig = {
		idle: { text: "", className: "opacity-0" },
		saving: {
			text: "Salvando...",
			className: "text-amber-500 animate-pulse",
		},
		saved: { text: "Salvo", className: "text-emerald-500" },
		error: { text: "Erro ao salvar", className: "text-red-500" },
	};

	const config = statusConfig[status];

	return (
		<span
			className={`font-medium text-xs transition-opacity duration-300 ${config.className}`}
		>
			{config.text}
		</span>
	);
}
