import { auth } from "@/auth";
import { BUILDINGS } from "@/lib/village-data";
import { listVisibleBots } from "@/lib/bots";
import VillageExplorer from "@/components/village/VillageExplorer";

export const metadata = { title: "Village · Bots Village" };

export default async function VillagePage() {
  const session = await auth();
  const bots = await listVisibleBots(session!.user.id);

  const botsByBuilding = Object.fromEntries(
    BUILDINGS.map((b) => [
      b.id,
      bots.filter((bot) => b.botSlugs.includes(bot.slug) || (b.includeCustom && bot.isMine)),
    ])
  );

  return (
    <>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-white">The Village</h1>
        <p className="mt-1 max-w-[60ch] text-sm text-slate-400">
          Each building is a department of AI agents. Select one to meet the bots inside.
        </p>
      </div>
      <VillageExplorer buildings={BUILDINGS} botsByBuilding={botsByBuilding} />
    </>
  );
}
