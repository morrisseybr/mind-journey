"use client";

import { FileText, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentItemProps {
	id: string;
	title: string;
	updatedAt: Date;
	isActive: boolean;
	onSelect: () => void;
	onDelete: () => void;
}

export function DocumentItem({
	title,
	updatedAt,
	isActive,
	onSelect,
	onDelete,
}: DocumentItemProps) {
	const formattedDate = new Intl.DateTimeFormat("pt-BR", {
		day: "2-digit",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
	}).format(updatedAt);

	return (
		<div
			className={cn(
				"group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200",
				"text-left hover:bg-white/5",
				"focus:outline-none focus:ring-1 focus:ring-cyan-500/50",
				isActive && [
					"bg-gradient-to-r from-cyan-500/10 to-transparent",
					"border-cyan-500 border-l-2",
				],
			)}
			onClick={onSelect}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					onSelect();
				}
			}}
			role="button"
			tabIndex={0}
		>
			<FileText
				className={cn(
					"h-4 w-4 shrink-0 transition-colors",
					isActive
						? "text-cyan-400"
						: "text-zinc-500 group-hover:text-zinc-400",
				)}
				strokeWidth={1.5}
			/>

			<div className="min-w-0 flex-1">
				<p
					className={cn(
						"truncate font-medium text-sm transition-colors",
						isActive
							? "text-zinc-100"
							: "text-zinc-400 group-hover:text-zinc-300",
					)}
				>
					{title}
				</p>
				<p className="truncate text-xs text-zinc-600">{formattedDate}</p>
			</div>

			<button
				className={cn(
					"rounded-md p-1.5 opacity-0 transition-all group-hover:opacity-100",
					"hover:bg-red-500/10 hover:text-red-400",
					"text-zinc-600",
				)}
				onClick={(e) => {
					e.stopPropagation();
					onDelete();
				}}
				title="Excluir documento"
				type="button"
			>
				<Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
			</button>
		</div>
	);
}
