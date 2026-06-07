/**
 * @param {import("express").Request} req
 * @returns
 *   | { ok: true, city: string }
 *   | { ok: false, status: number, body: { error: string } }
 */
export function requireCityQuery(req) {
  const raw = req.query.city;
  if (typeof raw !== "string" || raw.trim() === "") {
    return {
      ok: false,
      status: 400,
      body: { error: 'Query parameter "city" is required.' },
    };
  }
  return { ok: true, city: raw.trim() };
}
