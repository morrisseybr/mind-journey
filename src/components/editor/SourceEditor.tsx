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
import type { SourceEditorProps } from "./types";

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

export function SourceEditor({
	content,
	onContentChange,
	onSave,
	debounceMs = 1000,
	readOnly = false,
}: SourceEditorProps) {
	const editorRef = useRef<HTMLDivElement>(null);
	const viewRef = useRef<EditorView | null>(null);
	const contentRef = useRef(content);
	const initialContentRef = useRef(content);

	// Refs para callbacks para evitar recriação do editor
	const onContentChangeRef = useRef(onContentChange);
	const onSaveRef = useRef(onSave);
	const debounceRef = useRef(debounceMs);

	// Atualiza as refs quando os callbacks mudam
	useEffect(() => {
		onContentChangeRef.current = onContentChange;
	}, [onContentChange]);

	useEffect(() => {
		onSaveRef.current = onSave;
	}, [onSave]);

	useEffect(() => {
		debounceRef.current = debounceMs;
	}, [debounceMs]);

	// Debounce para autosave - usando ref para evitar stale closures
	const debouncedSave = useDebouncedCallback(async (newContent: string) => {
		if (onSaveRef.current) {
			await onSaveRef.current(newContent);
		}
	}, debounceMs);

	const debouncedSaveRef = useRef(debouncedSave);
	useEffect(() => {
		debouncedSaveRef.current = debouncedSave;
	}, [debouncedSave]);

	// Inicialização do CodeMirror - apenas uma vez
	useEffect(() => {
		if (!editorRef.current) return;

		const updateListener = EditorView.updateListener.of((update) => {
			if (update.docChanged) {
				const newContent = update.state.doc.toString();
				contentRef.current = newContent;
				onContentChangeRef.current?.(newContent);
				debouncedSaveRef.current(newContent);
			}
		});

		const state = EditorState.create({
			doc: initialContentRef.current,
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
		// Dependências mínimas - apenas recria se readOnly mudar
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [readOnly]);

	// Atualiza o conteúdo quando content muda externamente (ex: ao trocar de documento ou sincronizar entre modos)
	useEffect(() => {
		if (viewRef.current && content !== contentRef.current) {
			const view = viewRef.current;
			const currentContent = view.state.doc.toString();

			if (currentContent !== content) {
				view.dispatch({
					changes: {
						from: 0,
						to: currentContent.length,
						insert: content,
					},
				});
				contentRef.current = content;
			}
		}
	}, [content]);

	return (
		<div
			className="h-full w-full overflow-hidden bg-zinc-950"
			ref={editorRef}
		/>
	);
}
