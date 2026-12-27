import { z } from "zod";
import { AVATAR_COLORS, PROVIDERS, type FormValues } from "@/lib/bot-options";

// Strip control characters (keeps tab, newline, carriage return).
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const clean = (s: string) => s.replace(CTRL, "").trim();

const text = (min: number, max: number, label: string) =>
  z.string().transform(clean).pipe(
    z.string().min(min, `${label} is too short (at least ${min} characters).`).max(max, `${label} is too long (at most ${max} characters).`)
  );

const list = (sep: RegExp, maxItems: number, maxLen: number, label: string) =>
  z.string().transform((s) => s.split(sep).map(clean).filter(Boolean)).pipe(
    z.array(z.string().max(maxLen, `Each ${label} must be at most ${maxLen} characters.`)).max(maxItems, `Use at most ${maxItems} ${label}s.`)
  );

export const botSchema = z.object({
  name: text(2, 40, "Name"),
  title: z.string().transform(clean).pipe(z.string().max(40, "Role is too long (at most 40 characters).")),
  description: text(10, 500, "Description"),
  personality: text(2, 200, "Personality"),
  systemPrompt: text(10, 4000, "System instructions"),
  provider: z.enum(PROVIDERS),
  model: z.string().trim().regex(/^[A-Za-z0-9._:\/-]{1,80}$/, "Model names can only use letters, numbers and . _ : / -"),
  skills: list(/,/, 10, 30, "skill"),
  capabilities: list(/\n/, 10, 80, "capability"),
  avatarColor: z.enum(AVATAR_COLORS),
  apiConfigId: z.string().trim().max(40).transform((v) => v || undefined),
  isPublic: z.boolean(),
});

const FIELDS = ["name", "title", "description", "personality", "systemPrompt", "provider", "model", "skills", "capabilities", "avatarColor", "apiConfigId"] as const;

export function readBotForm(fd: FormData) {
  const values: FormValues = {};
  for (const f of FIELDS) values[f] = String(fd.get(f) ?? "");
  values.isPublic = fd.get("isPublic") === "on" ? "on" : "";
  const parsed = botSchema.safeParse({ ...values, isPublic: values.isPublic === "on" });
  return parsed.success
    ? ({ ok: true, data: parsed.data, values } as const)
    : ({ ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again.", values } as const);
}

export function slugify(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "bot";
  return `${base}-${Math.random().toString(16).slice(2, 8)}`;
}
