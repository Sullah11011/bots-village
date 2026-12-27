import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import BotForm from "@/components/creator/BotForm";
import KnowledgePanel from "@/components/creator/KnowledgePanel";
import { updateBot } from "../../actions";

export const metadata = { title: "Edit bot · Bots Village" };

export default async function EditBotPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const session = await auth();
  const userId = session!.user.id;

  const [bot, apiKeys] = await Promise.all([
    prisma.bot.findFirst({
      where: { id, ownerId: userId, isBuiltIn: false },
      select: {
        name: true, title: true, description: true, personality: true, systemPrompt: true, provider: true, model: true,
        skills: true, capabilities: true, avatarColor: true, apiConfigId: true, isPublic: true,
        documents: { select: { id: true, filename: true, sizeBytes: true }, orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.aPIConfiguration.findMany({ where: { userId }, select: { id: true, provider: true, label: true, keyHint: true } }),
  ]);
  if (!bot) notFound();

  return (
    <>
      <h1 className="font-display text-2xl font-semibold text-white">Edit {bot.name}</h1>
      {created && <p role="status" className="mb-4 mt-2 text-sm text-emerald-300">Bot created. Review the details, then add knowledge below if you want.</p>}
      <div className="mt-5">
        <BotForm action={updateBot.bind(null, id)} apiKeys={apiKeys} submitLabel="Save changes"
          defaults={{
            name: bot.name, title: bot.title, description: bot.description, personality: bot.personality,
            systemPrompt: bot.systemPrompt, provider: bot.provider, model: bot.model, skills: bot.skills.join(", "),
            capabilities: bot.capabilities.join("\n"), avatarColor: bot.avatarColor, apiConfigId: bot.apiConfigId ?? "",
            isPublic: bot.isPublic ? "on" : "",
          }} />
      </div>
      <KnowledgePanel botId={id} docs={bot.documents} />
    </>
  );
}
