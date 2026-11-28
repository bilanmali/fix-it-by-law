"use client";

// Box 1: Does Awaab's Law apply to me?
// Layout follows the mockup: questions on the left, answer on the right.
// Plain styling for now. Colours and fonts get restyled near the end.

import { useState } from "react";

type Source = { url: string; title: string };
type Box1Result = { choice: "Yes" | "No" | "Unknown"; sources: Source[] };

const rentFromOptions = ["Council", "Housing association", "Private landlord", "Not sure"];
const reportedOptions = ["Yes, I've reported it", "Not yet"];

const tenantGuidanceUrl =
  "https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing";

function PillGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 ${
              value === option ? "border-black bg-black text-white" : "border-zinc-300 bg-white"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="h-4 w-4"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Verdict({ choice, reported }: { choice: Box1Result["choice"]; reported: string }) {
  if (choice === "Yes" && reported === "Yes, I've reported it") {
    return (
      <div className="rounded-xl border border-green-700 bg-green-50 p-5">
        <p className="mb-2 font-mono text-xs uppercase tracking-wider">Answer: Yes</p>
        <p className="mb-3">
          Yes. Your landlord is a social housing provider, so Awaab&apos;s Law covers damp and mould
          reported since 27 October 2025.
        </p>
        <a href="#box2" className="font-bold underline">
          Next step: see who to contact ↓
        </a>
      </div>
    );
  }
  if (choice === "Yes") {
    return (
      <div className="rounded-xl border border-green-700 bg-green-50 p-5">
        <p className="mb-2 font-mono text-xs uppercase tracking-wider">Answer: Yes, once you report it</p>
        <p className="mb-3">
          Yes, once you report it. Awaab&apos;s Law applies to your home, but your landlord&apos;s
          deadlines only start when they know about the problem. Report it in writing.
        </p>
        <a href="#box3" className="font-bold underline">
          Next step: write a letter ↓
        </a>
      </div>
    );
  }
  if (choice === "No") {
    return (
      <div className="rounded-xl border border-blue-800 bg-blue-50 p-5">
        <p className="mb-2 font-mono text-xs uppercase tracking-wider">Answer: No</p>
        <p>
          No. Awaab&apos;s Law currently only applies to social housing, so it doesn&apos;t cover
          private renting yet. But your landlord must still keep your home fit to live in, under the
          Homes (Fitness for Human Habitation) Act 2018 and section 11 of the Landlord and Tenant Act
          1985. Your council&apos;s environmental health team can inspect your home and order repairs.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-amber-700 bg-amber-50 p-5">
      <p className="mb-2 font-mono text-xs uppercase tracking-wider">Answer: Unknown</p>
      <p>
        We could not tell whether your landlord is a social housing provider. Check your tenancy
        agreement or ask your landlord.
      </p>
    </div>
  );
}

export default function Box1() {
  const [rentFrom, setRentFrom] = useState("");
  const [reported, setReported] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Box1Result | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(null);
    setErrorMessage("");

    if (!rentFrom || !reported) {
      setErrorMessage("Please answer both questions.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/box1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rentFrom }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setResult(await response.json());
    } catch {
      setErrorMessage("Sorry, we couldn't check this right now. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="box1" className="scroll-mt-6 overflow-hidden rounded-2xl border border-zinc-300 bg-white">
      <div className="flex flex-wrap items-start gap-4 px-7 pt-6">
        <span className="text-4xl italic">1</span>
        <div className="flex-1">
          <h2 className="mb-1 text-2xl font-extrabold">Does Awaab&apos;s Law apply to me?</h2>
          <p className="text-zinc-600">
            Answer two quick questions. You get a clear yes, no or unknown, and the sources behind
            the answer, so you can check it yourself.
          </p>
        </div>
        <span className="rounded-full border border-zinc-300 px-3 py-1 font-mono text-xs text-zinc-600">
          Powered by Parallel · Decisions API
        </span>
      </div>

      <div className="mt-6 grid border-t border-zinc-300 md:grid-cols-2">
        <div className="p-7">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-600">
            Your answers
          </h3>
          <form onSubmit={handleSubmit}>
            <PillGroup
              legend="Who do you rent from?"
              name="rentFrom"
              options={rentFromOptions}
              value={rentFrom}
              onChange={setRentFrom}
            />
            <PillGroup
              legend="Have you told your landlord yet?"
              name="reported"
              options={reportedOptions}
              value={reported}
              onChange={setReported}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-11 rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60"
            >
              {isLoading ? "Checking..." : "Check my answer →"}
            </button>
            <p className="mt-4 text-sm text-zinc-600">
              <a href={tenantGuidanceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                My problem isn&apos;t damp or mould
              </a>
            </p>
            <p className="mt-2 text-sm text-zinc-600">We don&apos;t store your answers.</p>
          </form>
        </div>

        <div className="border-t border-zinc-300 bg-zinc-50 p-7 md:border-l md:border-t-0" aria-live="polite">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-600">
            Your answer
          </h3>

          {isLoading && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-600">
              Checking official sources...
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-xl border border-red-700 bg-red-50 p-5">{errorMessage}</div>
          )}

          {!isLoading && !errorMessage && !result && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-600">
              Your answer will appear here. Every answer comes with the official sources it is based
              on.
            </div>
          )}

          {!isLoading && result && (
            <>
              <Verdict choice={result.choice} reported={reported} />
              {result.sources.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-widest text-zinc-600">
                    Sources for this answer
                  </h4>
                  <ul>
                    {result.sources.map((source) => (
                      <li key={source.url} className="border-t border-zinc-300 py-2 text-sm">
                        <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
                          {source.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-4 text-xs text-zinc-600">Legal information, not legal advice.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
