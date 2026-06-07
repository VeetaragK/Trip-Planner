import mongoose from "mongoose";

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    category: { type: String, required: true, trim: true },
    ticketPrice: { type: Number, required: true, min: 0 },
  }
);

placeSchema.index({ city: 1, name: 1 });

export const Place =
  mongoose.models.Place ?? mongoose.model("Place", placeSchema);
