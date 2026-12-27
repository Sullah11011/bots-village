"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BarChart3, Castle, ListChecks, MessageSquare, Bot as BotIcon, Settings, Store } from "lucide-react";

const NAV = [
  { href: "/village", label: "Village", icon: Castle },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/bots", label: "My bots", icon: BotIcon },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/tasks", label: "Tasks", icon: ListChecks },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Main" className="glass fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-y-0 border-l-0 p-4 md:flex">
        <Link href="/village" className="focus-ring mb-8 flex items-center gap-2 rounded-lg px-2 py-1">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet to-cyan font-display text-sm font-bold text-void">B</span>
          <span className="font-display text-lg font-semibold tracking-tight text-white">Bots Village</span>
        </Link>
        <ul className="space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={clsx("focus-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200")}>
                  <Icon className={clsx("h-4 w-4", active && "text-cyan")} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Main" className="glass fixed inset-x-0 bottom-0 z-20 flex justify-around border-x-0 border-b-0 px-1 py-2 md:hidden">
        {NAV.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={clsx("focus-ring flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px]", active ? "text-cyan" : "text-slate-400")}>
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
