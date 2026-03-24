import { create } from 'zustand';

const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem('codepair-theme') || 'dark',

  setTheme: (theme) => {
    localStorage.setItem('codepair-theme', theme);
    set({ theme });
    applyTheme(theme);
  },

  initTheme: () => {
    const theme = get().theme;
    applyTheme(theme);
  },
}));

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }
}

export default useThemeStore;
