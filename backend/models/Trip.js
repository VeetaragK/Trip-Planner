import mongoose from "mongoose";
import { BUDGET_RANGES, VEHICLE_TYPES } from "./enums.js";

const placeSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    category: { type: String, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const restaurantSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    avgCostPerPerson: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
  },
  { _id: false }
);

const hotelSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
  },
  { _id: false }
);

const dayItinerarySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    places: { type: [placeSnapshotSchema], required: true },
    lunch: { type: restaurantSnapshotSchema, required: true },
    dinner: { type: restaurantSnapshotSchema, required: true },
    /** Omitted or null on the last day (no overnight stay that night). */
    hotel: { type: hotelSnapshotSchema, default: null },
    costBreakdown: {
      fuel: { type: Number, default: 0 },
      toll: { type: Number, default: 0 },
      stateBorder: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      hotel: { type: Number, default: 0 },
      tickets: { type: Number, default: 0 },
    },
    costPerDay: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    startLocation: { type: String, required: true, trim: true },
    startLat: { type: Number },
    startLng: { type: Number },
    destination: { type: String, required: true, trim: true },
    days: { type: Number, required: true, min: 1 },
    people: { type: Number, required: true, min: 1 },
    vehicle: { type: String, required: true, enum: VEHICLE_TYPES },
    budgetRange: { type: String, required: true, enum: BUDGET_RANGES },
    itinerary: { type: [dayItinerarySchema], default: [] },
    totalCost: { type: Number, required: true, min: 0 },
  }
);

export const Trip =
  mongoose.models.Trip ?? mongoose.model("Trip", tripSchema);
