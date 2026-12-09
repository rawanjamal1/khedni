import { useRef, useState } from "react";
import { accents, appearanceModes, useTheme } from "../../context/theme";
import { Button, IconButton, SegmentedControl } from "../ui/Controls";
import Dialog from "../ui/Dialog";

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const { mode, accent, setMode, setAccent } = useTheme();

  return (
    <>
      <IconButton ref={trigger} label="Customize website colors" aria-haspopup="dialog" onClick={() => setOpen(true)}>◐</IconButton>
      {open && (
        <Dialog title="Appearance" sheet returnFocus={trigger} onClose={() => setOpen(false)}>
          <SegmentedControl label="Appearance mode" options={appearanceModes} value={mode} onChange={setMode} />
          <fieldset className="theme-swatches">
            <legend>Accent color</legend>
            {accents.map(([name, color]) => (
              <Button key={color} variant="swatch" onClick={() => setAccent(color)}
                aria-label={`Choose ${name}`} aria-pressed={color === accent}
                style={{ "--swatch": color }} title={name}>
                {color === accent && <span aria-hidden="true">✓</span>}
              </Button>
            ))}
          </fieldset>
          <div className="theme-current">
            <span>{accents.find(([, color]) => color === accent)?.[0]}</span>
            <Button onClick={() => setAccent(accents[0][1])}>Reset accent</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
