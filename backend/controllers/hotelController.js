import { Hotel } from "../models/Hotel.js";
import { caseInsensitiveCityFilter } from "../utils/cityQuery.js";
import { requireCityQuery } from "../utils/requireCityQuery.js";

export async function getHotelsByCity(req, res) {
  try {
    const parsed = requireCityQuery(req);
    if (!parsed.ok) {
      return res.status(parsed.status).json(parsed.body);
    }

    const filter = caseInsensitiveCityFilter(parsed.city);
    const hotels = await Hotel.find(filter).sort({ name: 1 }).lean();

    return res.json({ city: parsed.city, count: hotels.length, data: hotels });
  } catch (err) {
    console.error("getHotelsByCity:", err);
    return res.status(500).json({
      error: "Failed to fetch hotels",
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
