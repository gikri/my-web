import { create, type StateCreator } from "zustand";
import { persist } from "zustand/middleware";

interface Theme {
  type: string;
  color: string;
}

const AvailableThemes: Theme[] = [{
  type: 'light',
  color: '#0690d4'
}, {
  type: 'dark',
  color: '#111'
}];

interface ThemeStore {
  themes: Theme[];
  theme: Theme;
  nextTheme: () => void;
}

const createTheme: StateCreator<ThemeStore> = set => ({
  themes: AvailableThemes,
  theme: AvailableThemes[0],
  nextTheme: () => set(({ theme, themes }) => {
    const index = themes.findIndex(item => item.type === theme.type);
    return { theme: themes[(index + 1) % themes.length] };
  }),
});

export const useThemeStore = typeof window === "undefined"
  ? create(createTheme)
  : create(persist(createTheme, {
    name: "theme-storage",
    partialize: state => ({ theme: state.theme }),
  }));
