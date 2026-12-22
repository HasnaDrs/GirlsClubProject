import express from "express";
import {
    getAllResources,
    createResource,
    updateResource,
    deleteResource
} from "../controllers/resourceController.js";//controller functions

import { authenticateToken } from "../middleware/authMiddleware.js";//named export(chack if user can serves protected operations or not)

const router = express.Router();//Objective: Create a router dedicated(speciale) to resource operations.

// GET: Public route
router.get("/", getAllResources);

// POST: Protected route
router.post("/", authenticateToken, createResource);

// PUT: Protected route
router.put("/:id", authenticateToken, updateResource);

// DELETE: Protected route
router.delete("/:id", authenticateToken, deleteResource);

export default router;
