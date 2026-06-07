import mongoose from "mongoose";

/**
 * Connects to MongoDB using MONGO_URI from environment.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri || typeof uri !== "string" || uri.trim() === "") {
    console.error("MONGO_URI is missing. Set it in backend/.env (see .env.example).");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri.trim());
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}
