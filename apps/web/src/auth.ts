import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { hash, verify } from "@node-rs/argon2";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const credentialsSchema = z.object({
  email: z.string().email().max(254).transform((e) => e.toLowerCase()),
  password: z.string().min(1).max(128),
});

// Verified against when the email is unknown, so response time doesn't reveal which emails exist.
const dummyHash = hash("not-a-real-password");

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        if (!rateLimit(`login:${email}`, 8, 15 * 60_000).ok) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = await verify(user?.passwordHash ?? (await dummyHash), password);
        if (!user || !valid) {
          await audit({ action: "auth.login_failed", meta: { email } });
          return null;
        }
        await audit({ userId: user.id, action: "auth.login" });
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});
