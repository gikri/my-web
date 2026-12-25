import { create } from 'zustand';

interface PortalStore {
  activePortalId: string | null;
  projectPage: number;
  activeProject: number | null;
  setProjectPage: (projectPage: number) => void;
  selectProject: (activeProject: number | null) => void;
  setActivePortal: (activePortalId: string | null) => void;
}

export const usePortalStore = create<PortalStore>((set) => ({
  activePortalId: null,
  projectPage: 0,
  activeProject: null,
  setActivePortal: activePortalId => set({ activePortalId, projectPage: 0, activeProject: null }),
  setProjectPage: projectPage => set({ projectPage, activeProject: null }),
  selectProject: activeProject => set({ activeProject }),
}))
