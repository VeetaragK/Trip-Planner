import { Link, useLocation } from "react-router-dom";
import { formatInr } from "../utils/currency.js";
import TripMap from "../components/TripMap.jsx";

export default function Dashboard() {
  const location = useLocation();
  const state = location.state;

  const itinerary = state?.itinerary;
  const totalCost = state?.totalCost;
  const startLat = state?.startLat;
  const startLng = state?.startLng;

  if (!Array.isArray(itinerary) || typeof totalCost !== "number") {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <p className="font-medium">No trip data yet.</p>
          <p className="mt-2 text-sm text-amber-800">
            Generate a trip from the home page to view your itinerary here.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Your itinerary
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Day-wise plan and estimated costs.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total trip cost
          </p>
          <p className="text-xl font-semibold text-slate-900">
            {formatInr(totalCost)}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Includes hotel, dining, tickets, fuel, tolls & state border crossing.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {itinerary.map((day) => (
          <section
            key={day.day}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Day {day.day}
              </h2>
              <div className="flex flex-col items-end">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  Spent Today: {formatInr(day.costPerDay)}
                </span>
                {day.costBreakdown && (
                  <span className="mt-2 flex flex-wrap justify-end gap-x-2 gap-y-1 text-[10px] text-slate-500">
                    <span>Fuel: {formatInr(day.costBreakdown.fuel)}</span>
                    <span className="text-slate-300">•</span>
                    <span>Toll: {formatInr(day.costBreakdown.toll)}</span>
                    <span className="text-slate-300">•</span>
                    <span>State Border: {formatInr(day.costBreakdown.stateBorder)}</span>
                    <span className="text-slate-300">•</span>
                    <span>Food: {formatInr(day.costBreakdown.food)}</span>
                    <span className="text-slate-300">•</span>
                    <span>Hotel: {formatInr(day.costBreakdown.hotel)}</span>
                    <span className="text-slate-300">•</span>
                    <span>Tickets: {formatInr(day.costBreakdown.tickets)}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-slate-700">Places</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600">
                  {day.places?.map((p) => (
                    <li key={`${day.day}-${p.name}`}>{p.name}</li>
                  ))}
                </ul>
              </div>

              {day.hotel ? (
                <div>
                  <p className="font-medium text-slate-700">Hotel</p>
                  <p className="mt-1 text-slate-600">{day.hotel.name}</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-slate-700">Hotel</p>
                  <p className="mt-1 text-slate-500">— (last day / no stay)</p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="font-medium text-slate-700">Lunch</p>
                  <p className="mt-1 text-slate-600">
                    {day.restaurants?.lunch?.name ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-700">Dinner</p>
                  <p className="mt-1 text-slate-600">
                    {day.restaurants?.dinner?.name ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Trip Route</h2>
        <TripMap itinerary={itinerary} startLat={startLat} startLng={startLng} />
      </div>

      <div className="mt-10">
        <Link
          to="/"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          ← Plan another trip
        </Link>
      </div>
    </main>
  );
}
