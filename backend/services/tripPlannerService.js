import { randomFloatRange, randomIntInclusive } from "../utils/randomRange.js";

const FUEL_PRICE_PER_L = 100;
const MILEAGE_KMPL = {
  Bike: 40,
  Car: 15,
  "Mini Bus": 8,
};

/**
 * Counts of places per day (each 3 or 4) using up to `n` unique places across `days`.
 * @param {number} n
 * @param {number} days
 * @returns {number[] | null}
 */
export function computePlacesPerDayCounts(n, days) {
  if (n < days * 3) return null;
  const fourths = Math.min(days, Math.max(0, n - days * 3));
  /** @type {number[]} */
  const counts = [];
  for (let i = 0; i < days; i++) {
    counts.push(i < fourths ? 4 : 3);
  }
  return counts;
}

/**
 * @template T
 * @param {T[]} arr
 * @returns {T[]}
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function toPlaceSnapshot(p) {
  return {
    name: p.name,
    city: p.city,
    state: p.state,
    latitude: p.latitude,
    longitude: p.longitude,
    category: p.category,
    ticketPrice: p.ticketPrice,
  };
}

function toHotelSnapshot(h) {
  return {
    name: h.name,
    city: h.city,
    pricePerNight: h.pricePerNight,
    rating: h.rating,
  };
}

function toRestaurantSnapshot(r) {
  return {
    name: r.name,
    city: r.city,
    avgCostPerPerson: r.avgCostPerPerson,
    rating: r.rating,
  };
}

/**
 * @param {object} params
 * @param {import("mongoose").LeanDocument<any>[]} params.places
 * @param {import("mongoose").LeanDocument<any>[]} params.hotels
 * @param {import("mongoose").LeanDocument<any>[]} params.restaurants
 * @param {number} params.days
 * @param {number} params.people
 * @param {string} params.vehicle
 */
export function buildItineraryWithCosts({
  places,
  hotels,
  restaurants,
  days,
  people,
  vehicle,
}) {
  const orderedPlaces = places.map(toPlaceSnapshot);
  const orderedHotels = hotels.map(toHotelSnapshot);
  const orderedRestaurants = restaurants.map(toRestaurantSnapshot);
  let placeIdx = 0;

  /** @type {object[]} */
  const itineraryDb = [];

  for (let d = 0; d < days; d++) {
    const dayNum = d + 1;
    
    // We normally want 3 spots per day
    const k = 3;
    const dayPlaces = [];
    for (let i = 0; i < k; i++) {
        // gracefully wrap around
        dayPlaces.push(orderedPlaces[placeIdx % orderedPlaces.length]);
        placeIdx++;
    }

    const lunch = orderedRestaurants[(d * 2) % orderedRestaurants.length];
    const dinner = orderedRestaurants[(d * 2 + 1) % orderedRestaurants.length];
    const hotel = dayNum === days ? null : orderedHotels[d % orderedHotels.length];

    const foodCostPerMealPerPerson = randomIntInclusive(300, 500);
    const food = foodCostPerMealPerPerson * 2 * people;

    const hotelCostEstimate =
      hotel === null ? 0 : randomIntInclusive(1000, 3000);

    const ticketCost = dayPlaces.reduce(
      (sum, pl) => sum + pl.ticketPrice * people,
      0
    );

    let transport = 0;
    if (
      vehicle === "Bike" ||
      vehicle === "Car" ||
      vehicle === "Mini Bus"
    ) {
      const distanceKm = randomFloatRange(50, 100);
      const kmpl = MILEAGE_KMPL[vehicle];
      const liters = distanceKm / kmpl;
      transport = liters * FUEL_PRICE_PER_L;
    } else if (vehicle === "Public Bus" || vehicle === "Train") {
      const perPerson = randomIntInclusive(500, 1500);
      transport = perPerson * people;
    }

    const toll = randomIntInclusive(100, 500);
    const stateBorder = d === 0 ? randomIntInclusive(300, 1000) : 0; // State border tax mostly on day 1 if at all.

    const costPerDay =
      food +
      hotelCostEstimate +
      ticketCost +
      transport +
      toll +
      stateBorder;

    const costBreakdown = {
      fuel: Math.round(transport),
      toll: Math.round(toll),
      stateBorder: Math.round(stateBorder),
      food: Math.round(food),
      hotel: Math.round(hotelCostEstimate),
      tickets: Math.round(ticketCost)
    };

    itineraryDb.push({
      day: dayNum,
      places: dayPlaces,
      lunch,
      dinner,
      hotel,
      costPerDay: Math.round(costPerDay),
      costBreakdown,
    });
  }

  const totalCost = itineraryDb.reduce((s, x) => s + x.costPerDay, 0);

  return { itineraryDb, totalCost };
}

/**
 * API response shape: nested `restaurants` instead of flat lunch/dinner.
 */
export function toClientItineraryDay(day) {
  return {
    day: day.day,
    places: day.places,
    hotel: day.hotel,
    restaurants: {
      lunch: day.lunch,
      dinner: day.dinner,
    },
    costPerDay: day.costPerDay,
    costBreakdown: day.costBreakdown,
  };
}
