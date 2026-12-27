import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import BotAvatar from "@/components/bots/BotAvatar";

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const session = await auth();
  const convo = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: session!.user.id },
    select: { title: true, bot: { select: { name: true, title: true, avatarColor: true } } },
  });
  if (!convo) notFound();

  return (
    <div className="max-w-xl">
      <header className="glass flex items-center gap-3 rounded-2xl p-4">
        <BotAvatar name={convo.bot.name} color={convo.bot.avatarColor} />
        <div>
          <h1 className="font-display text-lg font-semibold text-white">{convo.bot.name}</h1>
          <p className="text-xs text-slate-400">{convo.bot.title}</p>
        </div>
      </header>
      <p className="glass mt-4 rounded-2xl p-5 text-sm text-slate-300">
        Your conversation is saved. Messaging, history and file uploads arrive in Phase 6.
      </p>
    </div>
  );
}
