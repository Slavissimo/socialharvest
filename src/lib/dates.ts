const DAY = 24 * 60 * 60 * 1000;

/** Dátum vo formáte 18. 11. 2026 (slovenský zápis s medzerami). */
export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return `${date.getDate()}. ${date.getMonth() + 1}. ${date.getFullYear()}`;
}

/** Dátum na použitie v názve súboru, napr. 2026-11-18. */
export function fileDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysBefore(value: string | Date, days: number): Date {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Date(date.getTime() - days * DAY);
}

export { DAY };
