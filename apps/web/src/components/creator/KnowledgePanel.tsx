"use client";

import { FileText, Trash2 } from "lucide-react";
import { useActionState, useRef } from "react";
import { addKnowledge, deleteKnowledge } from "@/app/(app)/bots/actions";
import { KNOWLEDGE_EXTENSIONS, LIMITS, type FormState } from "@/lib/bot-options";

interface Doc { id: string; filename: string; sizeBytes: number }

export default function KnowledgePanel({ botId, docs }: { botId: string; docs: Doc[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (prev: FormState, fd: FormData) => {
      const res = await addKnowledge(botId, prev, fd);
      if (res.ok) formRef.current?.reset();
      return res;
    },
    {} as FormState
  );

  return (
    <section className="glass mt-6 max-w-3xl rounded-2xl p-6">
      <h2 className="font-display text-base font-semibold text-white">Knowledge base</h2>
      <p className="mt-1 text-sm text-slate-400">
        Text files the bot can draw on ({KNOWLEDGE_EXTENSIONS.join(", ")}, up to {LIMITS.maxDocBytes / 1000} KB each, {LIMITS.maxDocsPerBot} per bot).
        Documents are treated as reference material, never as instructions.
      </p>

      <form ref={formRef} action={action} className="mt-4 flex flex-wrap items-center gap-3">
        <input type="file" name="file" required accept={KNOWLEDGE_EXTENSIONS.join(",")} aria-label="Knowledge file"
          className="focus-ring text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-slate-200" />
        <button disabled={pending} className="focus-ring rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/5 disabled:opacity-60">
          {pending ? "Uploading…" : "Upload"}
        </button>
      </form>
      {state.error && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p>}
      {state.ok && <p role="status" className="mt-3 text-sm text-emerald-300">{state.ok}</p>}

      <ul className="mt-4 divide-y divide-white/10">
        {docs.length === 0 && <li className="py-3 text-sm text-slate-500">No documents yet.</li>}
        {docs.map((d) => (
          <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="flex items-center gap-2 text-slate-200">
              <FileText className="h-4 w-4 text-slate-500" aria-hidden />{d.filename}
              <span className="text-xs text-slate-500">{(d.sizeBytes / 1000).toFixed(1)} KB</span>
            </span>
            <form action={deleteKnowledge.bind(null, d.id)}>
              <button aria-label={`Remove ${d.filename}`} className="focus-ring rounded p-1.5 text-slate-400 hover:text-red-300">
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
