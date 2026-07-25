export const DASH = "—";

export function fallback<T>(value: T | null | undefined, format?: (v: T) => string): string {
  if (value === null || value === undefined || value === "") return DASH;
  try {
    return format ? format(value) : String(value);
  } catch {
    return DASH;
  }
}

export function formatDateTime(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return DASH;
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return DASH;
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPrice(value: number | null | undefined, precision = 3): string {
  if (value === null || value === undefined || Number.isNaN(value)) return DASH;
  return value.toFixed(precision);
}

export function formatSize(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return DASH;
  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export function formatLatency(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return DASH;
  return `${ms.toFixed(0)} ms`;
}

export function titleCase(value: string | null | undefined): string {
  if (!value) return DASH;
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
