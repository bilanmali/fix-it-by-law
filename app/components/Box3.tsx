"use client";

// Box 3: Write a letter.
// The page asks /api/box3 for the official GOV.UK quote (Parallel Extract), then builds the
// letter from the fixed templates below. Which letter depends on the stage from Box 1:
//   not reported: report letter      emergency: urgent report (or complaint if 24 hours passed)
//   clock running: chase letter      deadline missed: formal complaint naming the deadline
// If Box 1 was skipped, Box 3 asks its own questions instead.
// Nothing the tenant types leaves the browser.

import { useState } from "react";
import PillGroup from "./PillGroup";
import type { CarriedAnswers } from "./Tools";
import { addWorkingDays, formatDeadline, formatLongDate, parseDateInput, todayInputValue } from "@/app/lib/letterDates";
import { describeStage, dutyPhrase, missedPhrase, reportedYes, type Stage } from "@/app/lib/stage";
import { supabase, type SavedCase } from "@/app/lib/supabase";
import Link from "next/link";

type QuoteResult = { quote: string; sourceUrl: string; sourceTitle: string; isFallback: boolean };
type LetterKind = "report" | "urgent" | "chase" | "complaint";

type LetterDetails = {
  yourName: string;
  yourAddress: string;
  landlordType: string;
  landlordName: string;
  whereItIs: string;
  howBad: string;
  dateReported: string; // "" if not known
  whatHappened: string;
  referenceNumber: string; // optional, "" if they don't have one
};

const landlordTypeOptions = ["Council", "Housing association"];
const reportedOptions = [reportedYes, "Not yet"];
const howBadOptions = ["A small patch", "Spread across a room or more"];
const investigatedOptions = ["Yes", "No"];

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

const letterNames: Record<LetterKind, string> = {
  report: "report letter",
  urgent: "urgent report",
  chase: "chase letter",
  complaint: "formal complaint",
};

// What the portal shows as "Your next step" for each letter.
const nextSteps: Record<LetterKind, string> = {
  report: "Send your report letter to your landlord's repairs team, and keep a copy.",
  urgent: "Phone your landlord's emergency repairs line now, then send your urgent report.",
  chase: "Send your chase letter. If nothing happens by the deadline, make a formal complaint.",
  complaint: "Send your formal complaint. If it isn't resolved, you can take it to the Housing Ombudsman.",
};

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

// Which letter to write, from Box 1's stage.
function letterKindForStage(stage: Stage, hasReported: boolean): LetterKind {
  if (stage.kind === "emergency") return hasReported && stage.isOverdue ? "complaint" : "urgent";
  if (stage.kind === "clockRunning") return "chase";
  if (stage.kind === "deadlineMissed") return "complaint";
  return "report";
}

