
"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    let saved;
    try { saved = localStorage.getItem("postpilot-theme"); } catch { saved = null; }
    if (saved === "light" || saved === "dark") {
      const frame = requestAnimationFrame(() => setTheme(saved));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
    try { localStorage.setItem("postpilot-theme", theme); } catch { /* Theme still updates for this session. */ }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme: () =>
          setTheme(current =>
            current === "dark" ? "light" : "dark"
          )
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
