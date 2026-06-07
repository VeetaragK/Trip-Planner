import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    avgCostPerPerson: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
  }
);

restaurantSchema.index({ city: 1, name: 1 });

export const Restaurant =
  mongoose.models.Restaurant ?? mongoose.model("Restaurant", restaurantSchema);
