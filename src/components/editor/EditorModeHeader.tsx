"use client";

import { Code, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorMode, SaveStatus } from "./types";

interface EditorModeHeaderProps {
	mode: EditorMode;
	onModeChange: (mode: EditorMode) => void;
	saveStatus?: SaveStatus;
}

const modeConfig = {
	source: {
		icon: Code,
		label: "Edit",
		shortcut: "Ctrl+E",
	},
	hybrid: {
		icon: Eye,
		label: "View",
		shortcut: "Ctrl+V",
	},
} as const;

export function EditorModeHeader({
	mode,
	onModeChange,
	saveStatus = "idle",
}: EditorModeHeaderProps) {
	return (
		<div className="flex items-center justify-between border-white/5 border-b bg-zinc-900/30 px-2 py-1.5">
			<div className="flex items-center gap-1">
				{(Object.keys(modeConfig) as EditorMode[]).map((modeKey) => {
					const config = modeConfig[modeKey];
					const Icon = config.icon;
					const isActive = mode === modeKey;

					return (
						<button
							key={modeKey}
							className={cn(
								"group relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-xs transition-all",
								isActive
									? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
									: "text-zinc-500 hover:bg-white/5 hover:text-zinc-300",
							)}
							onClick={() => onModeChange(modeKey)}
							title={`${config.label} (${config.shortcut})`}
							type="button"
						>
							<Icon className="size-3.5" strokeWidth={1.5} />
							<span>{config.label}</span>

							{/* Indicador ativo */}
							{isActive && (
								<span className="absolute inset-x-0 -bottom-1.5 h-0.5 bg-gradient-to-r from-cyan-500 to-cyan-400" />
							)}

							{/* Tooltip com shortcut */}
							<span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-zinc-800 px-2 py-1 text-[10px] text-zinc-400 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
								{config.shortcut}
							</span>
						</button>
					);
				})}
			</div>

			{/* Status indicator */}
			<StatusIndicator status={saveStatus} />
		</div>
	);
}

function StatusIndicator({ status }: { status: SaveStatus }) {
	const statusConfig = {
		idle: { text: "", className: "opacity-0" },
		saving: {
			text: "Salvando...",
			className: "text-amber-500 animate-pulse",
		},
		saved: { text: "Salvo", className: "text-emerald-500" },
		error: { text: "Erro ao salvar", className: "text-red-500" },
	};

	const config = statusConfig[status];

	return (
		<span
			className={cn(
				"font-medium text-xs transition-opacity duration-300",
				config.className,
			)}
		>
			{config.text}
		</span>
	);
}

