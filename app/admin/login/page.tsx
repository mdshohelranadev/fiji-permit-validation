"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"loading" | "setup" | "login">("loading");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/setup")
      .then((r) => r.json())
      .then((d) => setMode(d.exists ? "login" : "setup"))
      .catch(() => setMode("login"));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const url = mode === "setup" ? "/api/admin/setup" : "/api/admin/login";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    router.push("/admin/dashboard");
  }

  return (
    <main className="min-h-screen">
      <header className="bg-white/90">
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-3 px-4 py-5">
          <span className="h-12 w-px bg-slate-800" aria-hidden="true" />
          <h1 className="text-[19px] font-bold text-[#0a1c48] sm:text-[24px]">
            Ministry of Immigration - Fiji
          </h1>
        </div>
      </header>
      <section className="navy-bg px-4 py-8 text-center text-white">
        <h2 className="text-[26px] font-bold">Admin Login</h2>
        <p className="mt-2 text-white/85">Sign in to manage permits.</p>
      </section>

      <div className="mx-auto max-w-md px-4 pb-16">
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white px-6 py-8 shadow-sm">
          {mode === "loading" ? (
            <p className="text-center text-slate-500">Loading…</p>
          ) : (
            <form onSubmit={submit}>
              <h3 className="text-[20px] font-bold text-slate-900">
                {mode === "setup" ? "Create Admin Account" : "Admin Login"}
              </h3>
              {mode === "setup" && (
                <p className="mt-2 text-[14px] leading-relaxed text-slate-500">
                  No admin account exists yet. Create the first admin username
                  and password. There are no default credentials.
                </p>
              )}
              <label className="mt-6 block text-[15px] font-semibold text-slate-900">
                Username
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-2 w-full rounded-2xl bg-[#f1f3f5] px-4 py-3 outline-none"
                autoComplete="username"
              />
              <label className="mt-5 block text-[15px] font-semibold text-slate-900">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-2xl bg-[#f1f3f5] px-4 py-3 outline-none"
                autoComplete={mode === "setup" ? "new-password" : "current-password"}
              />
              {mode === "setup" && (
                <p className="mt-2 text-[13px] text-slate-500">
                  Password needs at least 8 characters.
                </p>
              )}
              {error && <p className="mt-4 text-[14px] text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={busy}
                className="navy-bg mt-7 w-full rounded-full py-3.5 text-[17px] font-bold text-white disabled:opacity-70"
              >
                {busy
                  ? "Please wait…"
                  : mode === "setup"
                    ? "Create Admin Account"
                    : "Log In"}
              </button>
            </form>
          )}
          <p className="mt-6 text-center text-[13px] text-slate-500">
            <Link href="/FIDPortal/view-permit-letter" className="underline underline-offset-2">
              ← Back to validation page
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
