import { useEffect, useLayoutEffect, useState } from "react";
import { appearanceQuery, readAppearance, ThemeContext } from "./theme";

export default function ThemeProvider({ children }) {
  const [appearance, setAppearance] = useState(readAppearance);
  const [systemLight, setSystemLight] = useState(() => matchMedia(appearanceQuery).matches);
  const resolvedTheme = appearance.mode === "System"
    ? (systemLight ? "light" : "dark")
    : appearance.mode.toLowerCase();

  useEffect(() => {
    const preference = matchMedia(appearanceQuery);
    const onChange = (event) => setSystemLight(event.matches);
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.setProperty("--accent-color", appearance.accent);
  }, [appearance.accent, resolvedTheme]);

  function updateAppearance(key, value) {
    setAppearance((current) => current[key] === value ? current : { ...current, [key]: value });
    try {
      localStorage.setItem(key === "mode" ? "khedni-theme" : "khedni-accent", value);
    } catch {
      // Preferences still apply during the current visit.
    }
  }

  useEffect(() => {
    const sync = (event) => {
      if (event.key === null || ["khedni-theme", "khedni-accent"].includes(event.key)) {
        setAppearance(readAppearance());
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <ThemeContext.Provider value={{
      ...appearance,
      setMode: (value) => updateAppearance("mode", value),
      setAccent: (value) => updateAppearance("accent", value),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}
