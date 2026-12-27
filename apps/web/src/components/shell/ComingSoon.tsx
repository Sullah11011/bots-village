import { Hammer } from "lucide-react";

export default function ComingSoon({ title, phase, note }: { title: string; phase: number; note: string }) {
  return (
    <div className="glass mx-auto mt-10 max-w-lg rounded-2xl p-8 text-center">
      <Hammer className="mx-auto h-7 w-7 text-violet-soft" aria-hidden />
      <h1 className="mt-3 font-display text-xl font-semibold text-white">{title}</h1>
      <p className="mt-2 text-sm text-slate-400">{note}</p>
      <p className="mt-4 text-xs text-slate-500">Built in Phase {phase}.</p>
    </div>
  );
}
