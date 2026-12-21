import { useEffect, useState } from "react";

export const THEME_KEY = "word-counter:theme";
const LEGACY_KEY = "mode";

function readTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY) ?? (localStorage.getItem(LEGACY_KEY) === "dark" ? "dark" : null);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

/** "system" follows the OS; an explicit choice is saved. index.html applies it before first paint. */
export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
    try {
      localStorage.removeItem(LEGACY_KEY);
      if (theme === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage blocked: the choice still applies for this visit.
    }
  }, [theme]);

  return [theme, setTheme];
}
