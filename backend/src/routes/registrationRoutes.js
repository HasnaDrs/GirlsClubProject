import express from "express";

import {
    registerForWorkshop,
    cancelRegistration
} from "../controllers/registrationController.js";

import { authenticateToken } from "../middleware/authmiddleware.js";

const router = express.Router();

// Register for a workshop (Protected)
router.post("/", authenticateToken, registerForWorkshop);

// Cancel a registration (Protected)
router.delete("/:id", authenticateToken, cancelRegistration);

export default router;