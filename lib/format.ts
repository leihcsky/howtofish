export function hasValue(value: unknown): boolean {
  if (value === null || value === undefined || value === "") return false;
  if (Array.isArray(value) && value.length === 0) return false;
  return true;
}

export function displayValue(value: unknown): string {
  if (!hasValue(value)) return "—";
  if (Array.isArray(value)) return value.map(String).join(", ");
  return String(value);
}

export function uniqueStrings(values: Array<string | undefined>): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))].sort();
}

export function joinList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function formatMoney(value: number): string {
  if (Number.isInteger(value)) return `$${value}`;
  return `$${value.toFixed(2)}`;
}

export function formatWeight(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function formatChance(chance: number): string {
  const pct = Math.round(chance * 1000) / 10;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}

export function formatHp(value?: number | null): string {
  if (value == null) return "";
  return value.toLocaleString("en-US");
}
