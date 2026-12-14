/** Bezpečné čítanie a zápis do localStorage (v súkromnom režime môže zlyhať). */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`socialharvest:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`socialharvest:${key}`, JSON.stringify(value));
  } catch {
    // Dáta sa neuložia, aplikácia však funguje ďalej v rámci relácie.
  }
}
