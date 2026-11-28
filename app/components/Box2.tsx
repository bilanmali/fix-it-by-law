"use client";

// Box 2: Who to contact.
// Layout follows the mockup: questions on the left, contacts on the right.
// Plain styling for now. Colours and fonts get restyled near the end.

import { useState } from "react";
import PillGroup from "./PillGroup";
import type { CarriedAnswers } from "./Tools";
import { formatDeadline } from "@/app/lib/letterDates";
import { londonBoroughs, councilName } from "@/app/lib/londonBoroughs";
import { housingAssociations } from "@/app/lib/housingAssociations";

type Contact = {
  stepOrder: string;
  organisationName: string;
  whatTheyDo: string;
  howToContact: string;
  website: string;
};

const landlordTypeOptions = ["Council", "Housing association"];
const reportedOptions = ["Yes, I've reported it", "Not yet"];
const otherOption = "Other";

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

export default function Box2({
  carried,
  onAnswered,
}: {
  carried: CarriedAnswers;
  onAnswered: (landlordType: string, landlordName: string, reported: string) => void;
}) {
  const [borough, setBorough] = useState("");
  const [landlordType, setLandlordType] = useState("");
  const [housingAssociation, setHousingAssociation] = useState("");
  const [otherName, setOtherName] = useState("");
  const [reported, setReported] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  // The stage the current contacts were found for, so the first card can be labelled for emergencies.
  const [sentStageKind, setSentStageKind] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // When Box 1 is answered, fill in the landlord type here. The tenant can still change it.
  const [lastCarried, setLastCarried] = useState(carried);
  const [isPrefilled, setIsPrefilled] = useState(false);
  if (carried !== lastCarried) {
    setLastCarried(carried);
    if (carried.landlordType && carried.landlordType !== landlordType) {
      setLandlordType(carried.landlordType);
      setIsPrefilled(true);
    }
    if (carried.reported && carried.reported !== reported) {
      setReported(carried.reported);
      setIsPrefilled(true);
    }
  }

  const isHousingAssociation = landlordType === "Housing association";
  const landlordName = isHousingAssociation
    ? housingAssociation === otherOption
      ? otherName.trim()
      : housingAssociation
    : "";

  // Use Box 1's stage, unless the tenant has changed "told your landlord?" here since then.
  function stageToSend() {
    const stage = carried.stage;
    if (!stage || carried.situation?.reported !== reported) return {};
    const deadline = "deadline" in stage && stage.deadline ? formatDeadline(stage.deadline) : "";
    return { stageKind: stage.kind, deadline };
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setContacts(null);
    setErrorMessage("");

    if (!borough || !landlordType || !reported || (isHousingAssociation && !landlordName)) {
      setErrorMessage("Please answer all the questions.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/box2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ borough, landlordType, landlordName, reported, ...stageToSend() }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const data = await response.json();
      setContacts(data.contacts);
      setSentStageKind(stageToSend().stageKind ?? "");
      onAnswered(landlordType, isHousingAssociation ? landlordName : councilName(borough), reported);
    } catch {
      setErrorMessage("Sorry, we couldn't find your contacts right now. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="box2" className="scroll-mt-6 overflow-hidden rounded-2xl border border-zinc-300 bg-white">
      <div className="flex flex-wrap items-start gap-4 px-7 pt-6">
        <span className="text-4xl italic">2</span>
        <div className="flex-1">
          <h2 className="mb-1 text-2xl font-extrabold">Who to contact, in order</h2>
          <p className="text-zinc-700">
            Tell us your borough and who your landlord is. You get a step-by-step list: who to
            contact first, and who to go to next if nothing happens.
          </p>
        </div>
        <span className="rounded-full border border-zinc-300 px-3 py-1 font-mono text-xs text-zinc-700">
          Powered by Parallel · Task API
        </span>
      </div>

      <div className="mt-6 grid border-t border-zinc-300 md:grid-cols-2">
        <div className="p-7">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
            Where you live
          </h3>
          <form onSubmit={handleSubmit}>
            {isPrefilled && (
              <p className="mb-5 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-800">
                We&apos;ve filled in some answers from earlier. You can change them.
              </p>
            )}
            <div className="mb-5">
              <label htmlFor="borough" className="mb-2 block font-bold">
                Your London borough
              </label>
              <select
                id="borough"
                value={borough}
                onChange={(event) => setBorough(event.target.value)}
                className={inputClass}
              >
                <option value="">Choose your borough...</option>
                {londonBoroughs.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>

            <PillGroup
              legend="Who do you rent from?"
              name="landlordType"
              options={landlordTypeOptions}
              value={landlordType}
              onChange={setLandlordType}
            />

            {landlordType === "Council" && borough && (
              <p className="mb-5 text-sm text-zinc-700">
                Your landlord is {councilName(borough)}.
              </p>
            )}

            {isHousingAssociation && (
              <div className="mb-5">
                <label htmlFor="housingAssociation" className="mb-2 block font-bold">
                  Your housing association
                </label>
                <select
                  id="housingAssociation"
                  value={housingAssociation}
                  onChange={(event) => setHousingAssociation(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Choose your housing association...</option>
                  {housingAssociations.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                  <option value={otherOption}>Other (not listed)</option>
                </select>
                {housingAssociation === otherOption && (
                  <input
                    type="text"
                    aria-label="Name of your housing association"
                    placeholder="Type your housing association's name"
                    maxLength={80}
                    value={otherName}
                    onChange={(event) => setOtherName(event.target.value)}
                    className={`${inputClass} mt-2`}
                  />
                )}
              </div>
            )}

            {/* Only ask if Box 1 hasn't been answered. Otherwise Box 1's answer is used. */}
            {carried.situation ? (
              <p className="mb-5 text-sm text-zinc-700">
                Using your answers from step 1 ({reported === "Not yet" ? "not reported yet" : "already reported"}).
                To change them, go back to{" "}
                <a href="#box1" className="underline">
                  step 1
                </a>
                .
              </p>
            ) : (
              <PillGroup
                legend="Have you told your landlord yet?"
                name="box2Reported"
                options={reportedOptions}
                value={reported}
                onChange={setReported}
              />
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="min-h-11 rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60"
            >
              {isLoading ? "Finding your contacts..." : "Show me who to contact →"}
            </button>
            <p className="mt-4 text-sm text-zinc-700">
              The order matters: most organisations will ask whether you&apos;ve given your landlord a
              fair chance to fix it first.
            </p>
          </form>
        </div>

        <div className="border-t border-zinc-300 bg-zinc-50 p-7 md:border-l md:border-t-0" aria-live="polite">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
            Contact these, in this order
          </h3>

          {isLoading && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              <p className="font-bold">Finding your contacts...</p>
              <p className="mt-1 text-sm">
                We&apos;re checking official websites live. This can take up to 20 seconds.
              </p>
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-xl border border-red-700 bg-red-50 p-5">{errorMessage}</div>
          )}

          {!isLoading && !errorMessage && !contacts && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              Your contacts will appear here, in order, for your borough and landlord.
            </div>
          )}

          {!isLoading && contacts && (
            <>
              <ol className="space-y-3">
                {contacts.map((contact, index) => (
                  <li key={contact.organisationName} className="rounded-xl border border-zinc-300 bg-white p-5">
                    <p className="mb-1 font-mono text-xs uppercase tracking-wider text-zinc-700">
                      Step {index + 1}
                      {index === 0 && sentStageKind === "emergency" && ": phone now, it could be an emergency"}
                    </p>
                    <p className="text-lg font-bold">{contact.organisationName}</p>
                    <p className="mt-1 text-zinc-800">{contact.whatTheyDo}</p>
                    <p className="mt-2 text-sm">
                      <span className="font-bold">How to contact: </span>
                      {contact.howToContact}
                    </p>
                    {contact.website.startsWith("http") && (
                      <a
                        href={contact.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-sm font-bold underline"
                      >
                        Visit their website
                      </a>
                    )}
                  </li>
                ))}
                <li className="rounded-xl border border-zinc-300 bg-white p-5">
                  <p className="mb-1 font-mono text-xs uppercase tracking-wider text-zinc-700">
                    Any time
                  </p>
                  <p className="text-lg font-bold">Free advice, at any stage</p>
                  <p className="mt-1 text-zinc-800">Shelter&apos;s free housing helpline: 0808 800 4444.</p>
                  <a
                    href="https://england.shelter.org.uk/get_help"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-bold underline"
                  >
                    Visit their website
                  </a>
                </li>
              </ol>
              <p className="mt-4 text-sm text-zinc-700">
                Details are found live from official sources. Check before you visit or call.
              </p>
              <a href="#box3" className="mt-3 inline-block font-bold underline">
                Next step: write your letter ↓
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
