import { useEffect, useRef, useState } from "react";
import { applyDemoAction, demoKey, initialDemo } from "../services/demo";
import { DemoContext } from "./demo";

function readDemo() {
  try {
    const value = JSON.parse(localStorage.getItem(demoKey) || "null");
    if (value && Array.isArray(value.rides) && Array.isArray(value.bookings) && Array.isArray(value.transactions)) return value;
  } catch { /* Fall back to the in-memory demo. */ }
  return null;
}

export default function DemoProvider({ children }) {
  const [state, setState] = useState(() => readDemo() ?? initialDemo());
  const [now, setNow] = useState(Date.now);
  const latest = useRef(state);
  useEffect(() => {
    function sync(event) {
      if (event.key !== demoKey) return;
      const value = readDemo();
      if (value) {
        latest.current = value;
        setState(value);
      }
    }
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  function apply(action) {
    const source = readDemo() ?? latest.current;
    const result = applyDemoAction(source, action);
    latest.current = result.state;
    setState(result.state);
    try { localStorage.setItem(demoKey, JSON.stringify(result.state)); } catch { /* In-memory demo remains usable. */ }
    return result;
  }

  function dispatch(action) {
    return navigator.locks
      ? navigator.locks.request(demoKey, async () => {
        const result = apply(action);
        // Let the browser publish the storage write before another tab takes the lock.
        await new Promise((resolve) => setTimeout(resolve, 0));
        return result;
      })
      : Promise.resolve(apply(action));
  }

  return <DemoContext.Provider value={{ state, now, dispatch }}>{children}</DemoContext.Provider>;
}
