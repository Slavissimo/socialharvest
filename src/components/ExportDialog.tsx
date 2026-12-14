import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "./ui";

type ExportDialogProps = {
  onClose: () => void;
  onExport: (format: string, anonymous: boolean) => void;
};

export default function ExportDialog({ onClose, onExport }: ExportDialogProps) {
  const [format, setFormat] = useState("csv");
  const [anonymous, setAnonymous] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button, input, [href], select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    onExport(format, anonymous);
  }

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="sds-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        onKeyDown={handleKeys}
      >
        <Button
          ref={closeRef}
          variant="icon"
          className="dialog-close"
          onClick={onClose}
          aria-label="Zavrieť"
        >
          <img className="sds-icon" src="/assets/b899f5b8c24096d6.svg" alt="" />
        </Button>
        <h2 id="export-title">Exportovať komentáre</h2>
        <p>300 komentárov z príspevku na Instagrame</p>
        <form onSubmit={submit}>
          <fieldset className="option-group">
            <legend>Formát súboru</legend>
            <label>
              <input
                type="radio"
                name="format"
                value="csv"
                checked={format === "csv"}
                onChange={(event) => setFormat(event.target.value)}
              />
              <span>
                <strong>CSV</strong>
                <small>Otvorí sa v Exceli aj Google Sheets</small>
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="format"
                value="xlsx"
                checked={format === "xlsx"}
                onChange={(event) => setFormat(event.target.value)}
              />
              <span>
                <strong>XLSX</strong>
                <small>Súbor programu Excel</small>
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="format"
                value="json"
                checked={format === "json"}
                onChange={(event) => setFormat(event.target.value)}
              />
              <span>
                <strong>JSON</strong>
                <small>Pre programátorov a ďalšie spracovanie</small>
              </span>
            </label>
          </fieldset>
          <label className="check-option">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(event) => setAnonymous(event.target.checked)}
            />
            <span>
              <strong>Bez mien autorov</strong>
              <small>Mená nahradíme označením Autor 1, Autor 2…</small>
            </span>
          </label>
          <p className="privacy-note">
            Komentáre obsahujú osobné údaje autorov. Exportuj len to, čo naozaj potrebuješ.
          </p>
          <div className="dialog-actions">
            <Button variant="secondary" onClick={onClose}>
              Zrušiť
            </Button>
            <Button type="submit">Exportovať</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
