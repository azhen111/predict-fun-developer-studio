import type { ReactNode } from "react";

type Tone = "neutral" | "green" | "red" | "amber" | "blue" | "slate";

const toneClasses: Record<Tone, string> = {
  neutral:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  green:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
  amber:
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400",
  blue: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

export function tradingStatusTone(status: string | null | undefined): Tone {
  switch (status) {
    case "OPEN":
      return "green";
    case "CLOSED":
      return "slate";
    case "CANCEL_ONLY":
      return "amber";
    case "MATCHING_NOT_ENABLED":
      return "amber";
    default:
      return "neutral";
  }
}

export function marketStatusTone(status: string | null | undefined): Tone {
  switch (status) {
    case "RESOLVED":
      return "blue";
    case "REGISTERED":
    case "UNPAUSED":
      return "green";
    case "PAUSED":
    case "PRICE_PROPOSED":
    case "PRICE_DISPUTED":
      return "amber";
    case "REMOVED":
      return "red";
    default:
      return "neutral";
  }
}
