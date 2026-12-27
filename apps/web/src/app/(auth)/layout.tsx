export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-violet to-cyan font-display font-bold text-void">B</span>
          <span className="font-display text-xl font-semibold text-white">Bots Village</span>
        </div>
        {children}
      </div>
    </main>
  );
}
