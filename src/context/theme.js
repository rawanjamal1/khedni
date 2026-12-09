import { createContext, useContext } from "react";

export const appearanceModes = ["Dark", "Light", "System"];
export const appearanceQuery = "(prefers-color-scheme: light)";
export const ThemeContext = createContext(null);

export function useTheme() {
  return useContext(ThemeContext);
}

export function readAppearance() {
  try {
    const mode = localStorage.getItem("khedni-theme");
    return appearanceModes.includes(mode) ? mode : "Dark";
  } catch {
    return "Dark";
  }
}
