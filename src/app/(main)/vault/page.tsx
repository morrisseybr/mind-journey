"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { EditorWrapper, type SaveStatus } from "@/components/editor";
import { CreateDocumentDialog } from "@/components/vault/CreateDocumentDialog";
import { DeleteDocumentDialog } from "@/components/vault/DeleteDocumentDialog";
import { DocumentList } from "@/components/vault/DocumentList";
import { TabBar } from "@/components/vault/TabBar";
import { useOpenTabs } from "@/hooks/useOpenTabs";
import { useTabKeyboardShortcuts } from "@/hooks/useTabKeyboardShortcuts";
import { api } from "@/trpc/react";

export default function VaultPage() {
	return (
		<Suspense fallback={<VaultSkeleton />}>
			<VaultContent />
		</Suspense>
	);
}

function VaultContent() {
	const {
		openTabs,
		activeTabId,
		isInitialized,
		openTab,
		closeTab,
		setActiveTab,
		reorderTabs,
		nextTab,
		previousTab,
		removeDeletedTabs,
	} = useOpenTabs();

	// Atalhos de teclado para navegação de abas
	useTabKeyboardShortcuts({
		activeTabId,
		onCloseTab: closeTab,
		onNextTab: nextTab,
		onPreviousTab: previousTab,
	});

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
		{ id: activeTabId ?? "" },
		{ enabled: !!activeTabId },
	);

	// Limpar abas de documentos que foram deletados
	useEffect(() => {
		if (documentsQuery.data && isInitialized) {
			const existingIds = documentsQuery.data.map((doc) => doc.id);
			removeDeletedTabs(existingIds);
		}
	}, [documentsQuery.data, isInitialized, removeDeletedTabs]);

	// Mutations
	const createMutation = api.document.create.useMutation({
		onSuccess: (newDoc) => {
			documentsQuery.refetch();
			openTab(newDoc.id);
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
			documentsQuery.refetch();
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
			if (deleteDialogState.documentId) {
				closeTab(deleteDialogState.documentId);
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
	const handleSelectDocument = useCallback(
		(id: string) => {
			openTab(id);
			setSaveStatus("idle");
		},
		[openTab],
	);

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
			if (!activeTabId) return;
			setSaveStatus("saving");
			updateMutation.mutate({ id: activeTabId, content });
		},
		[activeTabId, updateMutation],
	);

	// Transform documents for DocumentList
	const documents = (documentsQuery.data ?? []).map((doc) => ({
		id: doc.id,
		title: doc.title,
		updatedAt: new Date(doc.updatedAt),
	}));

	// Criar lista de tabs com títulos
	const tabsWithTitles = openTabs.map((tabId) => {
		const doc = documentsQuery.data?.find((d) => d.id === tabId);
		return {
			id: tabId,
			title: doc?.title ?? "Carregando...",
		};
	});

	return (
		<div className="flex h-screen bg-zinc-950">
			{/* Sidebar - Document List */}
			<aside className="w-64 shrink-0">
				<DocumentList
					activeDocumentId={activeTabId}
					documents={documents}
					isLoading={documentsQuery.isLoading}
					onCreateDocument={() => setIsCreateDialogOpen(true)}
					onDeleteDocument={handleDeleteDocument}
					onSelectDocument={handleSelectDocument}
				/>
			</aside>

			{/* Main Editor Area */}
			<main className="flex flex-1 flex-col overflow-hidden">
				{/* Tab Bar */}
				<TabBar
					activeTabId={activeTabId}
					onCloseTab={closeTab}
					onReorderTabs={reorderTabs}
					onSelectTab={setActiveTab}
					tabs={tabsWithTitles}
				/>

				{/* Editor */}
				<div className="flex-1 overflow-hidden">
					{activeTabId ? (
						activeDocumentQuery.isLoading ? (
							<EditorSkeleton />
						) : activeDocumentQuery.data ? (
							<EditorWrapper
								content={activeDocumentQuery.data.content}
								key={activeTabId}
								onSave={handleSaveDocument}
								saveStatus={saveStatus}
							/>
						) : (
							<EditorPlaceholder message="Documento não encontrado" />
						)
					) : openTabs.length > 0 ? (
						<EditorPlaceholder message="Selecione uma aba para continuar editando" />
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

function VaultSkeleton() {
	return (
		<div className="flex h-screen bg-zinc-950">
			<aside className="w-64 shrink-0 border-white/5 border-r bg-zinc-900/40" />
			<main className="flex flex-1 items-center justify-center">
				<div className="animate-pulse text-zinc-600">Carregando...</div>
			</main>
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
