import type { Metadata } from "next";

// Stand-in text adapted from the mockup. Sagal's text replaces it.
export const metadata: Metadata = { title: "Support | Fix it by Law" };

const supportLinks = [
  {
    name: "Shelter",
    text: "Free housing advice, a helpline and local advisers, including on damp and mould.",
    href: "https://england.shelter.org.uk",
    label: "shelter.org.uk",
  },
  {
    name: "Citizens Advice",
    text: "Free, independent advice on repairs, complaints and taking action against a landlord.",
    href: "https://www.citizensadvice.org.uk",
    label: "citizensadvice.org.uk",
  },
  {
    name: "Housing Ombudsman Service",
    text: "Free and impartial. Investigates complaints about social landlords once you've been through their complaints process.",
    href: "https://www.housing-ombudsman.org.uk",
    label: "housing-ombudsman.org.uk",
  },
  {
    name: "GOV.UK: Awaab's Law guidance for tenants",
    text: "The official guidance on what social landlords must do, and by when.",
    href: "https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing",
    label: "gov.uk",
  },
];

export default function SupportPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <h1 className="mb-3 text-4xl font-black">Support and further help</h1>
      <p className="mb-8 max-w-2xl text-lg text-zinc-700">
        Free, trusted organisations that can advise on your situation. If anyone in your home is
        struggling to breathe, get medical help first: call NHS 111, or 999 in an emergency.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {supportLinks.map((link) => (
          <a
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-2xl border border-zinc-300 bg-white p-6 hover:border-black"
          >
            <p className="mb-1 text-lg font-bold">{link.name}</p>
            <p className="text-zinc-800">{link.text}</p>
            <p className="mt-2 text-sm font-bold underline">{link.label} →</p>
          </a>
        ))}
      </div>
    </main>
  );
}
