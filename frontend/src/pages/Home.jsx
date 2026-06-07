import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateTrip } from "../services/api.js";
import { BUDGET_OPTIONS, VEHICLE_OPTIONS } from "../constants/formOptions.js";

const initialForm = {
  startLocation: "",
  destination: "",
  days: 3,
  people: 2,
  vehicle: "Car",
  budgetRange: BUDGET_OPTIONS[1],
};

export default function Home() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {
        startLocation: form.startLocation.trim(),
        destination: form.destination.trim(),
        days: Number(form.days),
        people: Number(form.people),
        vehicle: form.vehicle,
        budgetRange: form.budgetRange,
      };
      const data = await generateTrip(payload);
      navigate("/dashboard", {
        state: {
          itinerary: data.itinerary,
          totalCost: data.totalCost,
          startLat: data.startLat,
          startLng: data.startLng,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Plan your trip
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter your details to generate an itinerary for an Indian destination.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Starting location
              <input
                type="text"
                required
                value={form.startLocation}
                onChange={(e) => updateField("startLocation", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
                placeholder="e.g. Mumbai"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Destination
              <input
                type="text"
                required
                value={form.destination}
                onChange={(e) => updateField("destination", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
                placeholder="e.g. Goa"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Number of days
              <input
                type="number"
                min={1}
                required
                value={form.days}
                onChange={(e) => {
                  const v = e.target.valueAsNumber;
                  updateField("days", Number.isFinite(v) ? v : form.days);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Number of people
              <input
                type="number"
                min={1}
                required
                value={form.people}
                onChange={(e) => {
                  const v = e.target.valueAsNumber;
                  updateField("people", Number.isFinite(v) ? v : form.people);
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Vehicle
              <select
                value={form.vehicle}
                onChange={(e) => updateField("vehicle", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
              >
                {VEHICLE_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Budget range
              <select
                value={form.budgetRange}
                onChange={(e) => updateField("budgetRange", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none ring-indigo-500 focus:border-indigo-500 focus:ring-2"
              >
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <p
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Generating…" : "Generate trip"}
            </button>
            <span className="text-xs text-slate-500">
              Connects to <code className="rounded bg-slate-100 px-1">POST /api/generateTrip</code>
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}
