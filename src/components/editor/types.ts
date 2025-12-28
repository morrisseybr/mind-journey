export type EditorMode = "source" | "hybrid";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface EditorBaseProps {
	content: string;
	onContentChange?: (content: string) => void;
	onSave?: (content: string) => Promise<void>;
	saveStatus?: SaveStatus;
	debounceMs?: number;
}

export interface SourceEditorProps extends EditorBaseProps {
	readOnly?: boolean;
}


export interface HybridEditorProps extends EditorBaseProps {}

export interface EditorWrapperProps extends EditorBaseProps {
	initialMode?: EditorMode;
}