function buildLetter(kind: LetterKind, details: LetterDetails, quoteResult: QuoteResult, stage: Stage | null, fallbackMissedLine: string) {
  const where = tidyWhere(details.whereItIs);
  const howBad = details.howBad.toLowerCase();
  const reportedOn = details.dateReported ? ` on ${formatLongDate(parseDateInput(details.dateReported))}` : "";

  const top = [details.yourName, details.yourAddress, "", formatLongDate(new Date()), ""];
  const lawParagraph =
    `As a ${details.landlordType.toLowerCase()} tenant, my home is covered by Awaab's Law. The government's guidance ` +
    `for tenants states that "${quoteResult.quote}". You must also give me a written summary of your findings ` +
    `within 3 working days of the investigation finishing.`;
  // The source link is shown on the page under the letter, not in the letter itself.
  const end = ["", "Yours sincerely,", details.yourName];
  const problem = `There is damp and mould in the ${where}. It is ${howBad}.`;
  const reference = details.referenceNumber.trim() ? ["", `Reference number: ${details.referenceNumber.trim()}`] : [];

  if (kind === "report") {
    return [
      ...top,
      `To: ${details.landlordName}, Repairs Team`,
      "",
      `Subject: Report of damp and mould at ${details.yourAddress}`,
      "",
      `Dear ${details.landlordName},`,
      "",
      `I am writing to report damp and mould in my home. ${problem}`,
      "",
      lawParagraph,
      "",
      "Please:",
      "1. Confirm you have received this report.",
      "2. Arrange an investigation and let me know the date.",
      "3. Make my home safe and carry out the repairs needed to stop it coming back.",
      ...end,
    ].join("\n");
  }

  if (kind === "urgent") {
    return [
      ...top,
      `To: ${details.landlordName}, Repairs Team`,
      "",
      `Subject: Urgent: possible emergency hazard at ${details.yourAddress}`,
      "",
      `Dear ${details.landlordName},`,
      "",
      `I am writing to report what I believe is an emergency hazard in my home. Someone in my home may be in danger right now. ${problem}`,
      "",
      lawParagraph,
      "",
      "Under Awaab's Law, emergency hazards must be investigated and made safe within 24 hours.",
      "",
      "Please:",
      "1. Investigate and make my home safe within 24 hours.",
      "2. If my home cannot be made safe in time, offer us somewhere suitable to stay until it is.",
      "3. Confirm in writing what you have done.",
      ...end,
    ].join("\n");
  }

  if (kind === "chase") {
    const deadlineLine =
      stage && stage.kind === "clockRunning" && stage.deadline
        ? `This means you have until ${formatDeadline(stage.deadline)} ${dutyPhrase[stage.duty]}.`
        : "This means the legal deadlines for my report have already started.";
    return [
      ...top,
      `To: ${details.landlordName}, Repairs Team`,
      ...reference,
      "",
      `Subject: Damp and mould at ${details.yourAddress}: your deadline under Awaab's Law`,
      "",
      `Dear ${details.landlordName},`,
      "",
      `I reported damp and mould in my home${reportedOn}. ${problem}`,
      "",
      lawParagraph,
      "",
      deadlineLine,
      "",
      "Please:",
      "1. Confirm in writing what you will do next and when.",
      "2. Keep me updated until the work is finished.",
      "",
      "If this deadline is missed, I will make a formal complaint.",
      ...end,
    ].join("\n");
  }

  // Formal complaint.
  let missedLine = fallbackMissedLine;
  if (stage && stage.kind === "deadlineMissed") {
    missedLine = `You missed ${missedPhrase[stage.duty]}, which was ${formatDeadline(stage.deadline)}.`;
  } else if (stage && stage.kind === "emergency") {
    missedLine =
      "Someone in my home may be in danger, so this should be treated as an emergency hazard. Emergency hazards must be investigated and made safe within 24 hours, and that has not happened.";
  }
  return [
    ...top,
    `To: ${details.landlordName}, Complaints Team`,
    ...reference,
    "",
    `Subject: Formal complaint: damp and mould at ${details.yourAddress}`,
    "",
    `Dear ${details.landlordName},`,
    "",
    `I am writing to make a formal complaint about damp and mould in my home. ${problem}`,
    "",
    `I first reported this to you${reportedOn}.${details.whatHappened.trim() ? ` Since then, ${tidySentence(details.whatHappened)}` : ""}`,
    "",
    lawParagraph,
    "",
    ...(missedLine ? [missedLine, ""] : []),
    "I ask that you:",
    "1. Investigate the damp and mould and confirm the outcome in writing.",
    "2. Make my home safe and carry out the repairs needed to stop it coming back.",
    "3. Reply to this complaint in writing within 10 working days.",
    "",
    "If this is not resolved through your complaints process, I will take my complaint to the Housing Ombudsman.",
    ...end,
  ].join("\n");
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-2 block font-bold">
        {label}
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
  const [whereItIs, setWhereItIs] = useState("");
  const [howBad, setHowBad] = useState("");
  const [whatHappened, setWhatHappened] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  // Only asked if Box 1 was skipped.
  const [reported, setReported] = useState("");
  const [dateReported, setDateReported] = useState("");
  const [hasInvestigated, setHasInvestigated] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [letter, setLetter] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState<React.ReactNode>("");

  // When Box 1 or Box 2 is answered, fill in what we already know. The tenant can still change it.
  const [lastCarried, setLastCarried] = useState(carried);
  const [isPrefilled, setIsPrefilled] = useState(false);
  if (carried !== lastCarried) {
    setLastCarried(carried);
    if (carried.landlordType) setLandlordType(carried.landlordType);
    if (carried.landlordName) setLandlordName(carried.landlordName);
    setIsPrefilled(true);
  }

  // With Box 1 answered, the stage picks the letter. Without it, the tenant's own answer does.
  const stage = carried.situation && carried.stage ? carried.stage : null;
  const situation = carried.situation;
  const hasReported = situation ? situation.reported === reportedYes : reported === reportedYes;
  const letterKind: LetterKind | null = stage
    ? letterKindForStage(stage, hasReported)
    : reported
      ? hasReported
        ? "complaint"
        : "report"
      : null;
  const needsWhatHappened = letterKind === "complaint";
  const canHaveReference = letterKind === "complaint" || letterKind === "chase";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLetter("");
    setErrorMessage("");
    setCopyMessage("");
    setSaveMessage("");

    const isMissingBasics =
      !yourName.trim() || !yourAddress.trim() || !landlordType || !landlordName.trim() || !whereItIs.trim() || !howBad || !letterKind;
    const isMissingOwnAnswers = !stage && hasReported && (!dateReported || !hasInvestigated);
    if (isMissingBasics || isMissingOwnAnswers || (needsWhatHappened && !whatHappened.trim())) {
      setErrorMessage("Please fill in all the questions.");
      return;
    }
    // Today's date is only read here, when the button is clicked, not while the page is drawn.
    if (!stage && hasReported && dateReported > todayInputValue()) {
      setErrorMessage("The date you first reported it can't be in the future.");
      return;
    }

    // Without Box 1: the old rule. Name the missed deadline if 10 working days have passed with no investigation.
    let fallbackMissedLine = "";
    if (!stage && hasReported && hasInvestigated === "No") {
      const deadline = addWorkingDays(parseDateInput(dateReported), 10);
      const today = new Date();
      if (deadline < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
        fallbackMissedLine = `The deadline to investigate passed on ${formatLongDate(deadline)}, and I have not yet had an investigation.`;
      }
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/box3", { method: "POST" });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const quoteResult: QuoteResult = await response.json();
      setSourceUrl(quoteResult.sourceUrl);
      setLetter(
        buildLetter(
          letterKind!,
          {
            yourName: yourName.trim(),
            yourAddress: yourAddress.trim(),
            landlordType,
            landlordName: landlordName.trim(),
            whereItIs,
            howBad,
            dateReported: stage ? (situation?.dateReported ?? "") : hasReported ? dateReported : "",
            whatHappened: needsWhatHappened ? whatHappened : "",
            referenceNumber: canHaveReference ? referenceNumber.slice(0, 40) : "",
          },
          quoteResult,
          stage,
          fallbackMissedLine,
        ),
      );
    } catch {
      setErrorMessage("Sorry, we couldn't write your letter right now. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  // Saves the letter, status and next step to the tenant's account, for the portal.
  async function saveToAccount() {
    if (!supabase || !letterKind) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setSaveMessage(
        <>
          To save your letter,{" "}
          <Link href="/login" className="underline">log in</Link> or{" "}
          <Link href="/register" className="underline">create a free account</Link>. Copy or download it first, as
          it won&apos;t be kept when you leave this page.
        </>,
      );
      return;
    }
    const savedCase: SavedCase = {
      status: describeStage(stage, formatDeadline),
      nextStep: nextSteps[letterKind],
      landlordName: landlordName.trim(),
      letterType: letterNames[letterKind],
      letter,
      savedOn: formatLongDate(new Date()),
    };
    const { error } = await supabase.auth.updateUser({ data: { savedCase } });
    setSaveMessage(
      error ? (
        "Sorry, we couldn't save your letter. Please try again."
      ) : (
        <>
          Saved. <Link href="/portal" className="underline">Go to your account</Link>
        </>
      ),
    );
  }

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(letter);
      setCopyMessage("Letter copied.");
    } catch {
      setCopyMessage("Copy didn't work. Select the letter text and copy it instead.");
    }
  }

  const fileName = `damp-and-mould-${(letterKind ? letterNames[letterKind] : "letter").replace(/\s+/g, "-")}`;

  function downloadLetter() {
    const blob = new Blob([letter], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${fileName}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // Builds an A4 PDF in the browser. The PDF library only loads when this button is clicked.
  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    pdf.setFont("times", "normal");
    pdf.setFontSize(12);
    const margin = 20;
    const lineHeight = 6;
    const pageBottom = 297 - margin;
    let y = margin;
    // Curly quotes become straight ones, as the built-in PDF font can't show every character.
    const lines: string[] = pdf.splitTextToSize(letter.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"'), 210 - margin * 2);
    for (const line of lines) {
      if (y > pageBottom) {
        pdf.addPage();
        y = margin;
      }
      pdf.text(line, margin, y);
      y += lineHeight;
    }
    pdf.save(`${fileName}.pdf`);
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
          <p className="text-zinc-700">
            Fill in your details and get a ready-to-send letter that quotes the official guidance. We
            pick the right letter for where you are: a report, an urgent report, a chase letter or a
            formal complaint.
          </p>
        </div>
        <span className="rounded-full border border-zinc-300 px-3 py-1 font-mono text-xs text-zinc-700">
          Powered by Parallel · Extract API
        </span>
      </div>

      <div className="mt-6 grid border-t border-zinc-300 md:grid-cols-2">
        <div className="p-7">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
            Your details
          </h3>
          <form onSubmit={handleSubmit}>
            {isPrefilled && (
              <p className="mb-5 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-800">
                We&apos;ve filled in some answers from earlier. You can change them.
              </p>
            )}
            {stage && letterKind && (
              <p className="mb-5 rounded-lg border border-zinc-300 px-3 py-2 text-sm">
                From your answers in step 1, we&apos;ll write a <strong>{letterNames[letterKind]}</strong>. To
                change this, go back to{" "}
                <a href="#box1" className="underline">
                  step 1
                </a>
                .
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

            {/* Only asked if Box 1 was skipped. */}
            {!stage && (
              <>
                <PillGroup
                  legend="Have you told your landlord yet?"
                  name="box3Reported"
                  options={reportedOptions}
                  value={reported}
                  onChange={setReported}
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
                  </>
                )}
              </>
            )}

            {needsWhatHappened && (
              <div className="mb-5">
                <label htmlFor="whatHappened" className="mb-2 block font-bold">
                  What has happened since you reported it?
                  <span className="block text-sm font-normal text-zinc-700">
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
            )}

            {canHaveReference && (
              <div className="mb-5">
                <label htmlFor="referenceNumber" className="mb-2 block font-bold">
                  Reference number (optional)
                  <span className="block text-sm font-normal text-zinc-700">
                    If your landlord gave you a repair or complaint reference, add it here.
                  </span>
                </label>
                <input
                  id="referenceNumber"
                  type="text"
                  maxLength={40}
                  value={referenceNumber}
                  onChange={(event) => setReferenceNumber(event.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="min-h-11 rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60"
            >
              {isLoading ? "Writing your letter..." : "Write my letter →"}
            </button>
            <p className="mt-4 text-sm text-zinc-700">
              Your details stay on this page. We don&apos;t store them or send them anywhere.
            </p>
          </form>
        </div>

        <div className="border-t border-zinc-300 bg-zinc-50 p-7 md:border-l md:border-t-0" aria-live="polite">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
            Your letter
          </h3>

          {isLoading && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              Writing your letter and checking the official guidance...
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-xl border border-zinc-400 bg-zinc-100 p-5">{errorMessage}</div>
          )}

          {!isLoading && !errorMessage && !letter && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              Your ready-to-send letter will appear here, quoting the official GOV.UK guidance so
              your landlord can see exactly which duties apply.
            </div>
          )}

          {!isLoading && letter && (
            <>
              <label htmlFor="letter" className="mb-2 block text-sm text-zinc-700">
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
                <button type="button" onClick={downloadPdf} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Download (.pdf)
                </button>
                <button type="button" onClick={downloadLetter} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Download (.txt)
                </button>
                <button type="button" onClick={printLetter} className="min-h-11 rounded-lg border border-zinc-400 px-4 font-bold">
                  Print
                </button>
              </div>
              {supabase && (
                <button type="button" onClick={saveToAccount} className="mt-2 min-h-11 rounded-lg bg-black px-4 font-bold text-white">
                  Save to my account
                </button>
              )}
              {copyMessage && <p className="mt-2 text-sm">{copyMessage}</p>}
              {saveMessage && <p className="mt-2 text-sm">{saveMessage}</p>}
              <p className="mt-4 text-sm text-zinc-700">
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
