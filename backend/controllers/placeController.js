import { Place } from "../models/Place.js";
import { caseInsensitiveCityFilter } from "../utils/cityQuery.js";
import { requireCityQuery } from "../utils/requireCityQuery.js";

export async function getPlacesByCity(req, res) {
  try {
    const parsed = requireCityQuery(req);
    if (!parsed.ok) {
      return res.status(parsed.status).json(parsed.body);
    }

    const filter = caseInsensitiveCityFilter(parsed.city);
    const places = await Place.find(filter).sort({ name: 1 }).lean();

    return res.json({ city: parsed.city, count: places.length, data: places });
  } catch (err) {
    console.error("getPlacesByCity:", err);
    return res.status(500).json({
      error: "Failed to fetch places",
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
