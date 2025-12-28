"use client";

import { EditorModeHeader } from "./EditorModeHeader";
import { HybridEditor } from "./HybridEditor";
import { SourceEditor } from "./SourceEditor";
import type { EditorWrapperProps } from "./types";
import { useEditorMode } from "./useEditorMode";

export function EditorWrapper({
	content,
	onContentChange,
	onSave,
	saveStatus = "idle",
	debounceMs = 1000,
	initialMode = "source",
}: EditorWrapperProps) {
	const { mode, setMode } = useEditorMode({ initialMode });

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
						content={content}
						debounceMs={debounceMs}
						onContentChange={onContentChange}
						onSave={onSave}
					/>
				)}

				{mode === "hybrid" && (
					<HybridEditor
						content={content}
						debounceMs={debounceMs}
						onContentChange={onContentChange}
						onSave={onSave}
					/>
				)}
			</div>
		</div>
	);
}

