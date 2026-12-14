/** Odstráni diakritiku a zmení text na malé písmená, aby hľadanie „cena“ našlo aj „Cena“ či „ceňa“. */
export function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("sk");
}

/** Slovenské skloňovanie podľa počtu: 1 komentár, 2–4 komentáre, 5+ komentárov. */
export function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) return one;
  if (count >= 2 && count <= 4) return few;
  return many;
}

export function countLabel(count: number): string {
  return `${count.toLocaleString("sk-SK")} ${plural(count, "komentár", "komentáre", "komentárov")}`;
}

/** Genitív po predložke „z“: z 1 komentára, z 300 komentárov. */
export function ofCount(count: number): string {
  return `${count.toLocaleString("sk-SK")} ${count === 1 ? "komentára" : "komentárov"}`;
}
