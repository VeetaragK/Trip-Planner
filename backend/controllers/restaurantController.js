import { Restaurant } from "../models/Restaurant.js";
import { caseInsensitiveCityFilter } from "../utils/cityQuery.js";
import { requireCityQuery } from "../utils/requireCityQuery.js";

export async function getRestaurantsByCity(req, res) {
  try {
    const parsed = requireCityQuery(req);
    if (!parsed.ok) {
      return res.status(parsed.status).json(parsed.body);
    }

    const filter = caseInsensitiveCityFilter(parsed.city);
    const restaurants = await Restaurant.find(filter).sort({ name: 1 }).lean();

    return res.json({
      city: parsed.city,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (err) {
    console.error("getRestaurantsByCity:", err);
    return res.status(500).json({
      error: "Failed to fetch restaurants",
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
