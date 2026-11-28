"use client";

// Box 3: Write a letter.
// The tenant fills in the form, the page asks /api/box3 for the official GOV.UK quote
// (Parallel Extract), and then builds the letter from the fixed templates below.
// Nothing the tenant types leaves the browser.

import { useState } from "react";
import PillGroup from "./PillGroup";
import type { CarriedAnswers } from "./Tools";
import { addWorkingDays, formatLongDate, parseDateInput, todayInputValue } from "@/app/lib/letterDates";

type QuoteResult = { quote: string; sourceUrl: string; sourceTitle: string; isFallback: boolean };

type LetterDetails = {
  yourName: string;
  yourAddress: string;
  landlordType: string;
  landlordName: string;
  whereItIs: string;
  howBad: string;
  hasReported: boolean;
  dateReported: string;
  hasInvestigated: string;
  whatHappened: string;
};

const landlordTypeOptions = ["Council", "Housing association"];
const reportedOptions = ["Yes, I've reported it", "Not yet"];
const howBadOptions = ["A small patch", "Spread across a room or more"];
const investigatedOptions = ["Yes", "No"];

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

// "the bedroom" and "bedroom" both become "bedroom", so the letter never says "the the".
function tidyWhere(text: string) {
  return text.trim().replace(/^the\s+/i, "");
}

// Lets the tenant's own words follow "Since then," and end with a full stop.
function tidySentence(text: string) {
  let sentence = text.trim();
  if (/^[A-Z][a-z]/.test(sentence) && !/^I\b/.test(sentence)) {
    sentence = sentence[0].toLowerCase() + sentence.slice(1);
  }
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}

function buildLetter(details: LetterDetails, quoteResult: QuoteResult) {
  const today = new Date();
  const tenantType = details.landlordType.toLowerCase();
  const howBad = details.howBad.toLowerCase();
  const where = tidyWhere(details.whereItIs);

  const lawParagraph =
    `As a ${tenantType} tenant, my home is covered by Awaab's Law. The government's guidance for tenants ` +
    `states that "${quoteResult.quote}". You must also give me a written summary of your findings within ` +
    `3 working days of the investigation finishing.`;

  const source = `Source: ${quoteResult.sourceTitle}\n${quoteResult.sourceUrl}`;

  if (!details.hasReported) {
    return [
      details.yourName,
      details.yourAddress,
      "",
      formatLongDate(today),
      "",
      `To: ${details.landlordName}, Repairs Team`,
      "",
      `Subject: Report of damp and mould at ${details.yourAddress}`,
      "",
      `Dear ${details.landlordName},`,
      "",
      `I am writing to report damp and mould in my home. There is damp and mould in the ${where}. It is ${howBad}.`,
      "",
      lawParagraph,
      "",
      "Please:",
      "1. Confirm you have received this report.",
      "2. Arrange an investigation and let me know the date.",
      "3. Make my home safe and carry out the repairs needed to stop it coming back.",
      "",
      "Yours sincerely,",
      details.yourName,
      "",
      source,
    ].join("\n");
  }

  const dateReported = parseDateInput(details.dateReported);
  const deadline = addWorkingDays(dateReported, 10);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isDeadlinePassed = deadline < startOfToday && details.hasInvestigated === "No";

  return [
    details.yourName,
    details.yourAddress,
    "",
    formatLongDate(today),
    "",
    `To: ${details.landlordName}, Complaints Team`,
    "",
    `Subject: Formal complaint: damp and mould at ${details.yourAddress}`,
    "",
    `Dear ${details.landlordName},`,
    "",
    `I am writing to make a formal complaint about damp and mould in my home. There is damp and mould in the ${where}. It is ${howBad}.`,
    "",
    `I first reported this to you on ${formatLongDate(dateReported)}. Since then, ${tidySentence(details.whatHappened)}`,
    "",
    lawParagraph,
    "",
    ...(isDeadlinePassed
      ? [
          `The deadline to investigate passed on ${formatLongDate(deadline)}, and I have not yet had an investigation.`,
          "",
        ]
      : []),
    "I ask that you:",
    "1. Investigate the damp and mould and confirm the outcome in writing.",
    "2. Make my home safe and carry out the repairs needed to stop it coming back.",
    "3. Reply to this complaint in writing within 10 working days.",
    "",
    "If this is not resolved through your complaints process, I will take my complaint to the Housing Ombudsman.",
    "",
    "Yours sincerely,",
    details.yourName,
    "",
    source,
  ].join("\n");
}

