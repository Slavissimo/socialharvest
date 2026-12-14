/** Jednoduchá kontrola tvaru e-mailu (meno@domena.sk). */
export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
