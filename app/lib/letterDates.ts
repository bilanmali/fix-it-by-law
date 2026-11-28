// Date helpers for the Box 3 letter.

// "28 November 2026"
export function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// Turns "2026-11-10" from a date box into a Date at midday, so time zones can't shift the day.
export function parseDateInput(value: string) {
  return new Date(`${value}T12:00:00`);
}

// Adds working days (Monday to Friday). Bank holidays are not counted, so on a week
// with a bank holiday the real deadline is one day later than this.
export function addWorkingDays(start: Date, workingDays: number) {
  const date = new Date(start);
  let added = 0;
  while (added < workingDays) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return date;
}

// "2026-11-28" for today, used as the latest date the date box allows.
export function todayInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// "Friday 11 December 2026", for deadlines.
export function formatDeadline(date: Date) {
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
