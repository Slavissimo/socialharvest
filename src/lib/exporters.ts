import { strToU8, zipSync } from "fflate";
import type { Comment } from "../data/mockData";
import { formatDate } from "./dates";

export type ExportFormat = "csv" | "xlsx" | "json";

type Row = { autor: string; datum: string; typ: string; text: string };

/** Pripraví riadky na export. Pri anonymizácii má každý autor stále rovnaké označenie (Autor 1, Autor 2…). */
export function toRows(comments: Comment[], anonymize: boolean): Row[] {
  const aliases = new Map<string, string>();
  return comments.map((comment) => {
    let author = comment.author;
    if (anonymize) {
      if (!aliases.has(author)) aliases.set(author, `Autor ${aliases.size + 1}`);
      author = aliases.get(author)!;
    }
    return {
      autor: author,
      datum: formatDate(comment.date),
      typ: comment.reply ? "Odpoveď" : "Komentár",
      text: comment.text,
    };
  });
}

const HEADER = ["Autor", "Dátum", "Typ", "Komentár"];

/**
 * CSV so stredníkom a BOM: slovenský Excel používa ako oddeľovač stredník
 * a bez BOM by nezobrazil diakritiku správne.
 */
function toCsv(rows: Row[]): string {
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const lines = [HEADER, ...rows.map((r) => [r.autor, r.datum, r.typ, r.text])].map((line) =>
    line.map(cell).join(";"),
  );
  return `﻿${lines.join("\r\n")}`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Minimálny súbor XLSX (Office Open XML) s jedným hárkom, bez ďalších knižníc okrem ZIP kompresie. */
function toXlsx(rows: Row[]): Uint8Array {
  const column = (index: number) => String.fromCharCode(65 + index);
  const data = [HEADER, ...rows.map((r) => [r.autor, r.datum, r.typ, r.text])];
  const sheetRows = data
    .map((line, rowIndex) => {
      const cells = line
        .map(
          (value, colIndex) =>
            `<c r="${column(colIndex)}${rowIndex + 1}" t="inlineStr"${rowIndex === 0 ? ' s="1"' : ""}><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`,
        )
        .join("");
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .join("");
  const files: Record<string, string> = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Komentáre" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="20" customWidth="1"/><col min="2" max="2" width="14" customWidth="1"/><col min="3" max="3" width="12" customWidth="1"/><col min="4" max="4" width="80" customWidth="1"/></cols><sheetData>${sheetRows}</sheetData></worksheet>`,
  };
  return zipSync(
    Object.fromEntries(Object.entries(files).map(([name, xml]) => [name, strToU8(xml)])),
  );
}

const MIME: Record<ExportFormat, string> = {
  csv: "text/csv;charset=utf-8",
  json: "application/json;charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function buildExport(comments: Comment[], format: ExportFormat, anonymize: boolean): Blob {
  const rows = toRows(comments, anonymize);
  if (format === "json") return new Blob([JSON.stringify(rows, null, 2)], { type: MIME.json });
  if (format === "xlsx") return new Blob([toXlsx(rows) as BlobPart], { type: MIME.xlsx });
  return new Blob([toCsv(rows)], { type: MIME.csv });
}

/** Spustí stiahnutie súboru v prehliadači. */
export function saveFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
