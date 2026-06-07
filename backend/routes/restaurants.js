import { Router } from "express";
import { getRestaurantsByCity } from "../controllers/restaurantController.js";

const router = Router();

router.get("/", getRestaurantsByCity);

export default router;
