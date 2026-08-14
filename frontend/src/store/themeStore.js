import { create } from 'zustand';

const THEME_CLASSES = ['theme-royal', 'theme-emerald', 'theme-violet', 'theme-amber', 'theme-rose'];

const useThemeStore = create((set, get) => ({
  accentColor: localStorage.getItem('accentColor') || 'royal',
  darkMode: localStorage.getItem('darkMode') !== 'false', // Default to true (Dark Mode)
  themeKey: 0, // increments on every theme change to force remount of gradient text

  setAccentColor: (color) => {
    localStorage.setItem('accentColor', color);
    set({ accentColor: color });
    get().applyTheme();
  },

  toggleDarkMode: () => {
    const nextMode = !get().darkMode;
    localStorage.setItem('darkMode', String(nextMode));
    set({ darkMode: nextMode });
    get().applyTheme();
  },

  applyTheme: () => {
    const { accentColor, darkMode } = get();

    // 1. Apply accent class
    THEME_CLASSES.forEach((cls) => {
      document.body.classList.remove(cls);
    });
    document.body.classList.add(`theme-${accentColor}`);

    // 2. Apply dark/light class
    if (darkMode) {
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }

    // 3. Increment themeKey — Sidebar uses this as a React key on brand text elements
    //    to force a full DOM remount, which permanently fixes the WebKit
    //    background-clip: text repaint bug on theme switch.
    set(state => ({ themeKey: state.themeKey + 1 }));
  },
}));

export default useThemeStore;
