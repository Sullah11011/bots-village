"use server";

import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { readBotForm, slugify } from "@/lib/bot-schema";
import { KNOWLEDGE_EXTENSIONS, LIMITS, type FormState } from "@/lib/bot-options";

async function requireUser() {
  const session = await auth();
  if (!session) redirect("/login");
  return session.user;
}

function refresh() {
  for (const p of ["/bots", "/marketplace", "/village"]) revalidatePath(p);
}

/** The key must belong to the user and match the chosen provider. */
async function apiConfigProblem(userId: string, provider: string, apiConfigId?: string) {
  if (!apiConfigId || provider === "DEMO") return null;
  const found = await prisma.aPIConfiguration.findFirst({ where: { id: apiConfigId, userId, provider: provider as never }, select: { id: true } });
  return found ? null : "That API key doesn't exist or belongs to a different provider.";
}

export async function createBot(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!rateLimit(`bot-write:${user.id}`, 30, 60 * 60_000).ok) return { error: "Too many changes. Try again later.", values: undefined };

  const form = readBotForm(fd);
  if (!form.ok) return { error: form.error, values: form.values };
  const { data } = form;

  if ((await prisma.bot.count({ where: { ownerId: user.id } })) >= LIMITS.maxBotsPerUser) {
    return { error: `You can have up to ${LIMITS.maxBotsPerUser} bots. Delete one to make room.`, values: form.values };
  }
  const problem = await apiConfigProblem(user.id, data.provider, data.apiConfigId);
  if (problem) return { error: problem, values: form.values };

  const bot = await prisma.bot.create({
    data: {
      slug: slugify(data.name), name: data.name, title: data.title, description: data.description,
      personality: data.personality, systemPrompt: data.systemPrompt, provider: data.provider, model: data.model,
      skills: data.skills, capabilities: data.capabilities, avatarColor: data.avatarColor,
      isPublic: data.isPublic, isBuiltIn: false, ownerId: user.id,
      apiConfigId: data.provider === "DEMO" ? null : data.apiConfigId ?? null,
    },
    select: { id: true },
  });
  await audit({ userId: user.id, action: "bot.create", entity: "Bot", entityId: bot.id });
  refresh();
  redirect(`/bots/${bot.id}/edit?created=1`);
}

export async function updateBot(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!rateLimit(`bot-write:${user.id}`, 30, 60 * 60_000).ok) return { error: "Too many changes. Try again later." };

  const form = readBotForm(fd);
  if (!form.ok) return { error: form.error, values: form.values };
  const { data } = form;
  const problem = await apiConfigProblem(user.id, data.provider, data.apiConfigId);
  if (problem) return { error: problem, values: form.values };

  const { count } = await prisma.bot.updateMany({
    where: { id, ownerId: user.id, isBuiltIn: false },
    data: {
      name: data.name, title: data.title, description: data.description, personality: data.personality,
      systemPrompt: data.systemPrompt, provider: data.provider, model: data.model, skills: data.skills,
      capabilities: data.capabilities, avatarColor: data.avatarColor, isPublic: data.isPublic,
      apiConfigId: data.provider === "DEMO" ? null : data.apiConfigId ?? null,
    },
  });
  if (!count) notFound();
  await audit({ userId: user.id, action: "bot.update", entity: "Bot", entityId: id });
  refresh();
  redirect("/bots");
}

