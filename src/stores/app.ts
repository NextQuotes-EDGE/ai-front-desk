"use client";

import { create } from "zustand";

interface AppState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  mobileMoreOpen: boolean;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setMobileMoreOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  mobileMoreOpen: false,
  toggleSidebar: () => set((s) => ({ mobileSidebarOpen: !s.mobileSidebarOpen })),
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
  setMobileMoreOpen: (open) => set({ mobileMoreOpen: open }),
}));
