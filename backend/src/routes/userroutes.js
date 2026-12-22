import express from "express";
import { getMe } from "../controllers/usercontroll.js";
import { authenticateToken } from "../middleware/authmiddleware.js";

const router = express.Router();

// Get the currently logged-in user
router.get("/me", authenticateToken, getMe);

export default router;