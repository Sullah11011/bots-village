"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useFormStatus } from "react-dom";

function Confirm() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="focus-ring rounded-lg bg-red-500/20 px-3 py-1.5 text-sm text-red-200 disabled:opacity-60">
      {pending ? "Deleting…" : "Confirm delete"}
    </button>
  );
}

export default function DeleteBotButton({ action, name }: { action: () => Promise<void>; name: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button onClick={() => setAsking(true)} aria-label={`Delete ${name}`}
        className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:text-red-300">
        <Trash2 className="h-4 w-4" aria-hidden /> Delete
      </button>
    );
  }
  return (
    <form action={action} className="flex items-center gap-2">
      <Confirm />
      <button type="button" onClick={() => setAsking(false)} className="focus-ring rounded-lg px-2 py-1.5 text-sm text-slate-400">Cancel</button>
    </form>
  );
}
