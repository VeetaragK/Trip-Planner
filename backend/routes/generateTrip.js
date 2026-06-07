import { Router } from "express";
import { generateTrip } from "../controllers/tripController.js";

const router = Router();

router.post("/", generateTrip);

export default router;
