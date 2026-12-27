import Link from "next/link";
import { ArrowUpRight, MousePointerClick } from "lucide-react";
import type { Building } from "@/lib/village-data";
import type { BotSummary } from "@/lib/bots";
import BotAvatar from "@/components/bots/BotAvatar";
import StatusBadge from "@/components/bots/StatusBadge";

function BotRow({ bot }: { bot: BotSummary }) {
  return (
    <li>
      <Link href={`/marketplace/${bot.slug}`} className="glass focus-ring block rounded-xl p-3 transition-colors hover:border-violet/50">
        <div className="flex items-center gap-3">
          <BotAvatar name={bot.name} color={bot.avatarColor} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-semibold text-white">{bot.name}</p>
            <p className="truncate text-xs text-slate-400">{bot.title}</p>
          </div>
          <StatusBadge status={bot.status} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">{bot.personality}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {bot.skills.map((k) => (
            <span key={k} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">{k}</span>
          ))}
        </div>
      </Link>
    </li>
  );
}

export default function BuildingPanel({ building, bots }: { building: Building | null; bots: BotSummary[] }) {
  if (!building) {
    return (
      <aside className="glass flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center">
        <MousePointerClick className="h-7 w-7 text-cyan" aria-hidden />
        <p className="font-display text-base text-white">Choose a building</p>
        <p className="max-w-[24ch] text-sm text-slate-400">Select any building on the map to see the bots that work there.</p>
      </aside>
    );
  }

  return (
    <aside className="glass rounded-2xl p-5 shadow-glow" aria-live="polite">
      <h2 className="font-display text-lg font-semibold text-white">{building.name}</h2>
      <p className="mt-1 text-sm text-slate-400">{building.blurb}</p>

      {bots.length > 0 && <ul className="mt-4 space-y-3">{bots.map((b) => <BotRow key={b.id} bot={b} />)}</ul>}
      {bots.length === 0 && !building.href && (
        <p className="mt-4 text-sm text-slate-500">No bots are working here yet.</p>
      )}

      {building.href && (
        <Link href={building.href} className="focus-ring mt-5 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white">
          {building.hrefLabel} <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </aside>
  );
}
