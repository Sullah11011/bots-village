import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { encryptSecret } from "@/lib/crypto";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";

const createSchema = z.object({
  provider: z.enum(["OPENAI", "ANTHROPIC", "HUGGINGFACE"]),
  label: z.string().trim().min(1).max(40),
  apiKey: z.string().trim().min(8).max(300),
});

// Responses never include encrypted or plain keys, only a hint with the last 4 characters.
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const keys = await prisma.aPIConfiguration.findMany({
    where: { userId: session.user.id },
    select: { id: true, provider: true, label: true, keyHint: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ keys });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`apikey:${session.user.id}`, 20, 60 * 60_000).ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  const { provider, label, apiKey } = parsed.data;

  try {
    const row = await prisma.aPIConfiguration.create({
      data: { userId: session.user.id, provider, label, encryptedKey: encryptSecret(apiKey), keyHint: apiKey.slice(-4) },
      select: { id: true },
    });
    await audit({ userId: session.user.id, action: "apikey.create", entity: "APIConfiguration", entityId: row.id, meta: { provider } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e: unknown) {
    if (typeof e === "object" && e && "code" in e && e.code === "P2002") {
      return NextResponse.json({ error: "You already have a key with this provider and label." }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "Could not save the key." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const { count } = await prisma.aPIConfiguration.deleteMany({ where: { id, userId: session.user.id } });
  if (!count) return NextResponse.json({ error: "Not found." }, { status: 404 });
  await audit({ userId: session.user.id, action: "apikey.delete", entity: "APIConfiguration", entityId: id });
  return NextResponse.json({ ok: true });
}
