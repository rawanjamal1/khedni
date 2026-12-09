import { useEffect, useId, useRef } from "react";
import { IconButton } from "./Controls";

export default function Dialog({ title, children, onClose, returnFocus, sheet = false }) {
  const ref = useRef(null);
  const closing = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const trigger = returnFocus?.current ?? document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [returnFocus]);

  async function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const dialog = ref.current;
    dialog.dataset.closing = "";
    await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    if (dialog.isConnected) onClose();
  }

  return (
    <dialog ref={ref} className={`ui-dialog ${sheet ? "ui-dialog--sheet" : ""}`}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="ui-dialog-body">
        <header>
          <h2 id={titleId}>{title}</h2>
          <IconButton label="Close dialog" onClick={dismiss}>×</IconButton>
        </header>
        {children}
      </div>
    </dialog>
  );
}
