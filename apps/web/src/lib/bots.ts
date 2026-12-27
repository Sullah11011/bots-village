import type { Prisma } from "@bots-village/db";
import { prisma } from "@/lib/db";

export type UiStatus = "online" | "working" | "offline";

export interface BotSummary {
  id: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  personality: string;
  skills: string[];
  capabilities: string[];
  avatarColor: string;
  status: UiStatus;
  isBuiltIn: boolean;
  isMine: boolean;
  categorySlug: string | null;
  categoryName: string | null;
}

export interface BotDetail extends BotSummary {
  provider: string;
  model: string;
  /** Only included for built-in bots and the bot's owner. */
  systemPrompt: string | null;
}

const select = {
  id: true, slug: true, name: true, title: true, description: true, personality: true,
  skills: true, capabilities: true, avatarColor: true, status: true, isBuiltIn: true, ownerId: true,
  provider: true, model: true, systemPrompt: true,
  category: { select: { slug: true, name: true } },
} satisfies Prisma.BotSelect;

type Row = Prisma.BotGetPayload<{ select: typeof select }>;

/** A user can see public bots and their own bots. */
export function visibleTo(userId: string): Prisma.BotWhereInput {
  return { OR: [{ isPublic: true }, { ownerId: userId }] };
}

function toSummary(r: Row, userId: string): BotSummary {
  return {
    id: r.id, slug: r.slug, name: r.name, title: r.title || r.category?.name || "Custom bot",
    description: r.description, personality: r.personality, skills: r.skills, capabilities: r.capabilities,
    avatarColor: r.avatarColor, status: r.status.toLowerCase() as UiStatus, isBuiltIn: r.isBuiltIn,
    isMine: r.ownerId === userId, categorySlug: r.category?.slug ?? null, categoryName: r.category?.name ?? null,
  };
}

export async function listVisibleBots(userId: string): Promise<BotSummary[]> {
  const rows = await prisma.bot.findMany({ where: visibleTo(userId), select, orderBy: [{ isBuiltIn: "desc" }, { name: "asc" }] });
  return rows.map((r) => toSummary(r, userId));
}

export async function listCategories() {
  return prisma.botCategory.findMany({ select: { slug: true, name: true }, orderBy: { name: "asc" } });
}

export async function getVisibleBot(slug: string, userId: string): Promise<BotDetail | null> {
  const r = await prisma.bot.findFirst({ where: { slug, ...visibleTo(userId) }, select });
  if (!r) return null;
  const canSeePrompt = r.isBuiltIn || r.ownerId === userId;
  return { ...toSummary(r, userId), provider: r.provider, model: r.model, systemPrompt: canSeePrompt ? r.systemPrompt : null };
}
