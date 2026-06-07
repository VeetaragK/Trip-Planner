import { Router } from "express";
import { getPlacesByCity } from "../controllers/placeController.js";

const router = Router();

router.get("/", getPlacesByCity);

export default router;
