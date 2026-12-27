import { LogOut } from "lucide-react";
import { auth, signOut } from "@/auth";
import Sidebar from "@/components/shell/Sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen md:pl-60">
      <Sidebar />
      <header className="flex flex-wrap items-center justify-end gap-3 px-5 pt-4 md:px-8">
        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs text-amber-200">
          Demo mode: no AI provider connected
        </span>
        <span className="text-sm text-slate-400">{session?.user?.name}</span>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
          <button className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:bg-white/5">
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </form>
      </header>
      <main className="px-5 pb-24 pt-4 md:px-8 md:pb-10">{children}</main>
    </div>
  );
}
