import { createContext, useContext } from "react";

export const accents = [
  ["Electric Mint", "#39F5C5"],
  ["Ocean Blue", "#38BDF8"],
  ["Lavender", "#A78BFA"],
  ["Rose", "#FB7185"],
  ["Amber", "#FBBF24"],
  ["Emerald", "#34D399"],
];

export const appearanceModes = ["Dark", "Light", "System"];
export const appearanceQuery = "(prefers-color-scheme: light)";
export const ThemeContext = createContext(null);

export function useTheme() {
  return useContext(ThemeContext);
}

export function readAppearance() {
  const fallback = { mode: "Dark", accent: accents[0][1] };
  try {
    const mode = localStorage.getItem("khedni-theme");
    const accent = localStorage.getItem("khedni-accent");
    return {
      mode: appearanceModes.includes(mode) ? mode : fallback.mode,
      accent: accents.some(([, color]) => color === accent) ? accent : fallback.accent,
    };
  } catch {
    return fallback;
  }
}
