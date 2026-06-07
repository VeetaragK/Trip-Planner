import { Trip } from "../models/Trip.js";
import { Place } from "../models/Place.js";
import { Hotel } from "../models/Hotel.js";
import { Restaurant } from "../models/Restaurant.js";
import { BUDGET_RANGES, VEHICLE_TYPES } from "../models/enums.js";
import { caseInsensitiveCityFilter } from "../utils/cityQuery.js";
import {
  buildItineraryWithCosts,
  toClientItineraryDay,
} from "../services/tripPlannerService.js";

function validateGenerateTripBody(body) {
  const errors = [];

  const startLocation =
    typeof body.startLocation === "string" ? body.startLocation.trim() : "";
  const destination =
    typeof body.destination === "string" ? body.destination.trim() : "";

  if (!startLocation) errors.push("startLocation is required.");
  if (!destination) errors.push("destination is required.");

  const days = Number(body.days);
  if (!Number.isInteger(days) || days < 1) {
    errors.push("days must be an integer >= 1.");
  }

  const people = Number(body.people);
  if (!Number.isInteger(people) || people < 1) {
    errors.push("people must be an integer >= 1.");
  }

  const vehicle = typeof body.vehicle === "string" ? body.vehicle.trim() : "";
  if (!VEHICLE_TYPES.includes(vehicle)) {
    errors.push(`vehicle must be one of: ${VEHICLE_TYPES.join(", ")}`);
  }

  const budgetRange =
    typeof body.budgetRange === "string" ? body.budgetRange.trim() : "";
  if (!BUDGET_RANGES.includes(budgetRange)) {
    errors.push(`budgetRange must be one of: ${BUDGET_RANGES.join(", ")}`);
  }

  return {
    ok: errors.length === 0,
    errors,
    value:
      errors.length === 0
        ? {
            startLocation,
            destination,
            days,
            people,
            vehicle,
            budgetRange,
          }
        : null,
  };
}

