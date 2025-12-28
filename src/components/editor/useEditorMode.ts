"use client";

import { useCallback, useEffect, useState } from "react";
import type { EditorMode } from "./types";

interface UseEditorModeOptions {
	initialMode?: EditorMode;
}

interface UseEditorModeReturn {
	mode: EditorMode;
	setMode: (mode: EditorMode) => void;
}

export function useEditorMode({
	initialMode = "source",
}: UseEditorModeOptions = {}): UseEditorModeReturn {
	const [mode, setMode] = useState<EditorMode>(initialMode);

	const handleKeyDown = useCallback((e: KeyboardEvent) => {
		// Ignorar se estiver em um input ou textarea
		const target = e.target as HTMLElement;
		if (
			target.tagName === "INPUT" ||
			target.tagName === "TEXTAREA" ||
			target.isContentEditable
		) {
			return;
		}

		if (e.ctrlKey || e.metaKey) {
			switch (e.key.toLowerCase()) {
				case "e":
					e.preventDefault();
					setMode("source");
					break;
				case "v":
					// Evitar conflito com paste apenas quando não há seleção de texto
					if (!window.getSelection()?.toString()) {
						e.preventDefault();
						setMode("hybrid");
					}
					break;
			}
		}
	}, []);

	useEffect(() => {
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [handleKeyDown]);

	return { mode, setMode };
}

