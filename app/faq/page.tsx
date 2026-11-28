import type { Metadata } from "next";

// Stand-in text adapted from the mockup. Sagal's text replaces it.
export const metadata: Metadata = { title: "FAQ | Fix it by Law" };

const questions = [
  {
    question: "Do I need an account to use Fix it by Law?",
    answer:
      "No. Checking whether the law covers you, finding who to contact and writing a letter are all open to everyone.",
  },
  {
    question: "Is this legal advice?",
    answer:
      "No. It's general legal information in plain English, with the source shown for every answer so you can check it. For advice on your situation, contact Shelter or Citizens Advice. Both are free.",
  },
  {
    question: "I rent privately. Does Awaab's Law help me?",
    answer:
      "Not yet. It currently applies to social housing only. But private landlords must still keep your home fit to live in, and your council's environmental health team can inspect your home and order repairs.",
  },
  {
    question: "My landlord says the mould is my fault. What now?",
    answer:
      "Your landlord should investigate properly before deciding what is causing damp and mould. They shouldn't blame how you live without checking for leaks, ventilation or problems with the building. Keep photos and dates, and use your landlord's complaints process if nothing changes.",
  },
  {
    question: "What evidence should I keep?",
    answer:
      "Dated photos of the damp and mould, copies of every message or letter to your landlord, and a note of when you reported it, how, and who to.",
  },
  {
    question: "What if it's an emergency?",
    answer:
      "Emergency hazards must be made safe within 24 hours. Phone your landlord's emergency repairs line straight away rather than writing. If someone is unwell, call NHS 111, or 999 in an emergency.",
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <h1 className="mb-8 text-4xl font-black">Frequently asked questions</h1>
      <div className="space-y-3">
        {questions.map((item) => (
          <details key={item.question} className="rounded-xl border border-zinc-300 bg-white">
            <summary className="flex min-h-11 cursor-pointer items-center px-5 py-4 text-lg font-bold">
              {item.question}
            </summary>
            <p className="max-w-3xl px-5 pb-5 text-zinc-800">{item.answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
