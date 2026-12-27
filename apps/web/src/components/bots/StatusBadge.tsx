import clsx from "clsx";
import type { UiStatus } from "@/lib/bots";

const MAP: Record<UiStatus, { label: string; dot: string }> = {
  online: { label: "Online", dot: "bg-emerald-400" },
  working: { label: "Working", dot: "bg-amber-400" },
  offline: { label: "Offline", dot: "bg-slate-500" },
};

export default function StatusBadge({ status }: { status: UiStatus }) {
  const s = MAP[status];
  return (
    <span className="flex items-center gap-1.5 text-xs text-slate-300">
      <span className={clsx("h-2 w-2 rounded-full", s.dot)} aria-hidden />
      {s.label}
    </span>
  );
}
