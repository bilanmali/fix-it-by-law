"use client";

// Log in with email and password. No "forgot password" for now.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage("");
    if (!supabase) {
      setErrorMessage("Accounts aren't set up yet.");
      return;
    }
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setIsLoading(false);
    if (error) {
      setErrorMessage("That email and password don't match. Please try again.");
      return;
    }
    router.push("/portal");
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-12">
      <h1 className="mb-6 text-3xl font-black">Log in</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="loginEmail" className="mb-2 block font-bold">Email</label>
          <input id="loginEmail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="loginPassword" className="mb-2 block font-bold">Password</label>
          <input id="loginPassword" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        {errorMessage && <p className="rounded-lg border border-zinc-400 bg-zinc-100 p-3">{errorMessage}</p>}
        <button type="submit" disabled={isLoading} className="min-h-11 w-full rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60">
          {isLoading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm">
        New here?{" "}
        <Link href="/register" className="font-bold underline">Create a free account</Link>
      </p>
    </main>
  );
}
