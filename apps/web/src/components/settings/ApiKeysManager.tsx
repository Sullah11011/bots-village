"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface KeyRow { id: string; provider: string; label: string; keyHint: string }

export default function ApiKeysManager() {
  const [keys, setKeys] = useState<KeyRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/settings/api-keys");
    if (res.ok) setKeys((await res.json()).keys);
    else setError("Could not load your keys.");
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    const res = await fetch("/api/settings/api-keys", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: f.get("provider"), label: f.get("label"), apiKey: f.get("apiKey") }),
    });
    if (!res.ok) { setError((await res.json().catch(() => null))?.error ?? "Could not save the key."); return; }
    formEl.reset();
    void load();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/settings/api-keys?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) void load(); else setError("Could not delete the key.");
  }

  const field = "focus-ring w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white";

  return (
    <section className="glass max-w-2xl rounded-2xl p-6">
      <h2 className="font-display text-lg font-semibold text-white">API keys</h2>
      <p className="mt-1 text-sm text-slate-400">
        Keys are encrypted on the server and never shown again. Without a key, bots run in demo mode.
      </p>

      <form onSubmit={add} className="mt-5 grid gap-3 sm:grid-cols-[140px_1fr]">
        <label className="text-sm text-slate-300">Provider
          <select name="provider" className={`${field} mt-1`} defaultValue="ANTHROPIC">
            <option value="ANTHROPIC">Anthropic</option>
            <option value="OPENAI">OpenAI</option>
            <option value="HUGGINGFACE">Hugging Face</option>
          </select>
        </label>
        <label className="text-sm text-slate-300">Label
          <input name="label" required maxLength={40} placeholder="Personal key" className={`${field} mt-1`} />
        </label>
        <label className="text-sm text-slate-300 sm:col-span-2">API key
          <input name="apiKey" type="password" required minLength={8} autoComplete="off" className={`${field} mt-1`} />
        </label>
        <div className="sm:col-span-2">
          <button className="focus-ring rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white">Save key</button>
        </div>
      </form>

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      <ul className="mt-6 divide-y divide-white/10">
        {keys?.length === 0 && <li className="py-3 text-sm text-slate-500">No keys saved yet.</li>}
        {keys?.map((k) => (
          <li key={k.id} className="flex items-center justify-between py-3 text-sm">
            <span className="text-slate-200">{k.label} <span className="text-slate-500">({k.provider.toLowerCase()}, ends in {k.keyHint})</span></span>
            <button onClick={() => remove(k.id)} aria-label={`Delete ${k.label}`} className="focus-ring rounded p-1.5 text-slate-400 hover:text-red-300">
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
