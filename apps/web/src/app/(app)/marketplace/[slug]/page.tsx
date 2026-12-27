import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getVisibleBot } from "@/lib/bots";
import BotAvatar from "@/components/bots/BotAvatar";
import StatusBadge from "@/components/bots/StatusBadge";
import StartChatButton from "@/components/bots/StartChatButton";
import DuplicateButton from "@/components/creator/DuplicateButton";
import { duplicateBot } from "../../bots/actions";
import { startChat } from "../actions";

export default async function BotDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const bot = await getVisibleBot(slug, session!.user.id);
  if (!bot) notFound();

  const chip = "rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-300";

  return (
    <div className="max-w-3xl">
      <Link href="/marketplace" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm text-slate-400 hover:text-slate-200">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Marketplace
      </Link>

      <header className="glass flex flex-wrap items-center gap-4 rounded-2xl p-5">
        <BotAvatar name={bot.name} color={bot.avatarColor} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold text-white">{bot.name}</h1>
          <p className="text-sm text-slate-400">{bot.title}</p>
          <div className="mt-1"><StatusBadge status={bot.status} /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bot.isMine && (
            <Link href={`/bots/${bot.id}/edit`} className="focus-ring rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5">Edit</Link>
          )}
          {(bot.isBuiltIn || bot.isMine) && (
            <form action={duplicateBot.bind(null, bot.id)}><DuplicateButton label={bot.isMine ? "Duplicate" : "Copy to my bots"} /></form>
          )}
          <form action={startChat.bind(null, bot.id)}><StartChatButton /></form>
        </div>
      </header>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className="glass rounded-2xl p-5 md:col-span-2">
          <h2 className="font-display text-base font-semibold text-white">About</h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-300">{bot.description}</p>
          <p className="mt-3 text-sm text-slate-400"><span className="text-slate-300">Personality:</span> {bot.personality}</p>
        </section>

        <section className="glass rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-white">Skills</h2>
          <div className="mt-3 flex flex-wrap gap-2">{bot.skills.map((s) => <span key={s} className={chip}>{s}</span>)}</div>
        </section>

        <section className="glass rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-white">What it can do</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {bot.capabilities.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </section>

        <section className="glass rounded-2xl p-5 md:col-span-2">
          <h2 className="font-display text-base font-semibold text-white">Model</h2>
          <p className="mt-2 text-sm text-slate-300">{bot.provider.toLowerCase()} · {bot.model}</p>
          <p className="mt-1 text-xs text-slate-500">Without a connected API key, this bot replies in clearly labeled demo mode.</p>
          {bot.systemPrompt && (
            <details className="mt-4">
              <summary className="focus-ring cursor-pointer rounded text-sm text-cyan-soft">View system instructions</summary>
              <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-black/30 p-3 text-xs leading-relaxed text-slate-300">{bot.systemPrompt}</pre>
            </details>
          )}
        </section>
      </div>
    </div>
  );
}
