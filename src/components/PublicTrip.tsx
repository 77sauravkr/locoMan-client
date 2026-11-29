import type { PublicPlan } from "../types";
import { lazy, Suspense, useEffect, useState } from "react";
import { api } from "../lib/api";
import { cover } from "../lib/cover";

const TripMap = lazy(() => import("./TripMap"));

// Read-only page for anyone with the link; no account needed.
export default function PublicTrip({ token }: { token: string }) {
  const [trip, setTrip] = useState<PublicPlan | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.publicTrip(token).then(
      (d) => {
        if (active) setTrip(d.trip);
      },
      (err: Error) => {
        if (active) setError(err.message);
      },
    );
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl space-y-5 px-4 py-6">
      <a href="/" className="font-semibold text-brand-600">LocoMan</a>
      {!trip && <p className={error ? "text-red-600" : "animate-pulse text-slate-500"}>{error || "Loading..."}</p>}
      {trip && (
        <>
          <header className={`flex min-h-36 flex-col justify-end rounded-3xl p-5 text-white shadow-card ${cover(trip.destination || trip.title)}`}>
            <h1 className="text-3xl font-semibold">{trip.title}</h1>
            <p className="mt-1 text-sm text-white/90">{[trip.destination, trip.startDate, `${trip.days.length} day(s)`].filter(Boolean).join(" · ")}</p>
          </header>
          {trip.days.some((d) => d.items.some((i) => i.lat !== undefined && i.lat !== null)) && (
            <Suspense fallback={null}><TripMap days={trip.days} /></Suspense>
          )}
          {trip.days.map((day, d) => (
            <section key={d}>
              <h2 className="mb-2 font-semibold">{day.title}</h2>
              <ol className="space-y-2">
                {day.items.map((item, i) => (
                  <li key={i} className="card p-4">
                    <p className="font-medium">{item.time && <span className="mr-2 text-sm text-slate-500">{item.time}</span>}{item.name}</p>
                    {item.notes && <p className="mt-1 text-sm text-slate-500">{item.notes}</p>}
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <a href="/" className="btn-primary inline-block">Plan your own trip</a>
        </>
      )}
    </div>
  );
}
