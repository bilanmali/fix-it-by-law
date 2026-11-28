"use client";

// Register: name, email, password and borough. Saved with the account in Supabase.

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";
import { londonBoroughs } from "@/app/lib/londonBoroughs";

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [borough, setBorough] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage("");
    if (!supabase) {
      setErrorMessage("Accounts aren't set up yet.");
      return;
    }
    if (!name.trim() || !email.trim() || !borough) {
      setErrorMessage("Please fill in all the questions.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Your password needs at least 8 characters.");
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim(), borough } },
    });
    setIsLoading(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    router.push("/portal");
  }

  return (
    <main className="mx-auto w-full max-w-md px-5 py-12">
      <h1 className="mb-2 text-3xl font-black">Create a free account</h1>
      <p className="mb-6 text-zinc-700">
        You only need an account to save your letter and track your case. All the tools work without
        one.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-2 block font-bold">Your name</label>
          <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block font-bold">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block font-bold">
            Password
            <span className="block text-sm font-normal text-zinc-700">At least 8 characters.</span>
          </label>
          <input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="registerBorough" className="mb-2 block font-bold">Your London borough</label>
          <select id="registerBorough" value={borough} onChange={(e) => setBorough(e.target.value)} className={inputClass}>
            <option value="">Choose your borough...</option>
            {londonBoroughs.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
        {errorMessage && <p className="rounded-lg border border-zinc-400 bg-zinc-100 p-3">{errorMessage}</p>}
        <button type="submit" disabled={isLoading} className="min-h-11 w-full rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60">
          {isLoading ? "Creating your account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="font-bold underline">Log in</Link>
      </p>
    </main>
  );
}
