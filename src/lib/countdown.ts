import type { TripDay } from "../types";

export interface Countdown {
  // The big figure and the small label under it.
  figure: string;
  label: string;
  // The next place on today's (or the first day's) plan, if any.
  next?: { time?: string; name: string };
}

const DAY_MS = 86_400_000;
// Midnight of a calendar date, counted the same way for both sides so clocks do not matter.
const dayNumber = (year: number, month: number, day: number) => Date.UTC(year, month, day) / DAY_MS;
const pick = (day: TripDay | undefined, after = "") => {
  const item = day?.items.find((i) => !after || !/^\d\d:\d\d$/.test(i.time || "") || i.time! >= after);
  return item && { time: item.time, name: item.name };
};

export function countdown(startDate: string | undefined, days: TripDay[], now = new Date()): Countdown {
  const plural = (n: number, word: string) => (n === 1 ? word : `${word}s`);
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(startDate || "");
  if (!match) return { figure: String(days.length), label: `${plural(days.length, "day")} planned`, next: pick(days[0]) };

  const away = dayNumber(Number(match[1]), Number(match[2]) - 1, Number(match[3])) - dayNumber(now.getFullYear(), now.getMonth(), now.getDate());
  if (away > 0) return { figure: String(away), label: `${plural(away, "day")} to go`, next: pick(days[0]) };

  const today = -away;
  if (today >= days.length) return { figure: String(days.length), label: `${plural(days.length, "day")} travelled` };
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return { figure: `${today + 1}/${days.length}`, label: "day of your trip", next: pick(days[today], time) };
}
