export default function BotAvatar({ name, color, size = 44 }: { name: string; color: string; size?: number }) {
  return (
    <div
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-display font-semibold text-void"
      style={{ width: size, height: size, fontSize: size * 0.34, background: `linear-gradient(135deg, ${color}, #8b5cf6)` }}
    >
      {name.slice(0, 2)}
    </div>
  );
}
