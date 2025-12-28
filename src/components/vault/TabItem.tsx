"use client";

import { X } from "lucide-react";
import type { DragEvent, KeyboardEvent, MouseEvent } from "react";
import { cn } from "@/lib/utils";

type DropPosition = "before" | "after" | null;

interface TabItemProps {
	id: string;
	title: string;
	isActive: boolean;
	onSelect: () => void;
	onClose: () => void;
	onDragStart: (e: DragEvent<HTMLDivElement>) => void;
	onDragOver: (e: DragEvent<HTMLDivElement>) => void;
	onDrop: (e: DragEvent<HTMLDivElement>) => void;
	onDragEnd: () => void;
	onDragLeave: () => void;
	dropPosition?: DropPosition;
}

export function TabItem({
	id,
	title,
	isActive,
	onSelect,
	onClose,
	onDragStart,
	onDragOver,
	onDrop,
	onDragEnd,
	onDragLeave,
	dropPosition = null,
}: TabItemProps) {
	const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
		e.stopPropagation();
		onClose();
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			onSelect();
		}
	};

	return (
		<div
			aria-selected={isActive}
			className={cn(
				"group relative flex h-9 min-w-0 max-w-[180px] shrink-0 cursor-pointer select-none items-center gap-2 border-white/5 border-r px-3 transition-colors",
				isActive
					? "border-t-2 border-t-cyan-500 bg-gradient-to-b from-cyan-500/10 to-transparent text-zinc-100"
					: "border-t-2 border-t-transparent bg-zinc-900/20 text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-200",
			)}
			data-tab-id={id}
			draggable
			onClick={onSelect}
			onDragEnd={onDragEnd}
			onDragLeave={onDragLeave}
			onDragOver={onDragOver}
			onDragStart={onDragStart}
			onDrop={onDrop}
			onKeyDown={handleKeyDown}
			role="tab"
			tabIndex={0}
		>
			{/* Indicador de drop - barra à esquerda */}
			{dropPosition === "before" && (
				<div className="pointer-events-none absolute top-0 bottom-0 left-0 w-0.5 bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
			)}

			{/* Indicador de drop - barra à direita */}
			{dropPosition === "after" && (
				<div className="pointer-events-none absolute top-0 right-0 bottom-0 w-0.5 bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
			)}

			{/* Título truncado */}
			<span className="min-w-0 flex-1 truncate text-sm">{title}</span>

			{/* Botão fechar */}
			<button
				className={cn(
					"flex h-5 w-5 shrink-0 items-center justify-center rounded-sm transition-colors",
					isActive
						? "text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
						: "text-zinc-500 opacity-0 hover:bg-white/10 hover:text-zinc-300 group-hover:opacity-100",
				)}
				onClick={handleClose}
				title="Fechar aba"
				type="button"
			>
				<X className="h-3.5 w-3.5" strokeWidth={1.5} />
			</button>
		</div>
	);
}
