"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface CreateDocumentDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: (title: string) => void;
	isLoading?: boolean;
}

export function CreateDocumentDialog({
	open,
	onOpenChange,
	onConfirm,
	isLoading = false,
}: CreateDocumentDialogProps) {
	const [title, setTitle] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (title.trim()) {
			onConfirm(title.trim());
			setTitle("");
		}
	};

	const handleOpenChange = (open: boolean) => {
		if (!open) {
			setTitle("");
		}
		onOpenChange(open);
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={open}>
			<DialogContent className="border-white/10 bg-zinc-900/95 text-zinc-100 backdrop-blur-xl">
				<form onSubmit={handleSubmit}>
					<DialogHeader>
						<DialogTitle className="font-semibold text-lg">
							Novo Documento
						</DialogTitle>
						<DialogDescription className="text-zinc-400">
							Escolha um título para seu novo documento Markdown.
						</DialogDescription>
					</DialogHeader>

					<div className="py-6">
						<Input
							autoFocus
							className="border-zinc-700 bg-zinc-800/50 text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-cyan-500/20"
							disabled={isLoading}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="Título do documento"
							value={title}
						/>
					</div>

					<DialogFooter>
						<Button
							className="text-zinc-400 hover:bg-white/5 hover:text-zinc-300"
							disabled={isLoading}
							onClick={() => handleOpenChange(false)}
							type="button"
							variant="ghost"
						>
							Cancelar
						</Button>
						<Button
							className="border border-white/10 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_-5px_rgba(139,92,246,0.5)] hover:from-violet-500 hover:to-fuchsia-500"
							disabled={!title.trim() || isLoading}
							type="submit"
						>
							{isLoading ? "Criando..." : "Criar Documento"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
