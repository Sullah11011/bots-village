import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export const metadata = { title: "Chat · Bots Village" };

export default async function ChatIndexPage() {
  const session = await auth();
  const conversations = await prisma.conversation.findMany({
    where: { userId: session!.user.id },
    select: { id: true, title: true, updatedAt: true, bot: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return (
    <>
      <h1 className="mb-5 font-display text-2xl font-semibold text-white">Chats</h1>
      {conversations.length === 0 ? (
        <div className="glass max-w-lg rounded-2xl p-6">
          <p className="text-sm text-slate-300">You haven't started a conversation yet.</p>
          <Link href="/marketplace" className="focus-ring mt-3 inline-block rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white">Find a bot</Link>
        </div>
      ) : (
        <ul className="max-w-xl divide-y divide-white/10 rounded-2xl border border-white/10">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link href={`/chat/${c.id}`} className="focus-ring flex items-center justify-between px-4 py-3 text-sm hover:bg-white/5">
                <span className="text-slate-200">{c.title} <span className="text-slate-500">with {c.bot.name}</span></span>
                <span className="text-xs text-slate-500">{c.updatedAt.toLocaleDateString("en-US")}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
