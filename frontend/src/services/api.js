const API_BASE = (
  import.meta.env.VITE_API_URL ?? "http://localhost:5000"
).replace(/\/$/, "");

/**
 * @param {Record<string, unknown>} payload
 * @returns {Promise<{ itinerary: unknown[]; totalCost: number }>}
 */
export async function generateTrip(payload) {
  const res = await fetch(`${API_BASE}/api/generateTrip`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (Array.isArray(data.details)) {
      throw new Error(data.details.join(" "));
    }
    const msg =
      typeof data.error === "string"
        ? data.error
        : typeof data.message === "string"
          ? data.message
          : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function getTrips() {
  const res = await fetch(`${API_BASE}/api/trips`);
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function getTrip(id) {
  const res = await fetch(`${API_BASE}/api/trips/${encodeURIComponent(id)}`);
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function deleteTrip(id) {
  const res = await fetch(`${API_BASE}/api/trips/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}
