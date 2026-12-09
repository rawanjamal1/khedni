import { useRef, useState } from "react";
import { appearanceModes, useTheme } from "../../context/theme";
import { IconButton, SegmentedControl } from "../ui/Controls";
import Dialog from "../ui/Dialog";
import Icon from "../ui/Icon";

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const { mode, setMode } = useTheme();

  return (
    <>
      <IconButton ref={trigger} label="Appearance settings" aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="appearance" /></IconButton>
      {open && (
        <Dialog title="Appearance" sheet returnFocus={trigger} onClose={() => setOpen(false)}>
          <SegmentedControl label="Appearance mode" options={appearanceModes} value={mode} onChange={setMode} />
        </Dialog>
      )}
    </>
  );
}
