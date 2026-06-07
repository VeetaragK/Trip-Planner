import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectDB } from "./config/db.js";
import placesRouter from "./routes/places.js";
import hotelsRouter from "./routes/hotels.js";
import restaurantsRouter from "./routes/restaurants.js";
import generateTripRouter from "./routes/generateTrip.js";
import tripsRouter from "./routes/trips.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Smart India Trip Planner API" });
});

app.use("/api/places", placesRouter);
app.use("/api/hotels", hotelsRouter);
app.use("/api/restaurants", restaurantsRouter);
app.use("/api/generateTrip", generateTripRouter);
app.use("/api/trips", tripsRouter);

await connectDB();

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
