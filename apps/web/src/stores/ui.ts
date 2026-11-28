// Client/UI state with zustand: one small store per concern (here: app chrome).
// Server data lives in TanStack Query, URL state in route search params, form
// state in react-hook-form; never copy those into a store.
import { create } from "zustand";

type UiState = {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
