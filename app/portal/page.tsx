"use client";

// Portal: your case status, next step, case details and saved letter.
// The case is saved with the account (Supabase user data) from Box 3's "Save to my account" button.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, type SavedCase } from "@/app/lib/supabase";

type Account = { name: string; email: string; borough: string; savedCase: SavedCase | null };

export default function PortalPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (user) {
        setAccount({
          name: user.user_metadata?.name ?? "",
          email: user.email ?? "",
          borough: user.user_metadata?.borough ?? "",
          savedCase: user.user_metadata?.savedCase ?? null,
        });
      }
      setIsLoading(false);
    });
  }, []);

  async function logOut() {
    await supabase?.auth.signOut();
    router.push("/");
  }

  if (!supabase) {
    return <main className="mx-auto w-full max-w-3xl px-5 py-12">Accounts aren&apos;t set up yet.</main>;
  }
  if (isLoading) {
    return <main className="mx-auto w-full max-w-3xl px-5 py-12 text-zinc-700">Loading your account...</main>;
  }
  if (!account) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-12">
        <h1 className="mb-3 text-3xl font-black">Your account</h1>
        <p className="mb-4">Please log in to see your case.</p>
        <Link href="/login" className="font-bold underline">Log in</Link> or{" "}
        <Link href="/register" className="font-bold underline">create a free account</Link>
      </main>
    );
  }

  const savedCase = account.savedCase;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Hello{account.name ? `, ${account.name}` : ""}</h1>
          <p className="text-zinc-700">
            {account.email}
            {account.borough && ` · ${account.borough}`}
          </p>
        </div>
        <button type="button" onClick={logOut} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
          Log out
        </button>
      </div>

      {!savedCase ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-6">
          <h2 className="mb-2 text-xl font-extrabold">No case saved yet</h2>
          <p className="mb-3 text-zinc-700">
            Use the three steps on the home page, then click &quot;Save to my account&quot; under your
            letter.
          </p>
          <Link href="/#box1" className="font-bold underline">Start at step 1</Link>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-2xl border border-zinc-300 bg-white p-6">
            <p className="mb-1 font-mono text-xs uppercase tracking-wider text-zinc-700">Status</p>
            <p className="mb-4 text-xl font-extrabold">{savedCase.status}</p>
            <p className="mb-1 font-mono text-xs uppercase tracking-wider text-zinc-700">Your next step</p>
            <p className="text-lg">{savedCase.nextStep}</p>
          </section>

          <section className="rounded-2xl border border-zinc-300 bg-white p-6">
            <h2 className="mb-3 text-xl font-extrabold">Case details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
              <dt className="font-bold">Landlord</dt>
              <dd>{savedCase.landlordName}</dd>
              <dt className="font-bold">Letter</dt>
              <dd>{savedCase.letterType.charAt(0).toUpperCase() + savedCase.letterType.slice(1)}</dd>
              <dt className="font-bold">Saved on</dt>
              <dd>{savedCase.savedOn}</dd>
            </dl>
          </section>

          <section className="rounded-2xl border border-zinc-300 bg-white p-6">
            <h2 className="mb-3 text-xl font-extrabold">Your saved letter</h2>
            <pre className="whitespace-pre-wrap rounded-md border border-zinc-300 bg-zinc-50 p-5 font-serif leading-relaxed">
              {savedCase.letter}
            </pre>
          </section>
        </div>
      )}
    </main>
  );
}