export async function generateTrip(req, res) {
  try {
    const parsed = validateGenerateTripBody(req.body ?? {});
    if (!parsed.ok || !parsed.value) {
      return res.status(400).json({
        error: "Invalid request body.",
        details: parsed.errors,
      });
    }

    const { startLocation, destination, days, people, vehicle, budgetRange } =
      parsed.value;

    const cityFilter = caseInsensitiveCityFilter(destination);

    let [places, hotels, restaurants] = await Promise.all([
      Place.find(cityFilter).lean(),
      Hotel.find(cityFilter).lean(),
      Restaurant.find(cityFilter).lean(),
    ]);

    // Auto-generate coordinates and missing spots
    let destLat = 20.5937, destLng = 78.9629;
    let startLat = 20.5937, startLng = 78.9629;
    
    try {
      const gRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1`);
      const gData = await gRes.json();
      if (gData.results && gData.results.length > 0) {
        destLat = gData.results[0].latitude;
        destLng = gData.results[0].longitude;
      }
    } catch(e) {}

    try {
      const sRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(startLocation)}&count=1`);
      const sData = await sRes.json();
      if (sData.results && sData.results.length > 0) {
        startLat = sData.results[0].latitude;
        startLng = sData.results[0].longitude;
      }
    } catch(e) {}

    // Fetch REALLY famous missing places from Wikipedia using relevance search
    if (places.length < days * 3) {
      try {
        const wikiRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=tourist+attractions+in+${encodeURIComponent(destination)}&gsrlimit=15&prop=coordinates&format=json`);
        const wikiData = await wikiRes.json();
        
        if (wikiData.query && wikiData.query.pages) {
          const excludeWords = ["school", "college", "taluk", "block", "constituency", "market", "bus stand", "hospital", "assembly", "university", "station", "junction", "airport", "clinic", "municipality", "municipal"];
          
          let pages = Object.values(wikiData.query.pages).sort((a,b) => a.index - b.index); // Rank by wiki relevance/fame

          const validGeoPlaces = pages.filter(item => {
            const title = item.title.toLowerCase();
            if (title === destination.toLowerCase() || title.startsWith("list")) return false; // Avoid lists and generic city names
            if (!item.coordinates) return false; // MUST have coordinates
            return !excludeWords.some(w => title.includes(w));
          });

          const wikiPlaces = validGeoPlaces.map((item) => ({
            _id: "wiki_" + item.pageid,
            name: item.title,
            city: destination,
            state: destination,
            latitude: item.coordinates[0].lat,
            longitude: item.coordinates[0].lon,
            category: "Famous Landmark",
            ticketPrice: 0
          }));
          
          // Merge avoiding duplicates
          const existingNames = new Set(places.map(p => p.name.toLowerCase()));
          for (const wp of wikiPlaces) {
             if (!existingNames.has(wp.name.toLowerCase())) {
               places.push(wp);
               existingNames.add(wp.name.toLowerCase());
             }
          }
        }
      } catch(e) {
        console.error("Wikipedia search failed:", e);
      }
    }

    if (places.length === 0) {
      places.push({
        _id: "place_fallback",
        name: `${destination} City Center`,
        city: destination,
        state: destination,
        latitude: destLat,
        longitude: destLng,
        category: "Landmark",
        ticketPrice: 0
      });
    }

    if (hotels.length === 0) {
      hotels.push({
        _id: "hotel_fallback",
        name: `Premium Accommodation in ${destination}`,
        city: destination,
        pricePerNight: 2000 + Math.floor(Math.random() * 2000),
        rating: 4.2
      });
    }

    if (restaurants.length === 0) {
      restaurants.push(
        {
          _id: "rest_fallback_1",
          name: `Authentic Local Eatery`,
          city: destination,
          avgCostPerPerson: 400 + Math.floor(Math.random() * 200),
          rating: 4.4
        },
        {
          _id: "rest_fallback_2",
          name: `City Center Diner`,
          city: destination,
          avgCostPerPerson: 500 + Math.floor(Math.random() * 200),
          rating: 4.1
        }
      );
    }

    const { itineraryDb, totalCost } = buildItineraryWithCosts({
      places,
      hotels,
      restaurants,
      days,
      people,
      vehicle,
    });

    await Trip.create({
      startLocation,
      startLat,
      startLng,
      destination,
      days,
      people,
      vehicle,
      budgetRange,
      itinerary: itineraryDb,
      totalCost,
    });

    const itinerary = itineraryDb.map(toClientItineraryDay);

    return res.status(201).json({
      itinerary,
      totalCost,
      startLat,
      startLng,
    });
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? err.code : "";

    if (
      code === "INSUFFICIENT_PLACES" ||
      code === "INSUFFICIENT_HOTELS" ||
      code === "INSUFFICIENT_RESTAURANTS"
    ) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : String(err),
      });
    }

    console.error("generateTrip:", err);
    return res.status(500).json({
      error: "Failed to generate trip",
      message: err instanceof Error ? err.message : String(err),
    });
  }
}

export async function listTrips(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const trips = await Trip.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("-itinerary")
      .lean();
    return res.json(trips);
  } catch (err) {
    console.error("listTrips:", err);
    return res.status(500).json({ error: "Failed to fetch trips" });
  }
}

export async function getTripById(req, res) {
  try {
    const trip = await Trip.findById(req.params.id).lean();
    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }
    const itinerary = trip.itinerary.map(toClientItineraryDay);
    return res.json({
      ...trip,
      itinerary,
    });
  } catch (err) {
    console.error("getTripById:", err);
    return res.status(500).json({ error: "Failed to fetch trip" });
  }
}

export async function deleteTrip(req, res) {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }
    return res.json({ message: "Trip deleted successfully" });
  } catch (err) {
    console.error("deleteTrip:", err);
    return res.status(500).json({ error: "Failed to delete trip" });
  }
}
// 
