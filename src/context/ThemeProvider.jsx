import { useEffect, useLayoutEffect, useState } from "react";
import { appearanceQuery, readAppearance, ThemeContext } from "./theme";

export default function ThemeProvider({ children }) {
  const [mode, setMode] = useState(readAppearance);
  const [systemLight, setSystemLight] = useState(() => matchMedia(appearanceQuery).matches);
  const resolvedTheme = mode === "System"
    ? (systemLight ? "light" : "dark")
    : mode.toLowerCase();

  useEffect(() => {
    const preference = matchMedia(appearanceQuery);
    const onChange = (event) => setSystemLight(event.matches);
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  function updateMode(value) {
    setMode(value);
    try {
      localStorage.setItem("khedni-theme", value);
    } catch {
      // Preferences still apply during the current visit.
    }
  }

  useEffect(() => {
    const sync = (event) => {
      if (event.key === null || event.key === "khedni-theme") {
        setMode(readAppearance());
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, setMode: updateMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