export async function duplicateBot(botId: string) {
  const user = await requireUser();
  if (!rateLimit(`bot-write:${user.id}`, 30, 60 * 60_000).ok) throw new Error("Too many changes. Try again later.");
  if ((await prisma.bot.count({ where: { ownerId: user.id } })) >= LIMITS.maxBotsPerUser) {
    throw new Error(`You can have up to ${LIMITS.maxBotsPerUser} bots. Delete one to make room.`);
  }

  // Only built-in bots and your own bots can be copied, because other users' instructions stay private.
  const src = await prisma.bot.findFirst({
    where: { id: botId, OR: [{ isBuiltIn: true }, { ownerId: user.id }] },
    select: {
      name: true, title: true, description: true, personality: true, systemPrompt: true, provider: true, model: true,
      skills: true, capabilities: true, avatarColor: true, categoryId: true, ownerId: true, apiConfigId: true,
      documents: { select: { filename: true, mimeType: true, sizeBytes: true, content: true } },
    },
  });
  if (!src) notFound();
  const mine = src.ownerId === user.id;

  const copy = await prisma.bot.create({
    data: {
      slug: slugify(src.name), name: `Copy of ${src.name}`.slice(0, 40), title: src.title, description: src.description,
      personality: src.personality, systemPrompt: src.systemPrompt, provider: src.provider, model: src.model,
      skills: src.skills, capabilities: src.capabilities, avatarColor: src.avatarColor, categoryId: src.categoryId,
      ownerId: user.id, isBuiltIn: false, isPublic: false, apiConfigId: mine ? src.apiConfigId : null,
      documents: mine ? { create: src.documents.map((d) => ({ ...d, userId: user.id })) } : undefined,
    },
    select: { id: true },
  });
  await audit({ userId: user.id, action: "bot.duplicate", entity: "Bot", entityId: copy.id });
  refresh();
  redirect(`/bots/${copy.id}/edit?created=1`);
}

export async function deleteBot(botId: string) {
  const user = await requireUser();
  const { count } = await prisma.bot.deleteMany({ where: { id: botId, ownerId: user.id, isBuiltIn: false } });
  if (!count) notFound();
  await audit({ userId: user.id, action: "bot.delete", entity: "Bot", entityId: botId });
  refresh();
  redirect("/bots");
}

// ---- Knowledge base ----

export async function addKnowledge(botId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!rateLimit(`knowledge:${user.id}`, 30, 60 * 60_000).ok) return { error: "Too many uploads. Try again later." };

  const bot = await prisma.bot.findFirst({ where: { id: botId, ownerId: user.id, isBuiltIn: false }, select: { id: true } });
  if (!bot) notFound();

  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a file to upload." };
  if (file.size > LIMITS.maxDocBytes) return { error: `Files can be up to ${LIMITS.maxDocBytes / 1000} KB.` };

  const filename = (file.name.split(/[\\/]/).pop() ?? "document").replace(/[\u0000-\u001F\u007F]/g, "").slice(0, 100);
  const ext = filename.slice(filename.lastIndexOf(".")).toLowerCase();
  if (!(KNOWLEDGE_EXTENSIONS as readonly string[]).includes(ext)) return { error: `Upload a ${KNOWLEDGE_EXTENSIONS.join(", ")} file.` };

  let content: string;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    return { error: "That file isn't valid UTF-8 text." };
  }
  if (content.includes("\u0000")) return { error: "That file looks like binary data, not text." };

  const existing = await prisma.knowledgeDocument.aggregate({ where: { botId }, _count: true, _sum: { sizeBytes: true } });
  if (existing._count >= LIMITS.maxDocsPerBot) return { error: `A bot can have up to ${LIMITS.maxDocsPerBot} documents.` };
  if ((existing._sum.sizeBytes ?? 0) + file.size > LIMITS.maxKnowledgeBytes) return { error: "This bot's knowledge base is full. Remove a document first." };

  const doc = await prisma.knowledgeDocument.create({
    data: { botId, userId: user.id, filename, mimeType: "text/plain", sizeBytes: file.size, content },
    select: { id: true },
  });
  await audit({ userId: user.id, action: "knowledge.add", entity: "KnowledgeDocument", entityId: doc.id, meta: { bytes: file.size } });
  revalidatePath(`/bots/${botId}/edit`);
  return { ok: `Added ${filename}.` };
}

export async function deleteKnowledge(docId: string) {
  const user = await requireUser();
  const doc = await prisma.knowledgeDocument.findFirst({ where: { id: docId, userId: user.id, bot: { ownerId: user.id } }, select: { id: true, botId: true } });
  if (!doc) notFound();
  await prisma.knowledgeDocument.delete({ where: { id: doc.id } });
  await audit({ userId: user.id, action: "knowledge.delete", entity: "KnowledgeDocument", entityId: doc.id });
  revalidatePath(`/bots/${doc.botId}/edit`);
}
