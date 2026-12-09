import { createContext, useContext } from "react";

export const DemoContext = createContext(null);
export const useDemo = () => useContext(DemoContext);

export function demoName(role) {
  try {
    const identity = JSON.parse(localStorage.getItem("khedni-demo-identity") || "null");
    if (identity?.role === role && identity.name) return identity.name;
  } catch { /* Use the demo default. */ }
  return role === "Captain" ? "Rami Haddad" : "Maya Khoury";
}
