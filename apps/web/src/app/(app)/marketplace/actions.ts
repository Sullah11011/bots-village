"use server";

import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { visibleTo } from "@/lib/bots";

export async function startChat(botId: string) {
  const session = await auth();
  if (!session) redirect("/login");
  if (typeof botId !== "string" || botId.length > 64) notFound();
  if (!rateLimit(`startchat:${session.user.id}`, 30, 60_000).ok) {
    throw new Error("You're starting chats too quickly. Wait a moment and try again.");
  }

  const bot = await prisma.bot.findFirst({ where: { id: botId, ...visibleTo(session.user.id) }, select: { id: true, name: true } });
  if (!bot) notFound();

  const convo = await prisma.conversation.create({
    data: { userId: session.user.id, botId: bot.id, title: `Chat with ${bot.name}` },
    select: { id: true },
  });
  await audit({ userId: session.user.id, action: "conversation.create", entity: "Conversation", entityId: convo.id });
  redirect(`/chat/${convo.id}`);
}
