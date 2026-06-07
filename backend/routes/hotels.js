import { Router } from "express";
import { getHotelsByCity } from "../controllers/hotelController.js";

const router = Router();

router.get("/", getHotelsByCity);

export default router;
