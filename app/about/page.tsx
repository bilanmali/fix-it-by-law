import type { Metadata } from "next";
import Link from "next/link";

// Stand-in text adapted from the mockup. Sagal's text replaces it.
export const metadata: Metadata = { title: "About | Fix it by Law" };

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <h1 className="mb-3 text-4xl font-black">About Fix it by Law</h1>
      <p className="mb-8 max-w-2xl text-lg text-zinc-700">
        Fix it by Law is a free tool for social housing tenants in London and England living with damp
        and mould. It helps you understand your rights under Awaab&apos;s Law and take the next step.
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-zinc-300 bg-white p-6">
          <h2 className="mb-3 text-xl font-extrabold">What we do</h2>
          <p className="text-zinc-800">
            We turn long legal wording into three things you can use: a clear answer on whether the
            law covers you, a list of who to contact and in what order, and a letter you can send
            today. Each one shows its sources, so you can check them yourself.
          </p>
        </section>
        <section className="rounded-2xl border border-zinc-300 bg-white p-6">
          <h2 className="mb-3 text-xl font-extrabold">What we are not</h2>
          <p className="text-zinc-800">
            Fix it by Law gives general legal information, not legal advice. We don&apos;t contact
            your landlord for you and we can&apos;t force a repair. If your situation is urgent or
            complicated, the free services on our{" "}
            <Link href="/support" className="underline">
              Support page
            </Link>{" "}
            can advise on your case.
          </p>
        </section>
        <section className="rounded-2xl border border-zinc-300 bg-white p-6 md:col-span-2">
          <h2 className="mb-3 text-xl font-extrabold">Why Awaab&apos;s Law exists</h2>
          <p className="text-zinc-800">
            The law is named after Awaab Ishak, a two-year-old who died in 2020 from a lung condition
            caused by mould in his home. His family reported the mould to their social landlord many
            times, but it was not fixed. Since 27 October 2025, social landlords in England must fix
            damp and mould within set deadlines.
          </p>
        </section>
      </div>
    </main>
  );
}
