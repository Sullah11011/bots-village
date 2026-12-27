"use client";

import clsx from "clsx";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { BotSummary } from "@/lib/bots";
import BotCard from "@/components/bots/BotCard";

interface Props { bots: BotSummary[]; categories: { slug: string; name: string }[] }

export default function MarketplaceBrowser({ bots, categories }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all"); // "all" | "mine" | category slug

  const hasMine = bots.some((b) => b.isMine);
  const chips = [
    { id: "all", label: "All" },
    ...categories.map((c) => ({ id: c.slug, label: c.name })),
    ...(hasMine ? [{ id: "mine", label: "My bots" }] : []),
  ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bots.filter((b) => {
      if (filter === "mine" && !b.isMine) return false;
      if (filter !== "all" && filter !== "mine" && b.categorySlug !== filter) return false;
      if (!q) return true;
      return [b.name, b.title, b.description, ...b.skills].some((t) => t.toLowerCase().includes(q));
    });
  }, [bots, query, filter]);

  return (
    <div>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          aria-label="Search bots" placeholder="Search by name, role or skill"
          className="focus-ring w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {chips.map((c) => (
          <button key={c.id} onClick={() => setFilter(c.id)} aria-pressed={filter === c.id}
            className={clsx("focus-ring rounded-full border px-3 py-1 text-sm transition-colors",
              filter === c.id ? "border-cyan/60 bg-cyan/10 text-cyan-soft" : "border-white/10 text-slate-400 hover:text-slate-200")}>
            {c.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-500" aria-live="polite">
        {results.length} {results.length === 1 ? "bot" : "bots"}
      </p>

      {results.length > 0 ? (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((b) => <li key={b.id}><BotCard bot={b} /></li>)}
        </ul>
      ) : (
        <div className="glass mt-3 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-300">No bots match your search.</p>
          <button onClick={() => { setQuery(""); setFilter("all"); }}
            className="focus-ring mt-3 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-cyan-soft hover:bg-white/5">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
