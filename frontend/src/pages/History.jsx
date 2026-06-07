import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTrips, deleteTrip, getTrip } from "../services/api.js";
import { formatInr } from "../utils/currency.js";

export default function History() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [opening, setOpening] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTrips()
      .then((data) => {
        if (!cancelled) setTrips(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load history.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      await deleteTrip(id);
      setTrips((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      alert(err.message || "Failed to delete trip.");
    }
  }

  async function handleOpen(id) {
    try {
      setOpening(id);
      const data = await getTrip(id);
      navigate("/dashboard", {
        state: {
          itinerary: data.itinerary,
          totalCost: data.totalCost,
          startLat: data.startLat,
          startLng: data.startLng,
        },
      });
    } catch (err) {
      alert(err.message || "Failed to load the specific trip.");
    } finally {
      setOpening(null);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading history...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800 shadow-sm">
          {error}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Trip history
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Previously generated trips stored in MongoDB.
        </p>
      </div>

      {trips.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No trips yet. Generate one from Home.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {trips.map((t) => (
            <div
              key={t._id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {t.startLocation} → {t.destination}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {t.days} days • {t.people} people • {t.vehicle}
                  </p>
                </div>
                <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                  {formatInr(t.totalCost)}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Budget: {t.budgetRange}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpen(t._id)}
                    disabled={opening === t._id}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {opening === t._id ? "Opening..." : "Open"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t._id)}
                    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
