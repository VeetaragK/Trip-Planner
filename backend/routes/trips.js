import { Router } from "express";
import { listTrips, getTripById, deleteTrip } from "../controllers/tripController.js";

const router = Router();

router.get("/", listTrips);
router.get("/:id", getTripById);
router.delete("/:id", deleteTrip);

export default router;
