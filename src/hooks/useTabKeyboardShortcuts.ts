"use client";

import { useEffect } from "react";

interface UseTabKeyboardShortcutsOptions {
	activeTabId: string | null;
	onCloseTab: (id: string) => void;
	onNextTab: () => void;
	onPreviousTab: () => void;
}

export function useTabKeyboardShortcuts({
	activeTabId,
	onCloseTab,
	onNextTab,
	onPreviousTab,
}: UseTabKeyboardShortcutsOptions) {
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Ctrl+W: Fechar aba atual
			if (e.ctrlKey && e.key === "w") {
				e.preventDefault();
				if (activeTabId) {
					onCloseTab(activeTabId);
				}
				return;
			}

			// Ctrl+Tab: Próxima aba
			if (e.ctrlKey && e.key === "Tab" && !e.shiftKey) {
				e.preventDefault();
				onNextTab();
				return;
			}

			// Ctrl+Shift+Tab: Aba anterior
			if (e.ctrlKey && e.key === "Tab" && e.shiftKey) {
				e.preventDefault();
				onPreviousTab();
				return;
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [activeTabId, onCloseTab, onNextTab, onPreviousTab]);
}
