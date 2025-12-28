"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorModeHeader } from "./EditorModeHeader";
import { HybridEditor } from "./HybridEditor";
import { SourceEditor } from "./SourceEditor";
import type { EditorWrapperProps } from "./types";
import { useEditorMode } from "./useEditorMode";

export function EditorWrapper({
	content: externalContent,
	onContentChange,
	onSave,
	saveStatus = "idle",
	debounceMs = 1000,
	initialMode = "source",
}: EditorWrapperProps) {
	const { mode, setMode } = useEditorMode({ initialMode });

	// Estado local compartilhado entre os modos de edição
	// Isso garante que ao trocar de modo, o conteúdo editado seja preservado
	const [localContent, setLocalContent] = useState(externalContent);
	const externalContentRef = useRef(externalContent);

	// Sincroniza com conteúdo externo apenas quando ele muda de fonte externa
	// (ex: ao trocar de documento ou ao receber atualização do servidor)
	useEffect(() => {
		if (externalContent !== externalContentRef.current) {
			setLocalContent(externalContent);
			externalContentRef.current = externalContent;
		}
	}, [externalContent]);

	// Handler para mudanças de conteúdo - atualiza estado local e propaga para cima
	const handleContentChange = useCallback(
		(newContent: string) => {
			setLocalContent(newContent);
			externalContentRef.current = newContent;
			onContentChange?.(newContent);
		},
		[onContentChange],
	);

	return (
		<div className="flex h-full w-full flex-col bg-zinc-950">
			{/* Mode Header */}
			<EditorModeHeader
				mode={mode}
				onModeChange={setMode}
				saveStatus={saveStatus}
			/>

			{/* Editor Content */}
			<div className="flex-1 overflow-hidden">
				{mode === "source" && (
					<SourceEditor
						content={localContent}
						debounceMs={debounceMs}
						onContentChange={handleContentChange}
						onSave={onSave}
					/>
				)}

				{mode === "hybrid" && (
					<HybridEditor
						content={localContent}
						debounceMs={debounceMs}
						onContentChange={handleContentChange}
						onSave={onSave}
					/>
				)}
			</div>
		</div>
	);
}
