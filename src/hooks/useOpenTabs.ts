"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mind-journey:open-tabs";

interface TabState {
	openTabs: string[];
}

function loadTabsFromStorage(): string[] {
	if (typeof window === "undefined") return [];
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored) {
			const parsed = JSON.parse(stored) as TabState;
			return parsed.openTabs ?? [];
		}
	} catch {
		// Ignore parsing errors
	}
	return [];
}

function saveTabsToStorage(openTabs: string[]): void {
	if (typeof window === "undefined") return;
	const state: TabState = { openTabs };
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useOpenTabs() {
	const router = useRouter();
	const searchParams = useSearchParams();

	// Estado das abas abertas (persistido em localStorage)
	const [openTabs, setOpenTabs] = useState<string[]>([]);
	const [isInitialized, setIsInitialized] = useState(false);

	// Aba ativa vem da URL
	const activeTabId = searchParams.get("doc");

	// Carregar tabs do localStorage na inicialização
	useEffect(() => {
		const storedTabs = loadTabsFromStorage();
		setOpenTabs(storedTabs);
		setIsInitialized(true);
	}, []);

	// Persistir tabs no localStorage quando mudar
	useEffect(() => {
		if (isInitialized) {
			saveTabsToStorage(openTabs);
		}
	}, [openTabs, isInitialized]);

	// Atualizar URL sem causar navegação completa
	const updateUrl = useCallback(
		(docId: string | null) => {
			const params = new URLSearchParams(searchParams.toString());
			if (docId) {
				params.set("doc", docId);
			} else {
				params.delete("doc");
			}
			const newUrl = params.toString() ? `?${params.toString()}` : "";
			router.replace(`/vault${newUrl}`, { scroll: false });
		},
		[router, searchParams],
	);

	// Abrir uma aba (adiciona se não existir, foca se já existir)
	const openTab = useCallback(
		(docId: string) => {
			setOpenTabs((prev) => {
				if (!prev.includes(docId)) {
					return [...prev, docId];
				}
				return prev;
			});
			updateUrl(docId);
		},
		[updateUrl],
	);

	// Fechar uma aba
	const closeTab = useCallback(
		(docId: string) => {
			setOpenTabs((prev) => {
				const newTabs = prev.filter((id) => id !== docId);

				// Se fechou a aba ativa, focar na aba anterior ou próxima
				if (activeTabId === docId) {
					const closedIndex = prev.indexOf(docId);
					let nextActiveId: string | null = null;

					if (newTabs.length > 0) {
						// Tenta focar na aba à esquerda, ou na primeira se não houver
						nextActiveId =
							newTabs[Math.min(closedIndex, newTabs.length - 1)] ?? null;
					}

					// Atualiza URL de forma assíncrona para evitar problemas de estado
					setTimeout(() => updateUrl(nextActiveId), 0);
				}

				return newTabs;
			});
		},
		[activeTabId, updateUrl],
	);

	// Definir aba ativa
	const setActiveTab = useCallback(
		(docId: string | null) => {
			if (docId && !openTabs.includes(docId)) {
				// Se a aba não está aberta, abre ela
				openTab(docId);
			} else {
				updateUrl(docId);
			}
		},
		[openTabs, openTab, updateUrl],
	);

	// Reordenar abas via drag-and-drop
	const reorderTabs = useCallback((fromIndex: number, toIndex: number) => {
		setOpenTabs((prev) => {
			const newTabs = [...prev];
			const [movedTab] = newTabs.splice(fromIndex, 1);
			if (movedTab) {
				newTabs.splice(toIndex, 0, movedTab);
			}
			return newTabs;
		});
	}, []);

	// Navegar para próxima aba
	const nextTab = useCallback(() => {
		if (openTabs.length === 0) return;
		const currentIndex = activeTabId ? openTabs.indexOf(activeTabId) : -1;
		const nextIndex = (currentIndex + 1) % openTabs.length;
		const nextId = openTabs[nextIndex];
		if (nextId) {
			updateUrl(nextId);
		}
	}, [openTabs, activeTabId, updateUrl]);

	// Navegar para aba anterior
	const previousTab = useCallback(() => {
		if (openTabs.length === 0) return;
		const currentIndex = activeTabId ? openTabs.indexOf(activeTabId) : 0;
		const prevIndex = (currentIndex - 1 + openTabs.length) % openTabs.length;
		const prevId = openTabs[prevIndex];
		if (prevId) {
			updateUrl(prevId);
		}
	}, [openTabs, activeTabId, updateUrl]);

	// Limpar abas que não existem mais (documentos deletados)
	const removeDeletedTabs = useCallback((existingDocIds: string[]) => {
		setOpenTabs((prev) =>
			prev.filter((tabId) => existingDocIds.includes(tabId)),
		);
	}, []);

	return {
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
	};
}
