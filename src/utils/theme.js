import { ref } from 'vue';

const THEME_KEY = 'travel-theme';

export const theme = ref('light');

const storedTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (e) {
    return null;
  }
};

const systemPrefersDark = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches;

const applyTheme = (value) => {
  theme.value = value;
  document.documentElement.dataset.theme = value;
};

export function initTheme() {
  const stored = storedTheme();
  applyTheme(stored === 'dark' || (stored !== 'light' && systemPrefersDark()) ? 'dark' : 'light');
}

export function toggleTheme() {
  const next = theme.value === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {
    // Private mode without storage: the theme still applies for this session.
  }
}
