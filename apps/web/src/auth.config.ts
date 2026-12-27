import type { NextAuthConfig } from "next-auth";

// Edge-safe config (no database or argon2 imports). Used by middleware.
const AUTH_PAGES = ["/login", "/register"];

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const path = nextUrl.pathname;
      const loggedIn = !!auth?.user;

      if (AUTH_PAGES.includes(path)) {
        return loggedIn ? Response.redirect(new URL("/village", nextUrl)) : true;
      }
      if (path.startsWith("/api/") && !loggedIn) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (path.startsWith("/admin")) return auth?.user?.role === "ADMIN";
      return loggedIn;
    },
    jwt({ token, user }) {
      if (user) { token.id = user.id; token.role = user.role; }
      return token;
    },
    session({ session, token }) {
      const t = token as { id?: string; role?: "USER" | "ADMIN" };
      session.user.id = t.id as string;
      session.user.role = t.role ?? "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;
