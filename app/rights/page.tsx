import type { Metadata } from "next";

// Stand-in text adapted from the mockup and the GOV.UK tenant guidance. Sagal's text replaces it.
export const metadata: Metadata = { title: "Your rights | Fix it by Law" };

const deadlines = [
  {
    when: "10 working days",
    title: "To investigate",
    text: "After you report significant damp or mould, your landlord must investigate within 10 working days.",
  },
  {
    when: "3 working days",
    title: "Written summary",
    text: "Once the investigation finishes, you must get a written summary of what they found and what happens next.",
  },
  {
    when: "5 working days",
    title: "Make it safe",
    text: "Your landlord must make your home safe within 5 working days of the investigation finishing.",
  },
  {
    when: "24 hours",
    title: "Emergencies",
    text: "Emergency hazards must be investigated and made safe within 24 hours. If your home can't be made safe in time, your landlord must offer you somewhere else to stay.",
  },
];

export default function RightsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <h1 className="mb-3 text-4xl font-black">Your rights under Awaab&apos;s Law</h1>
      <p className="mb-8 max-w-2xl text-lg text-zinc-700">
        Since 27 October 2025, social landlords in England must follow strict deadlines when damp
        and mould is reported. These are legal duties, not targets.
      </p>

      <div className="grid overflow-hidden rounded-2xl border border-zinc-300 bg-white sm:grid-cols-2 lg:grid-cols-4">
        {deadlines.map((deadline) => (
          <div key={deadline.title} className="border-zinc-300 p-5 [&:not(:first-child)]:border-t lg:[&:not(:first-child)]:border-l lg:[&:not(:first-child)]:border-t-0">
            <p className="mb-2 text-2xl italic">{deadline.when}</p>
            <p className="mb-1 font-bold">{deadline.title}</p>
            <p className="text-sm text-zinc-800">{deadline.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-zinc-700">
        Source:{" "}
        <a
          href="https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Awaab&apos;s Law: Guidance for tenants in social housing (GOV.UK)
        </a>
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-zinc-300 bg-white p-6">
          <h2 className="mb-3 text-xl font-extrabold">Who the law covers</h2>
          <ul className="list-disc space-y-2 pl-5 text-zinc-800">
            <li>Social housing tenants: council and housing association homes in England.</li>
            <li>Significant damp and mould, and all emergency hazards.</li>
            <li>
              From 30 November 2026, Awaab&apos;s Law will also cover more types of hazard, such as
              excess cold and excess heat.
            </li>
          </ul>
        </section>
        <section className="rounded-2xl border border-zinc-300 bg-white p-6">
          <h2 className="mb-3 text-xl font-extrabold">If you rent privately</h2>
          <p className="text-zinc-800">
            Awaab&apos;s Law doesn&apos;t cover private renting yet, but you still have rights. Your
            landlord must keep your home fit to live in under the Homes (Fitness for Human
            Habitation) Act 2018 and section 11 of the Landlord and Tenant Act 1985. Your
            council&apos;s environmental health team can inspect your home and order repairs.
          </p>
        </section>
      </div>
    </main>
  );
}
