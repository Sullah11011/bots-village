"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      if (isRegister) {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: form.get("name"), email, password }),
        });
        if (!res.ok) {
          setError((await res.json().catch(() => null))?.error ?? "Could not create your account.");
          return;
        }
      }
      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) {
        setError("Email or password is incorrect.");
        return;
      }
      router.push("/village");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const field = "focus-ring w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500";

  return (
    <form onSubmit={onSubmit} className="glass space-y-4 rounded-2xl p-6" noValidate>
      <h1 className="font-display text-xl font-semibold text-white">{isRegister ? "Create your account" : "Sign in"}</h1>

      {isRegister && (
        <label className="block text-sm text-slate-300">Name
          <input name="name" required minLength={2} maxLength={60} autoComplete="name" className={`${field} mt-1`} />
        </label>
      )}
      <label className="block text-sm text-slate-300">Email
        <input name="email" type="email" required autoComplete="email" className={`${field} mt-1`} />
      </label>
      <label className="block text-sm text-slate-300">Password
        <input name="password" type="password" required minLength={isRegister ? 10 : 1} maxLength={128}
          autoComplete={isRegister ? "new-password" : "current-password"} className={`${field} mt-1`} />
        {isRegister && <span className="mt-1 block text-xs text-slate-500">At least 10 characters.</span>}
      </label>

      {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      <button disabled={busy} className="focus-ring w-full rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
        {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-slate-400">
        {isRegister ? "Already have an account? " : "New here? "}
        <Link href={isRegister ? "/login" : "/register"} className="focus-ring rounded text-cyan underline-offset-2 hover:underline">
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
