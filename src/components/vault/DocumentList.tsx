"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DocumentItem } from "./DocumentItem";

interface Document {
	id: string;
	title: string;
	updatedAt: Date;
}

interface DocumentListProps {
	documents: Document[];
	activeDocumentId: string | null;
	onSelectDocument: (id: string) => void;
	onDeleteDocument: (id: string) => void;
	onCreateDocument: () => void;
	isLoading?: boolean;
}

export function DocumentList({
	documents,
	activeDocumentId,
	onSelectDocument,
	onDeleteDocument,
	onCreateDocument,
	isLoading = false,
}: DocumentListProps) {
	return (
		<div className="flex h-full flex-col border-white/5 border-r bg-zinc-900/40 backdrop-blur-md">
			{/* Header */}
			<div className="flex items-center justify-between border-white/5 border-b px-4 py-3">
				<h2 className="font-semibold text-sm text-zinc-300 uppercase tracking-wide">
					Documentos
				</h2>
				<Button
					className="h-7 w-7 text-zinc-400 hover:bg-cyan-500/10 hover:text-cyan-400"
					onClick={onCreateDocument}
					size="icon"
					title="Novo documento"
					variant="ghost"
				>
					<Plus className="h-4 w-4" strokeWidth={1.5} />
				</Button>
			</div>

			{/* Document list */}
			<ScrollArea className="flex-1">
				<div className="space-y-1 p-2">
					{isLoading ? (
						<LoadingSkeleton />
					) : documents.length === 0 ? (
						<EmptyState onCreateDocument={onCreateDocument} />
					) : (
						documents.map((doc) => (
							<DocumentItem
								id={doc.id}
								isActive={doc.id === activeDocumentId}
								key={doc.id}
								onDelete={() => onDeleteDocument(doc.id)}
								onSelect={() => onSelectDocument(doc.id)}
								title={doc.title}
								updatedAt={doc.updatedAt}
							/>
						))
					)}
				</div>
			</ScrollArea>
		</div>
	);
}

function LoadingSkeleton() {
	return (
		<div className="space-y-2 p-2">
			{[1, 2, 3].map((i) => (
				<div className="h-14 animate-pulse rounded-lg bg-zinc-800/50" key={i} />
			))}
		</div>
	);
}

function EmptyState({ onCreateDocument }: { onCreateDocument: () => void }) {
	return (
		<div className="flex flex-col items-center justify-center px-4 py-12 text-center">
			<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800/50">
				<Plus className="h-6 w-6 text-zinc-600" strokeWidth={1.5} />
			</div>
			<p className="mb-3 text-sm text-zinc-500">Nenhum documento ainda</p>
			<Button
				className="text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300"
				onClick={onCreateDocument}
				size="sm"
				variant="ghost"
			>
				Criar primeiro documento
			</Button>
		</div>
	);
}
