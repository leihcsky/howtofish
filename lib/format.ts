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