function TextField({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-2 block font-bold">
        {label}
        {hint && <span className="block text-sm font-normal text-zinc-600">{hint}</span>}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </div>
  );
}

export default function Box3({ carried }: { carried: CarriedAnswers }) {
  const [yourName, setYourName] = useState("");
  const [yourAddress, setYourAddress] = useState("");
  const [landlordType, setLandlordType] = useState("");
  const [landlordName, setLandlordName] = useState("");
  const [reported, setReported] = useState("");
  const [whereItIs, setWhereItIs] = useState("");
  const [howBad, setHowBad] = useState("");
  const [dateReported, setDateReported] = useState("");
  const [hasInvestigated, setHasInvestigated] = useState("");
  const [whatHappened, setWhatHappened] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [letter, setLetter] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // When Box 1 or Box 2 is answered, fill in what we already know. The tenant can still change it.
  const [lastCarried, setLastCarried] = useState(carried);
  const [isPrefilled, setIsPrefilled] = useState(false);
  if (carried !== lastCarried) {
    setLastCarried(carried);
    if (carried.landlordType) setLandlordType(carried.landlordType);
    if (carried.landlordName) setLandlordName(carried.landlordName);
    if (carried.reported) setReported(carried.reported);
    setIsPrefilled(true);
  }

  const hasReported = reported === "Yes, I've reported it";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLetter("");
    setErrorMessage("");
    setCopyMessage("");

    const isMissingBasics =
      !yourName.trim() ||
      !yourAddress.trim() ||
      !landlordType ||
      !landlordName.trim() ||
      !reported ||
      !whereItIs.trim() ||
      !howBad;
    const isMissingComplaint = hasReported && (!dateReported || !hasInvestigated || !whatHappened.trim());
    if (isMissingBasics || isMissingComplaint) {
      setErrorMessage("Please fill in all the questions.");
      return;
    }
    // Today's date is only read here, when the button is clicked, not while the page is drawn.
    if (hasReported && dateReported > todayInputValue()) {
      setErrorMessage("The date you first reported it can't be in the future.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/box3", { method: "POST" });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const quoteResult: QuoteResult = await response.json();
      setSourceUrl(quoteResult.sourceUrl);
      setLetter(
        buildLetter(
          {
            yourName: yourName.trim(),
            yourAddress: yourAddress.trim(),
            landlordType,
            landlordName: landlordName.trim(),
            whereItIs,
            howBad,
            hasReported,
            dateReported,
            hasInvestigated,
            whatHappened,
          },
          quoteResult,
        ),
      );
    } catch {
      setErrorMessage("Sorry, we couldn't write your letter right now. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(letter);
      setCopyMessage("Letter copied.");
    } catch {
      setCopyMessage("Copy didn't work. Select the letter text and copy it instead.");
    }
  }

  function downloadLetter() {
    const blob = new Blob([letter], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = hasReported ? "damp-and-mould-complaint.txt" : "damp-and-mould-report.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function printLetter() {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const letterText = printWindow.document.createElement("pre");
    letterText.style.whiteSpace = "pre-wrap";
    letterText.style.font = "16px/1.6 Georgia, serif";
    letterText.textContent = letter;
    printWindow.document.body.appendChild(letterText);
    printWindow.print();
  }

  return (
    <section id="box3" className="scroll-mt-6 overflow-hidden rounded-2xl border border-zinc-300 bg-white">
      <div className="flex flex-wrap items-start gap-4 px-7 pt-6">
        <span className="text-4xl italic">3</span>
        <div className="flex-1">
          <h2 className="mb-1 text-2xl font-extrabold">Write a letter</h2>
          <p className="text-zinc-600">
            Fill in your details and get a ready-to-send letter that quotes the official guidance.
            If you haven&apos;t told your landlord yet, you get a report letter. If you have, you get
            a formal complaint.
          </p>
        </div>
        <span className="rounded-full border border-zinc-300 px-3 py-1 font-mono text-xs text-zinc-600">
          Powered by Parallel · Extract API
        </span>
      </div>

      <div className="mt-6 grid border-t border-zinc-300 md:grid-cols-2">
        <div className="p-7">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-600">
            Your details
          </h3>
          <form onSubmit={handleSubmit}>
            {isPrefilled && (
              <p className="mb-5 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-700">
                We&apos;ve filled in some answers from earlier. You can change them.
              </p>
            )}
            <TextField id="yourName" label="Your name" value={yourName} onChange={setYourName} />
            <TextField
              id="yourAddress"
              label="Your address"
              placeholder="Flat, street, postcode"
              value={yourAddress}
              onChange={setYourAddress}
            />
            <PillGroup
              legend="Who do you rent from?"
              name="box3LandlordType"
              options={landlordTypeOptions}
              value={landlordType}
              onChange={setLandlordType}
            />
            <TextField
              id="landlordName"
              label="Your landlord's name"
              placeholder="e.g. Hackney Council or Clarion Housing"
              value={landlordName}
              onChange={setLandlordName}
            />
            <PillGroup
              legend="Have you told your landlord yet?"
              name="box3Reported"
              options={reportedOptions}
              value={reported}
              onChange={setReported}
            />
            <TextField
              id="whereItIs"
              label="Where is the damp or mould?"
              placeholder="e.g. bedroom and bathroom"
              value={whereItIs}
              onChange={setWhereItIs}
            />
            <PillGroup
              legend="How bad is it?"
              name="howBad"
              options={howBadOptions}
              value={howBad}
              onChange={setHowBad}
            />

            {hasReported && (
              <>
                <div className="mb-5">
                  <label htmlFor="dateReported" className="mb-2 block font-bold">
                    Date you first reported it
                  </label>
                  <input
                    id="dateReported"
                    type="date"
                    value={dateReported}
                    onChange={(event) => setDateReported(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <PillGroup
                  legend="Has your landlord investigated yet?"
                  name="hasInvestigated"
                  options={investigatedOptions}
                  value={hasInvestigated}
                  onChange={setHasInvestigated}
                />
                <div className="mb-5">
                  <label htmlFor="whatHappened" className="mb-2 block font-bold">
                    What has happened since?
                    <span className="block text-sm font-normal text-zinc-600">
                      For example: visits, phone calls, promises, or nothing at all.
                    </span>
                  </label>
                  <textarea
                    id="whatHappened"
                    rows={3}
                    placeholder="e.g. nobody has come to look at it and my calls have not been returned"
                    value={whatHappened}
                    onChange={(event) => setWhatHappened(event.target.value)}
                    className={inputClass}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="min-h-11 rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60"
            >
              {isLoading ? "Writing your letter..." : "Write my letter →"}
            </button>
            <p className="mt-4 text-sm text-zinc-600">
              Your details stay on this page. We don&apos;t store them or send them anywhere.
            </p>
          </form>
        </div>

        <div className="border-t border-zinc-300 bg-zinc-50 p-7 md:border-l md:border-t-0" aria-live="polite">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-600">
            Your letter
          </h3>

          {isLoading && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-600">
              Writing your letter and checking the official guidance...
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-xl border border-red-700 bg-red-50 p-5">{errorMessage}</div>
          )}

          {!isLoading && !errorMessage && !letter && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-600">
              Your ready-to-send letter will appear here, quoting the official GOV.UK guidance so
              your landlord can see exactly which duties apply.
            </div>
          )}

          {!isLoading && letter && (
            <>
              <label htmlFor="letter" className="mb-2 block text-sm text-zinc-600">
                You can edit the letter before you send it.
              </label>
              <textarea
                id="letter"
                value={letter}
                onChange={(event) => setLetter(event.target.value)}
                rows={24}
                className="w-full rounded-md border border-zinc-300 bg-white p-5 font-serif leading-relaxed"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={copyLetter} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Copy letter
                </button>
                <button type="button" onClick={downloadLetter} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Download (.txt)
                </button>
                <button type="button" onClick={printLetter} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Print
                </button>
              </div>
              {copyMessage && <p className="mt-2 text-sm">{copyMessage}</p>}
              <p className="mt-4 text-sm text-zinc-600">
                The quote comes from{" "}
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Awaab&apos;s Law: Guidance for tenants in social housing (GOV.UK)
                </a>
                . Legal information, not legal advice.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
