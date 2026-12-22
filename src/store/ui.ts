import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const UI_STORE_VERSION = 1;

interface UiStore {
	isSidebarCollapsed: boolean;
	actions: {
		toggleSidebar: () => void;
	};
}

export const useUiStore = create<UiStore>()(
	persist(
		(set) => ({
			isSidebarCollapsed: false,
			actions: {
				toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }))
			}
		}),
		{
			name: "ui",
			version: UI_STORE_VERSION,
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ isSidebarCollapsed: state.isSidebarCollapsed }),
			// Server localStorage'ni bilmaydi: avtomatik hydrate → server/client HTML farqi (hydration error).
			// Rehydrate providers.tsx dagi useEffect'da.
			skipHydration: true
		}
	)
);

// Butun state'ni emas, kerakli bo'lakni tanlash — ortiqcha re-render yo'q
export const useIsSidebarCollapsed = () => useUiStore((state) => state.isSidebarCollapsed);
export const useUiActions = () => useUiStore((state) => state.actions);
