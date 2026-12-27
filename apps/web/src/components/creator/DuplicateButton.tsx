"use client";

import { Copy } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function DuplicateButton({ label = "Duplicate" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-60">
      <Copy className="h-4 w-4" aria-hidden /> {pending ? "Copying…" : label}
    </button>
  );
}
