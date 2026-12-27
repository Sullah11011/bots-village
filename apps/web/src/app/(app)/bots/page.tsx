import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import BotAvatar from "@/components/bots/BotAvatar";
import StatusBadge from "@/components/bots/StatusBadge";
import DeleteBotButton from "@/components/creator/DeleteBotButton";
import DuplicateButton from "@/components/creator/DuplicateButton";
import { deleteBot, duplicateBot } from "./actions";

export const metadata = { title: "My bots · Bots Village" };

export default async function MyBotsPage() {
  const session = await auth();
  const bots = await prisma.bot.findMany({
    where: { ownerId: session!.user.id },
    select: { id: true, name: true, title: true, description: true, avatarColor: true, status: true, isPublic: true, provider: true, model: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">My bots</h1>
          <p className="mt-1 text-sm text-slate-400">Bots you created. Copy a built-in bot from the marketplace to start from a proven setup.</p>
        </div>
        <Link href="/bots/new" className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white">
          <Plus className="h-4 w-4" aria-hidden /> Create bot
        </Link>
      </div>

      {bots.length === 0 ? (
        <div className="glass max-w-lg rounded-2xl p-6">
          <p className="text-sm text-slate-300">You haven't created a bot yet.</p>
          <div className="mt-3 flex gap-2">
            <Link href="/bots/new" className="focus-ring rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white">Create a bot</Link>
            <Link href="/marketplace" className="focus-ring rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200">Browse the marketplace</Link>
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
          {bots.map((b) => (
            <li key={b.id} className="glass flex flex-wrap items-center gap-4 rounded-2xl p-4">
              <BotAvatar name={b.name} color={b.avatarColor} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-white">{b.name}
                  {b.isPublic && <span className="ml-2 rounded-md bg-cyan/10 px-2 py-0.5 text-[11px] font-normal text-cyan-soft">In marketplace</span>}
                </p>
                <p className="truncate text-xs text-slate-400">{b.title || "Custom bot"} · {b.provider.toLowerCase()} · {b.model}</p>
              </div>
              <StatusBadge status={b.status.toLowerCase() as "online" | "working" | "offline"} />
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/bots/${b.id}/edit`} className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5">
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Link>
                <form action={duplicateBot.bind(null, b.id)}><DuplicateButton /></form>
                <DeleteBotButton name={b.name} action={deleteBot.bind(null, b.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
