import express from "express";
import { getActivities } from "../controllers/activityController.js";

const router = express.Router();

// GET /api/activities?type=event
// GET /api/activities?type=workshop
router.get("/", getActivities);

export default router;