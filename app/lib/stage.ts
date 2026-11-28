// Works out where a social housing tenant is in the Awaab's Law process, from their Box 1 answers.
// Box 1 shows it, and Boxes 2 and 3 use it to decide who to contact and which letter to write.
// Deadlines are from the GOV.UK tenant guidance. Working days skip weekends but not bank holidays.

import { addWorkingDays, parseDateInput } from "./letterDates";

export const reportedYes = "Yes, I've reported it";
export const actionNothing = "Nothing yet";
export const actionLooked = "Someone came to look";
export const actionMadeSafe = "They made it safe, but more work is needed";

export type Situation = {
  reported: string;
  dateReported: string; // "2026-11-10", or "" if not known
  isDateUnsure: boolean;
  landlordAction: string;
  investigationDate: string; // "2026-11-20", or "" if not known
  isDanger: boolean;
  isMoreAtRisk: boolean;
};

export type Duty = "investigate" | "makeSafe" | "furtherWork";

export type Stage =
  | { kind: "notReported" }
  | { kind: "emergency"; isOverdue: boolean }
  | { kind: "clockRunning"; duty: Duty; deadline: Date | null }
  | { kind: "deadlineMissed"; duty: Duty; deadline: Date };

// "to investigate", used as "Your landlord has until [date] to investigate."
export const dutyPhrase: Record<Duty, string> = {
  investigate: "to investigate",
  makeSafe: "to make your home safe",
  furtherWork: "to start the further work",
};

// "the deadline to investigate", used as "Your landlord missed the deadline to investigate on [date]."
export const missedPhrase: Record<Duty, string> = {
  investigate: "the deadline to investigate",
  makeSafe: "the deadline to make your home safe",
  furtherWork: "the deadline to start the further work",
};

// Only call this when a click happens, never while a page is drawn (Next.js Cache Components).
export function getStage(situation: Situation, today: Date): Stage {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const hasReported = situation.reported === reportedYes;
  const hasReportDate = hasReported && !situation.isDateUnsure && situation.dateReported !== "";

  if (situation.isDanger) {
    // Reported before today means more than 24 hours could have passed.
    const isOverdue = hasReportDate && parseDateInput(situation.dateReported) < startOfToday;
    return { kind: "emergency", isOverdue };
  }

  if (!hasReported) return { kind: "notReported" };

  if (situation.landlordAction === actionMadeSafe) {
    return { kind: "clockRunning", duty: "furtherWork", deadline: null };
  }

  if (situation.landlordAction === actionLooked) {
    if (!situation.investigationDate) return { kind: "clockRunning", duty: "makeSafe", deadline: null };
    const deadline = addWorkingDays(parseDateInput(situation.investigationDate), 5);
    return deadline < startOfToday
      ? { kind: "deadlineMissed", duty: "makeSafe", deadline }
      : { kind: "clockRunning", duty: "makeSafe", deadline };
  }

  // Nothing has happened yet: the 10 working day investigation deadline.
  if (!hasReportDate) return { kind: "clockRunning", duty: "investigate", deadline: null };
  const deadline = addWorkingDays(parseDateInput(situation.dateReported), 10);
  return deadline < startOfToday
    ? { kind: "deadlineMissed", duty: "investigate", deadline }
    : { kind: "clockRunning", duty: "investigate", deadline };
}

// Short status for the portal, for example "Waiting: your landlord has until Wednesday 9 December 2026 to investigate".
export function describeStage(stage: Stage | null, formatDate: (date: Date) => string) {
  if (!stage) return "Letter written";
  if (stage.kind === "notReported") return "Not reported yet";
  if (stage.kind === "emergency") return stage.isOverdue ? "Possible emergency: 24 hours have passed" : "Possible emergency";
  if (stage.kind === "deadlineMissed") return `Deadline missed: ${missedPhrase[stage.duty]} was ${formatDate(stage.deadline)}`;
  return stage.deadline
    ? `Waiting: your landlord has until ${formatDate(stage.deadline)} ${dutyPhrase[stage.duty]}`
    : "Waiting for your landlord";
}
