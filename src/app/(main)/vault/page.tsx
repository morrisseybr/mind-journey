"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
	MarkdownEditor,
	type SaveStatus,
} from "@/components/editor/MarkdownEditor";
import { CreateDocumentDialog } from "@/components/vault/CreateDocumentDialog";
import { DeleteDocumentDialog } from "@/components/vault/DeleteDocumentDialog";
import { DocumentList } from "@/components/vault/DocumentList";
import { api } from "@/trpc/react";

export default function VaultPage() {
	const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
	const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [deleteDialogState, setDeleteDialogState] = useState<{
		open: boolean;
		documentId: string | null;
		documentTitle: string;
	}>({
		open: false,
		documentId: null,
		documentTitle: "",
	});

	// Queries
	const documentsQuery = api.document.list.useQuery();
	const activeDocumentQuery = api.document.getById.useQuery(
		{ id: activeDocumentId ?? "" },
		{ enabled: !!activeDocumentId },
	);

	// Mutations
	const createMutation = api.document.create.useMutation({
		onSuccess: (newDoc) => {
			documentsQuery.refetch();
			setActiveDocumentId(newDoc.id);
			setIsCreateDialogOpen(false);
			toast.success("Documento criado com sucesso!");
		},
		onError: () => {
			toast.error("Erro ao criar documento");
		},
	});

	const updateMutation = api.document.update.useMutation({
		onSuccess: () => {
			setSaveStatus("saved");
			// Atualiza a lista para mostrar a data de atualização correta
			documentsQuery.refetch();
			// Remove o status "saved" após 2 segundos
			setTimeout(() => setSaveStatus("idle"), 2000);
		},
		onError: () => {
			setSaveStatus("error");
			toast.error("Erro ao salvar documento");
		},
	});

	const deleteMutation = api.document.delete.useMutation({
		onSuccess: () => {
			documentsQuery.refetch();
			if (deleteDialogState.documentId === activeDocumentId) {
				setActiveDocumentId(null);
			}
			setDeleteDialogState({
				open: false,
				documentId: null,
				documentTitle: "",
			});
			toast.success("Documento excluído");
		},
		onError: () => {
			toast.error("Erro ao excluir documento");
		},
	});

	// Handlers
	const handleSelectDocument = useCallback((id: string) => {
		setActiveDocumentId(id);
		setSaveStatus("idle");
	}, []);

	const handleCreateDocument = useCallback(
		(title: string) => {
			createMutation.mutate({ title });
		},
		[createMutation],
	);

	const handleDeleteDocument = useCallback(
		(id: string) => {
			const doc = documentsQuery.data?.find((d) => d.id === id);
			if (doc) {
				setDeleteDialogState({
					open: true,
					documentId: id,
					documentTitle: doc.title,
				});
			}
		},
		[documentsQuery.data],
	);

	const handleConfirmDelete = useCallback(() => {
		if (deleteDialogState.documentId) {
			deleteMutation.mutate({ id: deleteDialogState.documentId });
		}
	}, [deleteDialogState.documentId, deleteMutation]);

	const handleSaveDocument = useCallback(
		async (content: string) => {
			if (!activeDocumentId) return;
			setSaveStatus("saving");
			updateMutation.mutate({ id: activeDocumentId, content });
		},
		[activeDocumentId, updateMutation],
	);

	// Transform documents for DocumentList
	const documents = (documentsQuery.data ?? []).map((doc) => ({
		id: doc.id,
		title: doc.title,
		updatedAt: new Date(doc.updatedAt),
	}));

	return (
		<div className="flex h-screen bg-zinc-950">
			{/* Sidebar - Document List */}
			<aside className="w-64 shrink-0">
				<DocumentList
					activeDocumentId={activeDocumentId}
					documents={documents}
					isLoading={documentsQuery.isLoading}
					onCreateDocument={() => setIsCreateDialogOpen(true)}
					onDeleteDocument={handleDeleteDocument}
					onSelectDocument={handleSelectDocument}
				/>
			</aside>

			{/* Main Editor Area */}
			<main className="flex flex-1 flex-col overflow-hidden">
				{/* Editor Header */}
				{activeDocumentQuery.data && (
					<header className="flex items-center border-white/5 border-b bg-zinc-900/20 px-6 py-3">
						<h1 className="font-medium text-lg text-zinc-200">
							{activeDocumentQuery.data.title}
						</h1>
					</header>
				)}

				{/* Editor */}
				<div className="flex-1 overflow-hidden">
					{activeDocumentId ? (
						activeDocumentQuery.isLoading ? (
							<EditorSkeleton />
						) : activeDocumentQuery.data ? (
							<MarkdownEditor
								initialContent={activeDocumentQuery.data.content}
								key={activeDocumentId}
								onSave={handleSaveDocument}
								saveStatus={saveStatus}
							/>
						) : (
							<EditorPlaceholder message="Documento não encontrado" />
						)
					) : (
						<EditorPlaceholder message="Selecione um documento para começar a editar" />
					)}
				</div>
			</main>

			{/* Dialogs */}
			<CreateDocumentDialog
				isLoading={createMutation.isPending}
				onConfirm={handleCreateDocument}
				onOpenChange={setIsCreateDialogOpen}
				open={isCreateDialogOpen}
			/>

			<DeleteDocumentDialog
				documentTitle={deleteDialogState.documentTitle}
				isLoading={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
				onOpenChange={(open) =>
					setDeleteDialogState((prev) => ({ ...prev, open }))
				}
				open={deleteDialogState.open}
			/>
		</div>
	);
}

function EditorSkeleton() {
	return (
		<div className="flex h-full w-full items-center justify-center bg-zinc-950">
			<div className="animate-pulse text-zinc-600">Carregando...</div>
		</div>
	);
}

function EditorPlaceholder({ message }: { message: string }) {
	return (
		<div className="flex h-full w-full flex-col items-center justify-center bg-zinc-950">
			<div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900/50">
				<svg
					className="h-8 w-8 text-zinc-700"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<title>Document icon</title>
					<path
						d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={1.5}
					/>
				</svg>
			</div>
			<p className="text-sm text-zinc-500">{message}</p>
		</div>
	);
}
