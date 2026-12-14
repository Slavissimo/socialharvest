import { useState, type FormEvent } from "react";
import type { ExportFormat } from "../lib/exporters";
import { countLabel } from "../lib/text";
import { Button, Dialog } from "./ui";
import "./ExportDialog.css";

type ExportDialogProps = {
  count: number;
  source: string;
  filtered: boolean;
  onClose: () => void;
  onExport: (format: ExportFormat, anonymize: boolean) => void;
};

const FORMATS: { value: ExportFormat; label: string; hint: string }[] = [
  { value: "csv", label: "CSV", hint: "Otvorí sa v Exceli aj Google Sheets" },
  { value: "xlsx", label: "XLSX", hint: "Súbor programu Excel" },
  { value: "json", label: "JSON", hint: "Pre programátorov a ďalšie spracovanie" },
];

/** Dialóg exportu: formát súboru (SDS Radio Field) a anonymizácia autorov (SDS Checkbox Field). */
export default function ExportDialog({
  count,
  source,
  filtered,
  onClose,
  onExport,
}: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [anonymize, setAnonymize] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    onExport(format, anonymize);
  }

  return (
    <Dialog
      title="Exportovať komentáre"
      description={`${countLabel(count)} ${source}${filtered ? " (podľa aktuálneho hľadania a filtrov)" : ""}`}
      onClose={onClose}
    >
      <form className="export-form" onSubmit={submit}>
        <fieldset className="choice-group">
          <legend className="choice-group__legend">Formát súboru</legend>
          {FORMATS.map((item) => (
            <label key={item.value} className="choice">
              <input
                type="radio"
                name="format"
                value={item.value}
                checked={format === item.value}
                onChange={() => setFormat(item.value)}
              />
              <span>
                <span className="choice__label">{item.label}</span>
                <span className="choice__hint">{item.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <label className="choice">
          <input
            type="checkbox"
            checked={anonymize}
            onChange={(event) => setAnonymize(event.target.checked)}
          />
          <span>
            <span className="choice__label">Bez mien autorov</span>
            <span className="choice__hint">Mená nahradíme označením Autor 1, Autor 2…</span>
          </span>
        </label>
        <p className="export-form__privacy">
          Komentáre obsahujú osobné údaje autorov. Exportuj len to, čo naozaj potrebuješ.
        </p>
        <div className="actions export-form__actions">
          <Button variant="neutral" onClick={onClose}>
            Zrušiť
          </Button>
          <Button type="submit">Exportovať</Button>
        </div>
      </form>
    </Dialog>
  );
}
