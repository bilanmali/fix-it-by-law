"use client";

// Box 1: Does Awaab's Law apply to me?
// Parallel decides whether the law applies. Our code then works out the stage
// (not reported, emergency, clock running, deadline missed) and the deadline date.
// Plain styling for now. Colours and fonts get restyled near the end.

import { useState } from "react";
import PillGroup from "./PillGroup";
import { formatDeadline, todayInputValue } from "@/app/lib/letterDates";
import {
  actionLooked,
  actionMadeSafe,
  actionNothing,
  dutyPhrase,
  getStage,
  missedPhrase,
  reportedYes,
  type Situation,
  type Stage,
} from "@/app/lib/stage";

type Source = { url: string; title: string };
type Box1Result = { choice: "Yes" | "No" | "Unknown"; sources: Source[] };

const rentFromOptions = ["Council", "Housing association", "Private landlord", "Not sure"];
const reportedOptions = [reportedYes, "Not yet"];
const actionOptions = [actionNothing, actionLooked, actionMadeSafe];

const dangerLabel =
  "Someone is in danger right now (gas, electrics, no heating or water, ceiling or structure at risk)";
const atRiskLabel =
  "Someone at home is more at risk (baby, older person, pregnancy, breathing or health problems, disability)";
const noneLabel = "None of these";

const tenantGuidanceUrl =
  "https://www.gov.uk/government/publications/awaabs-law-guidance-for-tenants-in-social-housing/awaabs-law-guidance-for-tenants-in-social-housing";

const inputClass = "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2";

function AnswerBox({ colour, label, children }: { colour: "green" | "amber" | "red"; label: string; children: React.ReactNode }) {
  const colours = {
    green: "border-green-700 bg-green-50",
    amber: "border-amber-700 bg-amber-50",
    red: "border-red-700 bg-red-50",
  };
  return (
    <div className={`rounded-xl border p-5 ${colours[colour]}`}>
      <p className="mb-2 font-mono text-xs uppercase tracking-wider">{label}</p>
      {children}
    </div>
  );
}

function NextLink({ text }: { text: string }) {
  return (
    <a href="#box2" className="mt-3 inline-block font-bold underline">
      {text} ↓
    </a>
  );
}

function YesAnswer({ stage }: { stage: Stage }) {
  if (stage.kind === "emergency") {
    return (
      <AnswerBox colour="red" label="Yes: this could be an emergency">
        <p>
          Yes, Awaab&apos;s Law applies. If someone is in danger right now, your landlord must
          investigate and make your home safe within <strong>24 hours</strong>. Phone your
          landlord&apos;s emergency repairs line now, rather than writing.
        </p>
        {stage.isOverdue && (
          <p className="mt-2">
            You reported it more than 24 hours ago, so your landlord may already have missed this
            deadline.
          </p>
        )}
        <NextLink text="Next step: see who to contact" />
      </AnswerBox>
    );
  }

  if (stage.kind === "notReported") {
    return (
      <AnswerBox colour="green" label="Yes, once you report it">
        <p>
          Yes, once you report it. Awaab&apos;s Law applies to your home, but your landlord&apos;s
          deadlines only start when they know about the problem. Report it in writing.
        </p>
        <NextLink text="Next step: see who to report it to" />
      </AnswerBox>
    );
  }

  if (stage.kind === "deadlineMissed") {
    return (
      <AnswerBox colour="green" label="Yes: your landlord missed a deadline">
        <p>
          Yes, Awaab&apos;s Law applies, and your landlord missed {missedPhrase[stage.duty]} on{" "}
          <strong>{formatDeadline(stage.deadline)}</strong>. You can make a formal complaint.
        </p>
        <NextLink text="Next step: see who to complain to" />
      </AnswerBox>
    );
  }

  // Clock running.
  return (
    <AnswerBox colour="green" label="Yes: the clock is running">
      {stage.deadline ? (
        <p>
          Yes, Awaab&apos;s Law applies. Your landlord has until{" "}
          <strong>{formatDeadline(stage.deadline)}</strong> {dutyPhrase[stage.duty]}.
        </p>
      ) : stage.duty === "investigate" ? (
        <p>
          Yes, Awaab&apos;s Law applies. Your landlord must investigate within 10 working days of
          the day you reported it. If you can find the date you reported it, we can work out the
          exact deadline.
        </p>
      ) : stage.duty === "makeSafe" ? (
        <p>
          Yes, Awaab&apos;s Law applies. Your landlord must make your home safe within 5 working days
          of the investigation finishing.
        </p>
      ) : (
        <p>
          Yes, Awaab&apos;s Law applies. Your landlord must start, or make plans to start, the further
          work within 5 working days of the investigation finishing. All work must begin within 12
          weeks at the latest.
        </p>
      )}
      {stage.duty !== "furtherWork" && (
        <p className="mt-2">
          They must also give you a written summary of what they found within 3 working days of the
          investigation finishing.
        </p>
      )}
      <NextLink text="Next step: see who to contact" />
    </AnswerBox>
  );
}

