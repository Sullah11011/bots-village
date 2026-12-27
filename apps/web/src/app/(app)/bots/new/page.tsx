import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import BotForm from "@/components/creator/BotForm";
import { AVATAR_COLORS } from "@/lib/bot-options";
import { createBot } from "../actions";

export const metadata = { title: "Create a bot · Bots Village" };

export default async function NewBotPage() {
  const session = await auth();
  const apiKeys = await prisma.aPIConfiguration.findMany({
    where: { userId: session!.user.id }, select: { id: true, provider: true, label: true, keyHint: true },
  });

  return (
    <>
      <h1 className="font-display text-2xl font-semibold text-white">Create a bot</h1>
      <p className="mb-5 mt-1 text-sm text-slate-400">After saving, you can add knowledge documents.</p>
      <BotForm action={createBot} apiKeys={apiKeys} submitLabel="Create bot"
        defaults={{ provider: "ANTHROPIC", avatarColor: AVATAR_COLORS[0], model: "claude-sonnet-5-5" }} />
    </>
  );
}
