import { auth } from "@/auth";
import { listCategories, listVisibleBots } from "@/lib/bots";
import MarketplaceBrowser from "@/components/marketplace/MarketplaceBrowser";

export const metadata = { title: "Marketplace · Bots Village" };

export default async function MarketplacePage() {
  const session = await auth();
  const [bots, categories] = await Promise.all([listVisibleBots(session!.user.id), listCategories()]);

  return (
    <>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-white">Marketplace</h1>
        <p className="mt-1 max-w-[60ch] text-sm text-slate-400">Find a bot for the job, read what it can do, and start a conversation.</p>
      </div>
      <MarketplaceBrowser bots={bots} categories={categories} />
    </>
  );
}
