import type { TripDay } from "../types";
import { countdown } from "../lib/countdown";
import { cover } from "../lib/cover";

interface Props {
  title: string;
  destination?: string;
  startDate?: string;
  days: TripDay[];
  // The public page has no other page heading, so there it is the main one.
  as?: "h1" | "h2";
  // Off for visitors of a shared plan, who are not the ones travelling.
  showNext?: boolean;
}

// The signature piece: a trip as a travel pass, the one colourful thing on a calm screen.
export default function TripPass({ title, destination, startDate, days, as: Heading = "h2", showNext = true }: Props) {
  const { figure, label, next } = countdown(startDate, days);
  return (
    <section className={`relative mt-2 overflow-hidden rounded-3xl text-white shadow-float print:text-black print:shadow-none ${cover(destination || title)}`}>
      <div className="flex items-end justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <Heading className="text-2xl font-semibold sm:text-3xl">{title}</Heading>
          <p className="mt-1 text-sm text-white/85 print:text-black">{[destination, startDate, `${days.length} day(s)`].filter(Boolean).join(" · ")}</p>
        </div>
        <p className="shrink-0 text-right print:hidden">
          <span className="block text-5xl font-bold leading-none tracking-tighter sm:text-6xl">{figure}</span>
          <span className="mt-1 block text-xs text-white/85">{label}</span>
        </p>
      </div>
      {showNext && next && (
        <div className="border-t border-dashed border-white/40 bg-white/15 px-5 py-3 backdrop-blur-xl sm:px-6 print:hidden">
          <p className="text-xs text-white/80">Next stop</p>
          <p className="truncate font-semibold">{[next.time, next.name].filter(Boolean).join("  ")}</p>
        </div>
      )}
    </section>
  );
}
