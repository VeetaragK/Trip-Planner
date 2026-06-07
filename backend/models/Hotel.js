import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
  }
);

hotelSchema.index({ city: 1, name: 1 });

export const Hotel =
  mongoose.models.Hotel ?? mongoose.model("Hotel", hotelSchema);
