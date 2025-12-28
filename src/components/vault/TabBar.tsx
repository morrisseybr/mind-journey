"use client";

import { type DragEvent, useCallback, useState } from "react";
import { TabItem } from "./TabItem";

interface Tab {
	id: string;
	title: string;
}

interface TabBarProps {
	tabs: Tab[];
	activeTabId: string | null;
	onSelectTab: (id: string) => void;
	onCloseTab: (id: string) => void;
	onReorderTabs: (fromIndex: number, toIndex: number) => void;
}

// Usamos "slots" para representar posições ENTRE abas:
// Slot 0: antes da aba 0
// Slot 1: entre aba 0 e aba 1
// Slot 2: entre aba 1 e aba 2
// ...
// Slot N: após a última aba (N = tabs.length)

export function TabBar({
	tabs,
	activeTabId,
	onSelectTab,
	onCloseTab,
	onReorderTabs,
}: TabBarProps) {
	const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
	// dropSlot representa a posição ENTRE abas onde o item será inserido
	const [dropSlot, setDropSlot] = useState<number | null>(null);

	const handleDragStart = useCallback(
		(index: number) => (e: DragEvent<HTMLDivElement>) => {
			setDraggedIndex(index);
			e.dataTransfer.effectAllowed = "move";
			e.dataTransfer.setData("text/plain", index.toString());
		},
		[],
	);

	// Calcula o slot baseado na posição do mouse sobre uma aba
	const calculateSlot = useCallback(
		(tabIndex: number, mouseX: number, tabRect: DOMRect): number | null => {
			if (draggedIndex === null) return null;

			const midpoint = tabRect.left + tabRect.width / 2;
			const isLeftHalf = mouseX < midpoint;

			// Se está na metade esquerda, o slot é ANTES desta aba (slot = tabIndex)
			// Se está na metade direita, o slot é DEPOIS desta aba (slot = tabIndex + 1)
			let slot = isLeftHalf ? tabIndex : tabIndex + 1;

			// Para abas adjacentes à aba sendo arrastada, forçamos o lado oposto
			if (tabIndex === draggedIndex - 1) {
				// Aba à esquerda da arrastada: só pode ir para antes dela (slot = tabIndex)
				slot = tabIndex;
			} else if (tabIndex === draggedIndex + 1) {
				// Aba à direita da arrastada: só pode ir para depois dela (slot = tabIndex + 1)
				slot = tabIndex + 1;
			}

			// Não mostra indicador se o slot resultaria na mesma posição
			// A aba arrastada ocupa os slots draggedIndex e draggedIndex + 1
			if (slot === draggedIndex || slot === draggedIndex + 1) {
				return null;
			}

			return slot;
		},
		[draggedIndex],
	);

	const handleDragOver = useCallback(
		(index: number) => (e: DragEvent<HTMLDivElement>) => {
			e.preventDefault();
			e.dataTransfer.dropEffect = "move";

			if (draggedIndex === null || draggedIndex === index) {
				setDropSlot(null);
				return;
			}

			const rect = e.currentTarget.getBoundingClientRect();
			const slot = calculateSlot(index, e.clientX, rect);
			setDropSlot(slot);
		},
		[draggedIndex, calculateSlot],
	);

	const handleDrop = useCallback(
		(_index: number) => (e: DragEvent<HTMLDivElement>) => {
			e.preventDefault();

			if (draggedIndex === null || dropSlot === null) {
				setDraggedIndex(null);
				setDropSlot(null);
				return;
			}

			// Converte slot para índice de destino
			// Se movendo para a direita, precisamos ajustar porque a remoção desloca os índices
			let targetIndex = dropSlot;
			if (dropSlot > draggedIndex) {
				targetIndex = dropSlot - 1;
			}

			if (draggedIndex !== targetIndex) {
				onReorderTabs(draggedIndex, targetIndex);
			}

			setDraggedIndex(null);
			setDropSlot(null);
		},
		[draggedIndex, dropSlot, onReorderTabs],
	);

	const handleEndZoneDrop = useCallback(
		(e: DragEvent<HTMLDivElement>) => {
			e.preventDefault();

			if (draggedIndex === null) {
				setDraggedIndex(null);
				setDropSlot(null);
				return;
			}

			// Move para o final da lista
			const targetIndex = tabs.length - 1;

			if (draggedIndex !== targetIndex) {
				onReorderTabs(draggedIndex, targetIndex);
			}

			setDraggedIndex(null);
			setDropSlot(null);
		},
		[draggedIndex, tabs.length, onReorderTabs],
	);

	const handleEndZoneDragOver = useCallback(
		(e: DragEvent<HTMLDivElement>) => {
			e.preventDefault();
			e.dataTransfer.dropEffect = "move";

			if (draggedIndex !== null && draggedIndex !== tabs.length - 1) {
				// O slot final é tabs.length (após a última aba)
				setDropSlot(tabs.length);
			} else {
				setDropSlot(null);
			}
		},
		[draggedIndex, tabs.length],
	);

	const handleDragEnd = useCallback(() => {
		setDraggedIndex(null);
		setDropSlot(null);
	}, []);

	const handleDragLeave = useCallback(() => {
		// Não limpa imediatamente para evitar flickering ao mover entre elementos
	}, []);

	// Determina a posição do indicador para cada aba
	// dropSlot = índice do slot (posição entre abas)
	// Se dropSlot === tabIndex, mostra barra à ESQUERDA da aba
	// Se dropSlot === tabIndex + 1, mostra barra à DIREITA da aba
	const getDropIndicator = (
		tabIndex: number,
	): "before" | "after" | null => {
		if (dropSlot === null) return null;
		if (dropSlot === tabIndex) return "before";
		if (dropSlot === tabIndex + 1 && tabIndex === tabs.length - 1)
			return "after";
		return null;
	};

	if (tabs.length === 0) {
		return null;
	}

	return (
		<div
			className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800/50 hover:scrollbar-thumb-zinc-700 flex h-9 shrink-0 overflow-hidden border-white/5 border-b bg-zinc-900/40"
			role="tablist"
		>
			{tabs.map((tab, index) => (
				<TabItem
					dropPosition={getDropIndicator(index)}
					id={tab.id}
					isActive={tab.id === activeTabId}
					key={tab.id}
					onClose={() => onCloseTab(tab.id)}
					onDragEnd={handleDragEnd}
					onDragLeave={handleDragLeave}
					onDragOver={handleDragOver(index)}
					onDragStart={handleDragStart(index)}
					onDrop={handleDrop(index)}
					onSelect={() => onSelectTab(tab.id)}
					title={tab.title}
				/>
			))}

			{/* Zona de drop no final da lista para permitir mover abas para o final */}
			{/* Nota: o indicador visual é mostrado na última aba (posição "after"), não aqui */}
			<div
				aria-hidden="true"
				className="min-w-8 flex-1"
				onDragEnd={handleDragEnd}
				onDragLeave={handleDragLeave}
				onDragOver={handleEndZoneDragOver}
				onDrop={handleEndZoneDrop}
			/>
		</div>
	);
}
