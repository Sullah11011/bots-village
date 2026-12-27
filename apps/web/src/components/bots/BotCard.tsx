import Link from "next/link";
import type { BotSummary } from "@/lib/bots";
import BotAvatar from "./BotAvatar";
import StatusBadge from "./StatusBadge";

export default function BotCard({ bot }: { bot: BotSummary }) {
  return (
    <Link href={`/marketplace/${bot.slug}`}
      className="glass focus-ring group flex h-full flex-col rounded-2xl p-4 transition-colors hover:border-violet/50">
      <div className="flex items-center gap-3">
        <BotAvatar name={bot.name} color={bot.avatarColor} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold text-white">{bot.name}</p>
          <p className="truncate text-xs text-slate-400">{bot.title}</p>
        </div>
        <StatusBadge status={bot.status} />
      </div>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-400">{bot.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {bot.skills.slice(0, 3).map((k) => (
          <span key={k} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">{k}</span>
        ))}
        {bot.isMine && <span className="rounded-md bg-violet/20 px-2 py-0.5 text-[11px] text-violet-soft">Yours</span>}
      </div>
    </Link>
  );
}