function Verdict({ result, stage, isDanger, isMoreAtRisk }: { result: Box1Result; stage: Stage; isDanger: boolean; isMoreAtRisk: boolean }) {
  if (result.choice === "Yes") {
    return (
      <>
        <YesAnswer stage={stage} />
        {isMoreAtRisk && (
          <div className="mt-3 rounded-xl border border-zinc-300 bg-white p-4 text-sm">
            Tell your landlord who in your home is more at risk, and why. They should take this into
            account when deciding how urgent the problem is.
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {isDanger && (
        <div className="mb-3 rounded-xl border border-red-700 bg-white p-4 text-sm">
          <p className="font-bold">If someone is in danger right now, contact your landlord straight away.</p>
          </div>
      )}
      {result.choice === "No" ? (
        <AnswerBox colour="red" label="Answer: No">
          <p>
            No. Awaab&apos;s Law currently only applies to social housing, so it doesn&apos;t cover
            private renting yet. But your landlord must still keep your home fit to live in, under
            the Homes (Fitness for Human Habitation) Act 2018 and section 11 of the Landlord and
            Tenant Act 1985. Your council&apos;s environmental health team can inspect your home and
            order repairs.
          </p>
        </AnswerBox>
      ) : (
        <AnswerBox colour="amber" label="Answer: Unknown">
          <p>
            We could not tell whether your landlord is a social housing provider. Check your tenancy
            agreement or ask your landlord.
          </p>
        </AnswerBox>
      )}
    </>
  );
}

export default function Box1({
  onAnswered,
}: {
  onAnswered: (rentFrom: string, situation: Situation, stage: Stage) => void;
}) {
  const [rentFrom, setRentFrom] = useState("");
  const [reported, setReported] = useState("");
  const [dateReported, setDateReported] = useState("");
  const [isDateUnsure, setIsDateUnsure] = useState(false);
  const [landlordAction, setLandlordAction] = useState("");
  const [investigationDate, setInvestigationDate] = useState("");
  const [isDanger, setIsDanger] = useState(false);
  const [isMoreAtRisk, setIsMoreAtRisk] = useState(false);
  const [isNone, setIsNone] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Box1Result | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const hasReported = reported === reportedYes;

  // "None of these" can't be ticked alongside the other two.
  function tickDanger(checked: boolean) {
    setIsDanger(checked);
    if (checked) setIsNone(false);
  }
  function tickAtRisk(checked: boolean) {
    setIsMoreAtRisk(checked);
    if (checked) setIsNone(false);
  }
  function tickNone(checked: boolean) {
    setIsNone(checked);
    if (checked) {
      setIsDanger(false);
      setIsMoreAtRisk(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setResult(null);
    setErrorMessage("");

    const isMissingFollowUps =
      hasReported &&
      ((!dateReported && !isDateUnsure) || !landlordAction || (landlordAction === actionLooked && !investigationDate));
    if (!rentFrom || !reported || isMissingFollowUps || (!isDanger && !isMoreAtRisk && !isNone)) {
      setErrorMessage("Please answer all the questions.");
      return;
    }
    // Today's date is only read here, when the button is clicked, not while the page is drawn.
    const todayValue = todayInputValue();
    if ((hasReported && dateReported > todayValue) || investigationDate > todayValue) {
      setErrorMessage("Dates can't be in the future.");
      return;
    }

    const situation: Situation = {
      reported,
      dateReported: hasReported && !isDateUnsure ? dateReported : "",
      isDateUnsure: hasReported && isDateUnsure,
      landlordAction: hasReported ? landlordAction : "",
      investigationDate: hasReported && landlordAction === actionLooked ? investigationDate : "",
      isDanger,
      isMoreAtRisk,
    };
    const newStage = getStage(situation, new Date());

    setIsLoading(true);
    try {
      const response = await fetch("/api/box1", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rentFrom }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setResult(await response.json());
      setStage(newStage);
      onAnswered(rentFrom, situation, newStage);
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
          <p className="text-zinc-700">
            Answer a few quick questions. You get a clear yes, no or unknown, your landlord&apos;s
            deadline, and the sources behind the answer, so you can check it yourself.
          </p>
        </div>
        <span className="rounded-full border border-zinc-300 px-3 py-1 font-mono text-xs text-zinc-700">
          Powered by Parallel · Decisions API
        </span>
      </div>

      <div className="mt-6 grid border-t border-zinc-300 md:grid-cols-2">
        <div className="p-7">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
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

            {hasReported && (
              <div className="mb-5 border-l-4 border-zinc-300 pl-4">
                <div className="mb-5">
                  <label htmlFor="box1DateReported" className="mb-2 block font-bold">
                    When did you report it?
                  </label>
                  <input
                    id="box1DateReported"
                    type="date"
                    disabled={isDateUnsure}
                    value={dateReported}
                    onChange={(event) => setDateReported(event.target.value)}
                    className={`${inputClass} disabled:opacity-50`}
                  />
                  <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isDateUnsure}
                      onChange={(event) => setIsDateUnsure(event.target.checked)}
                      className="h-4 w-4"
                    />
                    I&apos;m not sure
                  </label>
                </div>
                <PillGroup
                  legend="Has your landlord done anything yet?"
                  name="landlordAction"
                  options={actionOptions}
                  value={landlordAction}
                  onChange={setLandlordAction}
                />
                {landlordAction === actionLooked && (
                  <div className="mb-5">
                    <label htmlFor="investigationDate" className="mb-2 block font-bold">
                      When did they come to look?
                    </label>
                    <input
                      id="investigationDate"
                      type="date"
                      value={investigationDate}
                      onChange={(event) => setInvestigationDate(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}
              </div>
            )}

            <fieldset className="mb-5">
              <legend className="mb-2 font-bold">Does any of this apply?</legend>
              {[
                { label: dangerLabel, checked: isDanger, onChange: tickDanger },
                { label: atRiskLabel, checked: isMoreAtRisk, onChange: tickAtRisk },
                { label: noneLabel, checked: isNone, onChange: tickNone },
              ].map((option) => (
                <label key={option.label} className="mb-2 flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-zinc-300 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={option.checked}
                    onChange={(event) => option.onChange(event.target.checked)}
                    className="mt-1 h-4 w-4 flex-none"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>

            <button
              type="submit"
              disabled={isLoading}
              className="min-h-11 rounded-lg bg-black px-5 py-2 font-bold text-white disabled:opacity-60"
            >
              {isLoading ? "Checking..." : "Check my answer →"}
            </button>
            <p className="mt-4 text-sm text-zinc-700">
              <a href={tenantGuidanceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                My problem isn&apos;t damp or mould
              </a>
            </p>
            <p className="mt-2 text-sm text-zinc-700">We don&apos;t store your answers.</p>
          </form>
        </div>

        <div className="border-t border-zinc-300 bg-zinc-50 p-7 md:border-l md:border-t-0" aria-live="polite">
          <h3 className="mb-4 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
            Your answer
          </h3>

          {isLoading && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              Checking official sources...
            </div>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-xl border border-zinc-400 bg-zinc-100 p-5">{errorMessage}</div>
          )}

          {!isLoading && !errorMessage && !result && (
            <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-zinc-700">
              Your answer will appear here. Every answer comes with the official sources it is based
              on.
            </div>
          )}

          {!isLoading && result && stage && (
            <>
              <Verdict result={result} stage={stage} isDanger={isDanger} isMoreAtRisk={isMoreAtRisk} />
              {result.sources.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-widest text-zinc-700">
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
              <p className="mt-4 text-xs text-zinc-700">Legal information, not legal advice.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
