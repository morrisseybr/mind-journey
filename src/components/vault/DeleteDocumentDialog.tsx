"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

interface DeleteDocumentDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
	documentTitle: string;
	isLoading?: boolean;
}

export function DeleteDocumentDialog({
	open,
	onOpenChange,
	onConfirm,
	documentTitle,
	isLoading = false,
}: DeleteDocumentDialogProps) {
	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent className="border-white/10 bg-zinc-900/95 text-zinc-100 backdrop-blur-xl">
				<DialogHeader>
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10">
							<AlertTriangle
								className="h-5 w-5 text-red-400"
								strokeWidth={1.5}
							/>
						</div>
						<DialogTitle className="font-semibold text-lg">
							Excluir Documento
						</DialogTitle>
					</div>
					<DialogDescription className="pt-2 text-zinc-400">
						Tem certeza que deseja excluir{" "}
						<span className="font-medium text-zinc-300">"{documentTitle}"</span>
						? Esta ação não pode ser desfeita.
					</DialogDescription>
				</DialogHeader>

				<DialogFooter className="pt-4">
					<Button
						className="text-zinc-400 hover:bg-white/5 hover:text-zinc-300"
						disabled={isLoading}
						onClick={() => onOpenChange(false)}
						type="button"
						variant="ghost"
					>
						Cancelar
					</Button>
					<Button
						className="bg-red-600 text-white hover:bg-red-500"
						disabled={isLoading}
						onClick={onConfirm}
						type="button"
					>
						{isLoading ? "Excluindo..." : "Excluir"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
