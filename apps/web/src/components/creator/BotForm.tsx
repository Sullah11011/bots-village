"use client";

import clsx from "clsx";
import Link from "next/link";
import { useActionState, useState } from "react";
import BotAvatar from "@/components/bots/BotAvatar";
import {
  AVATAR_COLORS, MODEL_SUGGESTIONS, PROVIDERS, PROVIDER_LABEL,
  type FormState, type FormValues, type ProviderId,
} from "@/lib/bot-options";

export interface ApiKeyOption { id: string; provider: string; label: string; keyHint: string }

interface Props {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  defaults: FormValues;
  apiKeys: ApiKeyOption[];
  submitLabel: string;
}

const input = "focus-ring w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500";
const label = "block text-sm text-slate-300";
const hint = "mt-1 block text-xs text-slate-500";

export default function BotForm({ action, defaults, apiKeys, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  // After a failed save, keep what the person typed.
  const v = state.values ?? defaults;

  const [provider, setProvider] = useState<ProviderId>((v.provider as ProviderId) || "ANTHROPIC");
  const [color, setColor] = useState(v.avatarColor || AVATAR_COLORS[0]);
  const [name, setName] = useState(v.name ?? "");
  const [promptLen, setPromptLen] = useState((v.systemPrompt ?? "").length);
  const keysForProvider = apiKeys.filter((k) => k.provider === provider);

  return (
    <form action={formAction} className="glass max-w-3xl space-y-6 rounded-2xl p-6">
      {state.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p>}

      <fieldset className="space-y-3">
        <legend className="font-display text-base font-semibold text-white">Identity</legend>
        <div className="flex items-center gap-4">
          <BotAvatar name={name || "Bot"} color={color} size={56} />
          <div role="radiogroup" aria-label="Avatar color" className="flex flex-wrap gap-2">
            {AVATAR_COLORS.map((c) => (
              <label key={c} className="cursor-pointer">
                <input type="radio" name="avatarColor" value={c} checked={color === c} onChange={() => setColor(c)} className="peer sr-only" />
                <span className="block h-7 w-7 rounded-full ring-offset-2 ring-offset-void peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:ring-2 peer-focus-visible:ring-cyan"
                  style={{ background: c }} title={c} />
                <span className="sr-only">{c}</span>
              </label>
            ))}
          </div>
        </div>
        <label className={label}>Name
          <input name="name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className={`${input} mt-1`} />
        </label>
        <label className={label}>Role <span className="text-slate-500">(optional)</span>
          <input name="title" maxLength={40} defaultValue={v.title} placeholder="Customer Support Specialist" className={`${input} mt-1`} />
        </label>
        <label className={label}>Description
          <textarea name="description" required rows={3} maxLength={500} defaultValue={v.description} className={`${input} mt-1`} />
          <span className={hint}>What this bot does, in plain language. Shown on its marketplace card.</span>
        </label>
        <label className={label}>Personality
          <input name="personality" required maxLength={200} defaultValue={v.personality} placeholder="Friendly, concise, a little dry" className={`${input} mt-1`} />
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-display text-base font-semibold text-white">Behavior</legend>
        <label className={label}>System instructions
          <textarea name="systemPrompt" required rows={8} maxLength={4000} defaultValue={v.systemPrompt}
            onChange={(e) => setPromptLen(e.target.value.length)} className={`${input} mt-1 font-mono text-xs leading-relaxed`} />
          <span className={hint}>{promptLen}/4000. Tell the bot who it is, what to do and what to refuse.</span>
        </label>
        <label className={label}>Skills
          <input name="skills" defaultValue={v.skills} placeholder="Python, SQL, Code review" className={`${input} mt-1`} />
          <span className={hint}>Separate with commas. Up to 10.</span>
        </label>
        <label className={label}>Capabilities <span className="text-slate-500">(optional)</span>
          <textarea name="capabilities" rows={3} defaultValue={v.capabilities} className={`${input} mt-1`} />
          <span className={hint}>One per line. Up to 10.</span>
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-display text-base font-semibold text-white">Model and API</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={label}>Provider
            <select name="provider" value={provider} onChange={(e) => setProvider(e.target.value as ProviderId)} className={`${input} mt-1`}>
              {PROVIDERS.map((p) => <option key={p} value={p}>{PROVIDER_LABEL[p]}</option>)}
            </select>
          </label>
          <label className={label}>Model
            <input name="model" required list="model-options" key={provider}
              defaultValue={provider === (v.provider || "ANTHROPIC") && v.model ? v.model : MODEL_SUGGESTIONS[provider][0]}
              className={`${input} mt-1`} />
            <datalist id="model-options">{MODEL_SUGGESTIONS[provider].map((m) => <option key={m} value={m} />)}</datalist>
          </label>
        </div>

        {provider === "DEMO" ? (
          <p className="rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
            Demo bots return simulated replies that are labeled as such. They never call a real AI model.
          </p>
        ) : (
          <label className={label}>API key
            <select name="apiConfigId" defaultValue={v.apiConfigId} className={`${input} mt-1`}>
              <option value="">Use my default key for this provider</option>
              {keysForProvider.map((k) => <option key={k.id} value={k.id}>{k.label} (ends in {k.keyHint})</option>)}
            </select>
            {keysForProvider.length === 0 && (
              <span className={hint}>No {PROVIDER_LABEL[provider]} key saved. <Link href="/settings" className="text-cyan-soft underline">Add one in Settings</Link>, or the bot runs in demo mode.</span>
            )}
          </label>
        )}
      </fieldset>

      <fieldset>
        <legend className="font-display text-base font-semibold text-white">Sharing</legend>
        <label className="mt-2 flex items-start gap-3 text-sm text-slate-300">
          <input type="checkbox" name="isPublic" defaultChecked={v.isPublic === "on"} className="focus-ring mt-0.5 h-4 w-4 rounded" />
          <span>List this bot in the marketplace
            <span className={hint}>Others can read its description and chat with it using their own API keys. Your system instructions, knowledge and API key stay private.</span>
          </span>
        </label>
      </fieldset>

      <div className="flex items-center gap-3 border-t border-white/10 pt-4">
        <button disabled={pending} className={clsx("focus-ring rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white", pending && "opacity-60")}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/bots" className="focus-ring rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-slate-200">Cancel</Link>
      </div>
    </form>
  );
}
